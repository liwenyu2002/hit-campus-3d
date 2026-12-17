import * as T from 'three'

// Three orthogonal projections of the same plant. Front to back slices
// retain both the gaps between branches and the depth of the crown.
const atlas=[]
export async function loadCanopy(data,small){
  const loader=new T.TextureLoader()
  await Promise.all(data.map(async({src,width,relief},i)=>{
    const map=await loader.loadAsync(src)
    map.flipY=false
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=small?1:4
    atlas[i]={map,width,relief:atob(relief)}
  }))
}

function canopyModel(id,background){
  const {map,width,relief}=atlas[id]
  const pos=[],uv=[],norm=[],axes=[],index=[]
  const coord=(axis,u,v,z)=>axis===0?[u,v,z]:axis===1?[z,v,u]:[u,z,v]
  function sheet(axis,layer){
    const far=layer===-1,n=far?1:8
    const l=far?3:axis,r=far?axis:layer
    const depth=(u,v)=>relief.charCodeAt((axis*4+layer)*81+v*9+u)
    const start=pos.length/3
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const a=i/n,b=j/n,d=far?.5:(depth(i,j)/254||(layer+.5)/4)
      const [x,y,z]=coord(axis,a,b,d)
      const edge=3/(map.image.width/4-6)
      const real=t=>t+(2*t-1)*edge
      pos.push((real(x)-.5)*width,real(y), (real(z)-.5)*width)
      uv.push((l+a)/4,(r+b)/4)
      axes.push(...coord(axis,0,0,1))
      norm.push(...new T.Vector3((x-.5)*.81,.59+y*.66,(z-.5)*.81).normalize().toArray())
      const q=start+j*(n+1)+i
      if(i&&j&&(far||depth(i,j)||depth(i-1,j)||depth(i,j-1)||depth(i-1,j-1)))
        index.push(q-n-2,q-n-1,q,q-n-2,q,q-1)
    }
  }
  for(let a=0;a<3;a++)sheet(a,-1)
  if(!background)for(let a=0;a<3;a++)for(let i=0;i<4;i++)sheet(a,i)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('projectionAxis',new T.Float32BufferAttribute(axes,3))
  geo.setIndex(index)
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:background?.25:.41})
  mat.name='分层树冠'
  mat.onBeforeCompile=shader=>{
    // Normals follow the crown envelope, independent of card winding.
    shader.vertexShader='attribute vec3 projectionAxis;varying float viewCos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 direction=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*projectionAxis);
      viewCos=dot(direction,normalize(mvPosition.xyz));
    `)
    shader.fragmentShader='varying float viewCos;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
      .replace('#include <emissivemap_fragment>',`
        totalEmissiveRadiance += diffuseColor.rgb * vec3(.153,.172,.158);
      `)
      .replace('#include <alphatest_fragment>',`
        // At grazing incidence a mip footprint can reach the adjacent view
        // in the atlas. Reject fragments that straddle the cell boundary.
        vec2 du=fwidth(vMapUv);
        vec2 border=abs(fract(vMapUv*4.+.5)-.5)*.25;
        if(any(lessThan(border,min(vec2(.031),du*1.27+.00032))))discard;
        float px=max(du.x,du.y);
        float cutoff=mix(alphaTest,.196,smoothstep(.002,.021,px));
        float front=smoothstep(.22,.51,abs(viewCos));
        if(diffuseColor.a*front<cutoff)discard;
      `)
  }
  return {geo,mat}
}

export function woodlandBatches(add,rows,id,background=false){
  if(!rows.length||!atlas[id])return
  const {geo,mat}=canopyModel(id,background)
  const cells=new Map(),unit=background?405:id===2?54:118
  for(const p of rows){
    const key=Math.floor(p.x/unit)*4096+Math.floor(p.z/unit)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(p)
  }
  for(const stand of cells.values()){
    const mesh=new T.InstancedMesh(geo,mat,stand.length)
    mesh.name=background?'远景林带':id===2?'水岸草本':'乔木 · 枝叶'
    for(const [i,p] of stand.entries()){
      mesh.setMatrixAt(i,p.matrix)
      mesh.setColorAt(i,p.tint)
    }
    mesh.receiveShadow=true
    mesh.castShadow=!background
    mesh.computeBoundingSphere()
    if(!background){
      const {center,radius}=mesh.boundingSphere
      const range=radius+(id===2?27:78)
      mesh.onBeforeRender=(renderer,scene,camera)=>{
        const near=camera.position.distanceToSquared(center)<range*range
        geo.setDrawRange(near?18:0,near?geo.index.count-18:18)
      }
      mesh.onBeforeShadow=()=>geo.setDrawRange(0,18)
    }
    add(mesh)
  }
}

// Mipmapped forest floor for slopes outside the visitor map. Wrap stamps
// over both edges, including corners, so distant ridges have no tile seam.
export function forestMap(random){
  const c=document.createElement('canvas'),n=768
  c.width=c.height=n
  const g=c.getContext('2d')
  g.fillStyle='#324937'
  g.fillRect(0,0,n,n)
  for(let i=0;i<890;i++){
    const image=atlas[random()<.86?0:1].map.image,side=image.width/4
    const a=6.28*random(),x=n*random(),z=n*random(),d=34+random()*61
    g.globalAlpha=.7+random()*.3
    for(let u=x-n;u<=x+n;u+=n)for(let v=z-n;v<=z+n;v+=n){
      if(u<-d||u>n+d||v<-d||v>n+d)continue
      g.setTransform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),u,v)
      g.drawImage(image,side*3,side*2,side,side,-d*.5,-d*.5,d,d)
    }
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return map
}

// Scatter on the faces of the actual terrain, not a second height function.
export function treeLine(k,p,indices,rnd){
  const rows=[]
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
    if(p[a+2]>182||p[a+2]<-698||p[a+1]<13)continue
    const dx=p[b]-p[a],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ez=p[c+2]-p[a+2]
    const n=Math.abs(dx*ez-dz*ex)/(p[a+2]<-340?590:264)
    for(let j=rnd();j<n;j++){
      const s=Math.sqrt(rnd()),u=s*rnd(),v=s-u
      const x=p[a]+dx*u+ex*v,z=p[a+2]+dz*u+ez*v
      const variation=Math.sin(.039*x+.017*z)*Math.cos(.043*z-.015*x)
      if(rnd()<.23-.39*variation)continue
      const y=p[a+1]*(1-s)+p[b+1]*u+p[c+1]*v,h=7+rnd()*15+variation*5
      const matrix=new T.Matrix4().makeRotationY(rnd()*6.28)
        .scale(new T.Vector3(h*1.1,h,h*1.2)).setPosition(x,y-h*.28,z)
      const tint=new T.Color(.72,.87,1.08).multiplyScalar(.83+rnd()*.56+.29*variation)
      rows.push({x,z,tint,matrix})
    }
  }
  woodlandBatches(o=>k.mesh(o),rows,0,true)
}

// Irregular groups on the unlabelled urban fringe. A partially buried
// understory leaves breaks in the skyline beneath the taller overstory.
export function fringe(k,rnd,sites,clear=()=>true){
  const rows=[]
  for(const [cx,cz,w,d,count] of sites){
    for(let i=0;i<count;i++){
      const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())
      const x=cx+Math.cos(a)*w*r,z=cz+Math.sin(a)*d*r
      const field=.45*Math.sin(.049*x-.067*z)+.27*Math.cos(.137*x+.027*z)
      if(rnd()>.74+field||!clear(x,z))continue
      const h=7+rnd()*8.9+3.1*field,s=h*(.8+.51*rnd())
      const tint=new T.Color(.94+.3*rnd(),1.03,.96+.23*rnd()).multiplyScalar(.82+.24*rnd()+field*.23)
      const matrix=new T.Matrix4().makeRotationY(rnd()*6.28).scale(new T.Vector3(s,h,s))
        .setPosition(x,k.h(x,z)-h*(rnd()>.64?.44:.069),z)
      rows.push({x,z,matrix,tint})
    }
  }
  woodlandBatches(o=>k.mesh(o),rows,0,true)
}
