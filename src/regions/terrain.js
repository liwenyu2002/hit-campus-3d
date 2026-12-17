import {groundFinish} from './materials.js'
import * as T from 'three'

// All measurements are in metres. Only the terrain samples the height function.
// Both the walking surface and the ribbons use the very same triangle planes.
const mix = (a,b,t) => a+(b-a)*t
const clamp = (n,l,h) => Math.max(l,Math.min(h,n))
const smooth = t => t*t*(3-2*t)
function hash(x,z) {
  let n = Math.imul(x,0x1f1f1f1f) ^ Math.imul(z,0x6ac690c5)
  n = Math.imul(n ^ (n>>>16),0x7feb352d)
  n = Math.imul(n ^ (n>>>15),0x846ca68b)
  return ((n ^ (n>>>16))>>>0) / 4294967296
}

function noise(x,z,mask=-1) {
  const i=Math.floor(x), j=Math.floor(z), u=smooth(x-i), v=smooth(z-j)
  const a=i&mask, b=(i+1)&mask, c=j&mask, d=(j+1)&mask
  return mix(mix(hash(a,c),hash(b,c),u),mix(hash(a,d),hash(b,d),u),v)-.5
}

// Tileable linear reflectance, with the mean gain restored by the material.
// Mipmaps filter grass blades, stone joints and aggregate at grazing angles.
function detail(kind) {
  const n=256, px=new Uint8Array(n*n*4)
  const turf=kind==='grass', tile=kind==='stone'
  const put=(x,z,r,g,b)=>{
    const at=4*((z&255)*n+(x&255))
    px[at]=clamp(r,0,255)
    px[at+1]=clamp(g,0,255)
    px[at+2]=clamp(b,0,255)
    px[at+3]=255
  }
  for(let z=0;z<n;z++) for(let x=0;x<n;x++){
    const grain=hash(x,z)-.5
    const fleck=noise(x/4,z/4,63)
    const broad=noise(x/32,z/32,7)
    if(turf){
      const cover=181+grain*43+fleck*42+broad*33
      const dry=21*noise(x/16,z/16,15)+12*broad
      put(x,z,cover+dry,cover,cover-dry*.55)
    }else if(tile){
      const row=z>>4, col=((x+(row&1)*16)&255)>>5
      const joint=Math.min((x+(row&1)*16)&31,z&15)
      const tone=188+grain*19+fleck*11+broad*12+(hash(col,row)-.5)*22
      const shade=joint===0?.73+(grain+.5)*.11:joint===1?1.036:1
      put(x,z,tone*shade,(tone-2)*shade,(tone-4)*shade)
    }else{
      const chip=grain>.405?22:grain<-.414?-23:0
      const gain=182+grain*57+chip+fleck*19+broad*13
      put(x,z,gain,gain,gain)
    }
  }
  if(turf){
    for(let i=0;i<14200;i++){
      const x=hash(i,1)*n, z=hash(i,2)*n
      const angle=hash(i,3)*Math.PI*2, length=2+hash(i,4)*3
      const dry=hash(i,5)>.84
      const light=hash(i,6)*70+131+noise(x/32,z/32,7)*41
      for(let j=0;j<length;j++){
        const s=light+34*j/length
        put(Math.floor(x+j*Math.cos(angle)),Math.floor(z+j*Math.sin(angle)),
            s+(dry?34:-5),s,s-(dry?19:3))
      }
    }
  }
  const map=new T.DataTexture(px,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

function batch() {
  return {position:[],uv:[],color:[],index:[]}
}

// Break up the tile repeat at walking height with a second, coarser scale.
function grassFinish(shader) {
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 sodUV=mat2(.194,.125,-.125,.194)*vMapUv;
    vec3 sod=texture2D(map,sodUV).rgb;
    diffuseColor.rgb*=1.+.42*(sod-vec3(.70));
  `)
}

// Soft shoulder dust and tyre wear fade before a junction or sharp turn.
// No lane markings are inferred. All paint is supplied by the site plan.
function roadFinish(shader) {
  shader.vertexShader='attribute vec3 verge; varying vec3 vVerge;\n'+
    shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vVerge=verge;
    `)
  shader.fragmentShader='varying vec3 vVerge;\n'+
    shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float shoulder=vVerge.y-abs(vVerge.x);
      float feather=max(.018,fwidth(vVerge.x));
      float weight=smoothstep(0.,2.8,vVerge.z)*smoothstep(1.7,3.2,vVerge.y);
      float grit=1.-smoothstep(.02,.48+feather,shoulder);
      float track=1.-smoothstep(.055,.36+feather,abs(shoulder-1.10));
      diffuseColor.rgb*=1.-weight*(.145*grit+.071*track)/(1.+feather);
    `)
}

function addMesh(root,data,kind) {
  if(!data.index.length) return
  const g=new T.BufferGeometry()
  for(const key of ['position','uv','color']){
    g.setAttribute(key,new T.Float32BufferAttribute(data[key],key==='uv'?2:3))
  }
  g.setIndex(data.index)
  if(data.normal) g.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3))
  else g.computeVertexNormals()
  if(data.verge) g.setAttribute('verge',new T.Float32BufferAttribute(data.verge,3))
  g.computeBoundingSphere()
  const road=kind!=='grass'
  const mat=new T.MeshLambertMaterial({
    vertexColors:true,map:detail(kind),polygonOffset:road,
    polygonOffsetFactor:road?-.45:0,polygonOffsetUnits:road?-1:0
  })
  mat.color.setScalar(255/182)
  if(kind==='grass') mat.onBeforeCompile=grassFinish
  if(kind==='aggregate') mat.onBeforeCompile=roadFinish
  groundFinish(mat,kind,root.userData.shelter)
  const mesh=new T.Mesh(g,mat)
  mesh.name='landscape / '+kind
  mesh.receiveShadow=true
  root.add(mesh)
  return g
}

// Adaptive squares meet at shared vertices. Each coarse edge incorporates
// every finer neighbour's end points before tessellation, so no T cracks.
function terrainGrid(k,bounds,base,region) {
  const [x0,z0,x1,z1]=bounds, w=x1-x0, d=z1-z0
  const step=Math.max(12,Math.sqrt(w*d/19000))
  const nx=Math.ceil(w/step), nz=Math.ceil(d/step)
  const size=8, dx=w/(nx*size), dz=d/(nz*size), stride=nx*size+1
  const height=new Float32Array(stride*(nz*size+1)).fill(NaN)
  const corners=new Int32Array(height.length).fill(-1)
  const data=batch(), roots=[], leaves=[], tint=new T.Color(base)
  function sample(i,j) {
    const key=j*stride+i
    if(Number.isNaN(height[key])) height[key]=k.h(x0+i*dx,z0+j*dz)
    return height[key]
  }
  function vertex(i,j){
    const key=j*stride+i
    if(corners[key]!==-1) return corners[key]
    const x=x0+i*dx, z=z0+j*dz, y=sample(i,j)
    const id=data.position.length/3
    data.position.push(x,y,z)
    data.uv.push((.8*x+.6*z)/4.3,(.8*z-.6*x)/4.3)
    const shade=noise(x/49,z/49)*.26+noise(x/15,z/15)*.15
    const dry=(region==='sz'?.13:.24)*noise((x+143)/28,(z-82)/28)
    data.color.push(tint.r*(1+shade+dry),tint.g*(1+shade),tint.b*(1+shade-dry*.36))
    return corners[key]=id
  }
  function cell(i,j,s) {
    const node={i,j,s}, u=i+s, v=j+s
    const a=sample(i,j), b=sample(i,v), c=sample(u,v), e=sample(u,j)
    if(s>1){
      const h=s/2, m=i+h, n=j+h, y=sample(m,n)
      const slope=(Math.max(a,b,c,e)-Math.min(a,b,c,e))/(s*Math.min(dx,dz))
      const tolerance=.029+Math.min(.083,.11*slope)
      const err=Math.max(Math.abs(y-(a+c)*.5),Math.abs(y-(b+e)*.5),
        Math.abs(sample(i,n)-(a+b)*.5),Math.abs(sample(m,v)-(b+c)*.5),
        Math.abs(sample(u,n)-(c+e)*.5),Math.abs(sample(m,j)-(e+a)*.5))
      if(err>tolerance){
        node.children=[cell(i,j,h),cell(m,j,h),cell(i,n,h),cell(m,n,h)]
        return node
      }
    }
    vertex(i,j); vertex(i,v); vertex(u,v); vertex(u,j)
    leaves.push(node)
    return node
  }
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++) roots.push(cell(i*size,j*size,size))
  for(const node of leaves){
    const {i,j,s}=node, ring=[]
    const edge=(start,inc)=>{
      for(let t=0;t<s;t++){
        const id=corners[start+t*inc]
        if(id>=0) ring.push(id)
      }
    }
    const a=j*stride+i
    edge(a,stride); edge(a+s*stride,1); edge(a+s*stride+s,-stride); edge(a+s,-1)
    node.start=data.index.length
    if(ring.length===4){
      data.index.push(ring[0],ring[1],ring[2],ring[0],ring[2],ring[3])
    }else{
      const center=vertex(i+s/2,j+s/2)
      for(let t=0;t<ring.length;t++) data.index.push(center,ring[t],ring[(t+1)%ring.length])
    }
    node.end=data.index.length
  }
  return {roots,leaves,data,nx,nz,x0,z0,dx,dz,size}
}

function surfaceSampler(grid,g) {
  const {roots,nx,nz,x0,z0,dx,dz,size}=grid, p=g.attributes.position.array, ids=g.index.array
  return (x,z)=>{
    const i=clamp((x-x0)/dx,0,nx*size), j=clamp((z-z0)/dz,0,nz*size)
    x=x0+i*dx; z=z0+j*dz
    let node=roots[Math.min(nz-1,Math.floor(j/size))*nx+Math.min(nx-1,Math.floor(i/size))]
    while(node.children){
      const h=node.s*.5
      node=node.children[(i>=node.i+h?1:0)+(j>=node.j+h?2:0)]
    }
    for(let t=node.start;t<node.end;t+=3){
      const a=ids[t]*3, b=ids[t+1]*3, c=ids[t+2]*3
      const bx=p[b]-p[a], bz=p[b+2]-p[a+2], cx=p[c]-p[a], cz=p[c+2]-p[a+2]
      const det=bx*cz-bz*cx, rx=x-p[a], rz=z-p[a+2]
      const m=(rx*cz-rz*cx)/det, n=(rz*bx-rx*bz)/det
      if(m>=-.0001 && n>=-.0001 && m+n<=1.0001 || t+3===node.end)
        return p[a+1]+m*(p[b+1]-p[a+1])+n*(p[c+1]-p[a+1])
    }
  }
}

// A segment has square-cut ends. Only the outside of an actual turn gets
// a circular sector. At an inside turn the two rectangles already overlap.
function ribbons(roads) {
  const result=[]
  for(const [points,width,color,offset=.045] of roads){
    if(!(width>0) || points.length<2) continue
    // A null ribbon reserves an opening in the pavement. Leave the
    // continuous terrain and its grass shader visible inside that cut.
    const radius=width/2, tint=new T.Color(color??0)
    const grey=Math.max(tint.r,tint.g,tint.b)-Math.min(tint.r,tint.g,tint.b)
    const kind=color===null?'grass':width>=1 && tint.g>.29 && grey<.26?'stone':'aggregate'
    const chain=[]
    let along=0
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1], [xx,zz]=points[i]
      const len=Math.hypot(xx-x,zz-z)
      if(len<.0001) continue
      const u=(xx-x)/len, v=(zz-z)/len, a=-v*radius, b=u*radius
      const poly=[[x-a,z-b],[x+a,z+b],[xx+a,zz+b],[xx-a,zz-b]]
      const segment={x,z,u,v,len,along,radius,poly,tint,kind,offset}
      result.push(segment)
      chain.push(segment)
      along+=len
    }
    const last=points[points.length-1], first=points[0]
    const loop=Math.hypot(last[0]-first[0],last[1]-first[1])<.0001
    for(let i=loop?0:1;i<chain.length;i++){
      const prev=chain[(i+chain.length-1)%chain.length], next=chain[i]
      const turn=Math.atan2(prev.u*next.v-prev.v*next.u,prev.u*next.u+prev.v*next.v)
      if(Math.abs(turn)<.00001) continue
      const start=Math.atan2(prev.v,prev.u)-Math.sign(turn)*Math.PI/2
      const count=Math.ceil(Math.abs(turn)*clamp(3*Math.sqrt(radius),4,14))
      const {x,z}=next, poly=[[x,z]]
      for(let j=0;j<=count;j++){
        const a=start+turn*j/count
        poly.push([x+radius*Math.cos(a),z+radius*Math.sin(a)])
      }
      if(turn>0) poly.reverse()
      result.push({...next,poly})
    }
  }
  // Deal with paint before its substrate. Last writer wins at equal height.
  return result.reverse().sort((a,b)=>b.offset-a.offset)
}

// Subtract one convex footprint from an unpainted part of a terrain face.
// Carry the original height and smooth normal through every cut. This also
// resolves same-height crossings without a layer-dependent depth bias.
function cut(face,road,remaining) {
  let inside=face
  const rest=[]
  let a=road.poly[road.poly.length-1]
  for(const b of road.poly){
    const dx=b[0]-a[0], dz=b[1]-a[1]
    const dist=p=>dz*(p[0]-a[0])-dx*(p[1]-a[1])
    const keep=[], outside=[]
    let p=inside[inside.length-1], d=dist(p)
    for(const q of inside){
      const e=dist(q)
      if(d*e<0){
        const t=d/(d-e)
        const r=[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t),
          mix(p[3],q[3],t),mix(p[4],q[4],t),mix(p[5],q[5],t)]
        keep.push(r); outside.push(r)
      }
      if(e>=0) keep.push(q)
      if(e<=0) outside.push(q)
      p=q; d=e
    }
    if(keep.length<3){
      remaining.push(face)
      return null
    }
    if(outside.length>=3) rest.push(outside)
    inside=keep
    a=b
  }
  remaining.push(...rest)
  return inside
}

function roadFace(data,road,face) {
  const {tint,offset,kind}=road, first=data.position.length/3
  const stone=kind==='stone'
  // Tiny slivers at nearly coincident cuts can collapse in float32.
  // Reject them at the precision of the eventual GPU buffers.
  const f=Math.fround, x0=f(face[0][0]), z0=f(face[0][1])
  const start=data.index.length
  for(let i=2;i<face.length;i++){
    const b=face[i-1], c=face[i]
    if((f(b[1])-z0)*(f(c[0])-x0)>(f(b[0])-x0)*(f(c[1])-z0))
      data.index.push(first,first+i-1,first+i)
  }
  if(data.index.length===start) return
  const vert=(p,rise,shade,nx,ny,nz)=>{
    const [x,z,y]=p
    data.position.push(x,y+rise,z)
    data.normal.push(nx,ny,nz)
    if(stone){
      data.uv.push((road.along+(x-road.x)*road.u+(z-road.z)*road.v)/4.8,
          ((z-road.z)*road.u-(x-road.x)*road.v+road.radius)/4.8)
    }else{
      data.uv.push(x/2.95,z/2.95)
      const along=(x-road.x)*road.u+(z-road.z)*road.v
      data.verge.push((z-road.z)*road.u-(x-road.x)*road.v,road.radius,
        Math.min(along,road.len-along))
    }
    shade*=1+noise(x/7,z/7)*.084+noise(x/26,z/26)*.073
    data.color.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
  for(const p of face) vert(p,offset,1,p[3],p[4],p[5])
  if(offset<=.001) return
  // Only an original ribbon edge may need a riser. Never extrude an
  // artificial cut between terrain faces or an opening left by paint.
  let p=face[face.length-1]
  for(const q of face){
    const x=q[0]-p[0], z=q[1]-p[1], len=Math.hypot(x,z)
    if(len>.0001){
      let a=road.poly[road.poly.length-1]
      for(const b of road.poly){
        const u=b[0]-a[0], v=b[1]-a[1]
        if(Math.abs(u*(p[1]-a[1])-v*(p[0]-a[0]))<1e-6 && Math.abs(u*z-v*x)<1e-6){
          const id=data.position.length/3, nx=-z/len, nz=x/len
          vert(p,offset,.72,nx,0,nz); vert(p,0,.43,nx,0,nz)
          vert(q,offset,.72,nx,0,nz); vert(q,0,.43,nx,0,nz)
          data.index.push(id,id+1,id+2,id+2,id+1,id+3)
          break
        }
        a=b
      }
    }
    p=q
  }
}

function layRoads(root,roads,grid,g) {
  const {roots,leaves,nx,nz,x0,z0,dx,dz,size}=grid
  const batches={stone:batch(),aggregate:batch()}
  batches.aggregate.verge=[]
  for(const data of Object.values(batches)) data.normal=[]
  for(const road of ribbons(roads)){
    const xs=road.poly.map(p=>(p[0]-x0)/dx)
    const zs=road.poly.map(p=>(p[1]-z0)/dz)
    const l=Math.min(...xs), r=Math.max(...xs), t=Math.min(...zs), b=Math.max(...zs)
    const visit=node=>{
      const {i,j,s}=node
      if(i>=r || i+s<=l || j>=b || j+s<=t) return
      // Reject cells outside the long sides of a diagonal road early.
      const distance=road.u*(z0+(j+s*.5)*dz-road.z)-road.v*(x0+(i+s*.5)*dx-road.x)
      if(Math.abs(distance)>road.radius+.5*s*(Math.abs(road.u)*dz+Math.abs(road.v)*dx)) return
      if(node.children) node.children.forEach(visit)
      else (node.paint??=[]).push(road)
    }
    for(let j=Math.max(0,Math.floor(t/size));j<Math.min(nz,Math.ceil(b/size));j++)
      for(let i=Math.max(0,Math.floor(l/size));i<Math.min(nx,Math.ceil(r/size));i++) visit(roots[j*nx+i])
  }
  const pos=g.attributes.position.array, n=g.attributes.normal.array
  const point=t=>{
    const i=g.index.array[t]*3
    return [pos[i],pos[i+2],pos[i+1],n[i],n[i+1],n[i+2]]
  }
  for(const node of leaves){
    if(!node.paint) continue
    for(let t=node.start;t<node.end;t+=3){
      let unpainted=[[point(t),point(t+1),point(t+2)]]
      for(const road of node.paint){
        const rest=[]
        for(const face of unpainted){
          const patch=cut(face,road,rest)
          if(patch && road.kind!=='grass') roadFace(batches[road.kind],road,patch)
        }
        if(!rest.length) break
        unpainted=rest
      }
    }
    delete node.paint
  }
  for(const [key,data] of Object.entries(batches)) addMesh(root,data,key)
}

// A top-down visibility mask gives the paving and grass a soft, stable
// falloff at the base of walls, under eaves and beneath the canopy. Its
// mip levels represent different distances, independent of screen size.
function shelter([x,z,X,Z],buildings,trees){
  const c=document.createElement('canvas'),n=1024
  c.width=c.height=n
  const ctx=c.getContext('2d')
  ctx.scale(n/(X-x),n/(Z-z))
  ctx.translate(-x,-z)
  ctx.fillStyle='#fff'
  for(const [u,v,w,d,a] of buildings){
    ctx.save();ctx.translate(u,v);ctx.rotate(-a)
    ctx.fillRect(-w/2,-d/2,w,d)
    ctx.restore()
  }
  ctx.fillStyle='rgba(255,255,255,.48)'
  for(const [u,v,h] of trees){
    ctx.beginPath();ctx.arc(u,v,h*.36,0,Math.PI*2);ctx.fill()
  }
  const map=new T.CanvasTexture(c)
  map.flipY=false
  return {map,uv:new T.Vector4(x,z,1/(X-x),1/(Z-z))}
}

export function landscape(k,root,bounds,color,roads,region,buildings,trees) {
  root.userData.shelter=shelter(bounds,buildings,trees)
  const grid=terrainGrid(k,bounds,color,region)
  const g=addMesh(root,grid.data,'grass')
  layRoads(root,roads,grid,g)
  return surfaceSampler(grid,g)
}
