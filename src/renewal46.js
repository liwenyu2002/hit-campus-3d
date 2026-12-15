// Bounds in district 0 coordinates, ordered west, east, north, south.
// Each footprint includes the old entrance apron, not the adjacent street.
export const renewalSites46 = [
  { labels: ['逸夫楼'], height:29.6, bounds: [-36,53,-165,-112] },
  // The former 东力楼 met the south wall of 动力楼 and the north wall of
  // 节能楼. Keep both existing walls, their roof lips and the skywalk intact.
  { labels: ['东力楼'], height:14.6, bounds: [-111.4,-89.6,-189.62,-153.56], courtyard:true }
]

// Only the selection persists when a phone frees the GLB. Scene objects
// belong to their district, so a released campus can be garbage collected.
const shown=new Set()
export const restored47=site=>shown.has(site)
export const siteName47=label=>renewalSites46.find(s=>s.labels[0]+'旧址'===label)
export function siteAt47(x,z){
  if(x< -112||x>54||z< -191||z> -111)return null
  for(const s of renewalSites46){
    const [a,b,c,d]=s.bounds
    if(x>=a-.43&&x<=b+.43&&z>=c-.43&&z<=d+.43)return s
  }
  return null
}
const scenes=new WeakMap()
export function renewal46(T,root,batch){
  if(scenes.has(root))return
  const records=renewalSites46.map(site=>{
    const house=new T.Group(),works=new T.Group()
    house.name=site.labels[0]+' · 拆前复原'
    works.name=site.labels[0]+' · 施工现状'
    const value=+shown.has(site)
    return {site,house,works,value,target:value,height:site.height+1}
  })
  scenes.set(root,records)
  // Reuse the original glTF and its textures. Partition the instanced
  // window/AC rows before batching to avoid leaking pieces into the present.
  for(const g of [...root.children]){
    const record=records.find(r=>r.site.labels.includes(g.userData.label))
    if(record){
      record.house.add(g)
      record.shell=g
    }else if(g.transforms26){
      const groups=records.map(()=>[]),rows=g.transforms26
      let w=0
      for(const row of rows){
        const {x,z}=row.position
        const j=records.findIndex(({site:{bounds:[a,b,c,d]}})=>x>=a&&x<=b&&z>=c&&z<=d)
        if(j<0)rows[w++]=row
        else groups[j].push(row)
      }
      rows.length=w
      groups.forEach((part,j)=>{if(part.length)batch(g,records[j].house,part)})
      if(!w)root.remove(g)
    }
  }
  let seed=11129
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Low footprint repeating grit, with overlapping patches and track marks.
  // No photo or network fetch is needed. Keep mipmaps for distant flyovers.
  function finish(parent,positions,colors,uv,name,map) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    const mat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map})
    mat.userData.styled=1
    const obj=new T.Mesh(geo,mat)
    obj.name=name
    obj.receiveShadow=true
    parent.add(obj)
    return obj
  }
  const soil=[],tints=[],uv=[],panels=[],rgb=[],marks=[]
  const face=(a,b,c,t,layer=0)=>{
    panels.push(...a,...b,...c)
    for(let i=0;i<3;i++)rgb.push(...t)
    if(layer)marks.push(...layer)
    else marks.push(0,0,0,0,0,0)
  }
  function quad(a,b,c,d,color){
    face(a,b,c,color);face(a,c,d,color)
  }
  const grade=.194
  function fence(x,z,X,Z){
    const count=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/2.8))
    const dx=(X-x)/count,dz=(Z-z)/count,th=Math.hypot(dx,dz)
    const pt=(u,y,v=0)=>[x+u*dx-v*dz/th,y,z+u*dz+v*dx/th]
    const metal=[.074,.149,.105], cap=[.235,.315,.27], stone=[.234,.218,.191]
    for(let j=0;j<count;j++){
      const g=.132+.055*rand(),c=[.017,g,.064]
      const front=(l,r,lo,hi,off,color)=>
        quad(pt(j+l,lo,off),pt(j+r,lo,off),pt(j+r,hi,off),pt(j+l,hi,off),color)
      // Edge-to-edge panels on concrete footings. The chevrons appear
      // in the November construction photos. Text is too small to read.
      front(0,1,-.043,grade+.04,.069,stone)
      // One continuous sheet. Paint and rolled ribs share its depth at
      // oblique angles. The cells' first coordinate distinguishes markings.
      const A=pt(j,.13),B=pt(j+1,.13),C=pt(j+1,2.28),D=pt(j,2.28)
      const m=j%3===1?3:1
      face(A,B,C,c,[m,0,m+1,0,m+1,1])
      face(A,C,D,c,[m,0,m+1,1,m,1])
      front(0,.029,.09,2.28,.04,metal)
      front(0,1,2.28,2.32,.048,metal)
      quad(pt(j,2.32,.048),pt(j+1,2.32,.048),pt(j+1,2.32,-.048),pt(j,2.32,-.048),cap)
      quad(pt(j,grade+.04,.069),pt(j+1,grade+.04,.069),pt(j+1,grade+.04),pt(j,grade+.04),stone)
    }
  }
  const ground=(x,y,z,t)=>{
    soil.push(x,y,z);tints.push(t,t*.853,t*.703);uv.push(x*.077+z*.024+.14*Math.cos(z*.203),z*.08-x*.017+.057*Math.cos(x*.31))
  }
  // Broken concrete and brick piles are indicative. Use a rough continuous
  // base plus a small number of individually tilted pieces, all in one batch.
  function rubble(x,z,r,h,col){
    const n=r>1?10:5, angle=rand()*6.28
    const tip=[x+.21*r,grade+h,z-.17*r],ring=[]
    for(let j=0;j<n;j++){
      const a=angle+j*2*Math.PI/n,b=r*(.71+.39*rand())
      ring.push([x+b*Math.cos(a),grade-.042,z+b*Math.sin(a)*.72])
    }
    for(let j=0;j<n;j++){
      const shade=.71+.36*rand()
      face(ring[(j+1)%n],ring[j],tip,col.map(v=>v*shade))
    }
  }
  const sections=[]
  for (const {site:{bounds:[a,b,c,d],courtyard}} of records) {
    fence(b,d,b,c);fence(a,c,a,d)
    if (courtyard) {
      // At the corner the existing building stops a few metres short.
      fence(a,d,-108,d)
      // Return panels against the two existing walls, just inside the eaves.
      fence(a,c-.54,a,c); fence(b,c,b,c-.54)
      fence(b,d+.56,b,d); fence(-108,d,-108,d+.56)
    } else {
      fence(a,d,b,d);fence(b,c,a,c)
    }
    // Cover the baked car park, lawn and 15 cm kerbs. Grid cells follow
    // the same relief sampler as the street and meet the panels from below.
    const w=Math.ceil((b-a)/3),l=Math.ceil((d-c)/3),grid=[]
    for(let i=0;i<=w;i++)for(let k=0;k<=l;k++){
      const x=a+(b-a)*i/w,z=c+(d-c)*k/l+(courtyard&&k===0?-.54:courtyard&&k===l&&x>=-108 ? .56 : 0)
      const edge=!i||!k||i===w||k===l
      grid.push([x,grade+(edge?0:rand()*.044),z,(edge ? .28 : .418)+rand()*.113+.037*Math.cos(x*.17+z*.11)])
    }
    for(let i=0;i<w;i++)for(let k=0;k<l;k++){
      const u=i*(l+1)+k,v=u+l+1
      for(const q of [u,u+1,v,v,u+1,v+1])ground(...grid[q])
    }
    for(let j=0;j<(courtyard?3:11);j++){
      const x=a+(.175+.65*rand())*(b-a),z=c+(.16+.672*rand())*(d-c)
      const radius=(courtyard ? .58 : 1)*(2.24+rand()*2.93),h=.43+rand()*1.19
      rubble(x,z,radius,h,[.286,.236,.197])
      for(let k=0;k<52;k++){
        const ang=rand()*6.28,r=radius*(.32+rand()*1.03),s=.094+rand()*.44
        rubble(x+Math.cos(ang)*r,z+Math.sin(ang)*r*.75,s,
          s*.97+h*Math.max(0,1-r/radius),[[.394,.357,.315],[.271,.224,.178],[.25,.128,.09],[.426,.422,.384]][k%4])
      }
    }
    // Scattered chips between the heaps help break up the repeated tracks.
    for(let j=0;j<(courtyard?28:135);j++){
      const r=.05+rand()**2*.25
      rubble(a+1+rand()*(b-a-2),c+1+rand()*(d-c-2),r,.056+r*.45,[.31,.268,.224])
    }
    sections.push([soil.splice(0),tints.splice(0),uv.splice(0),panels.splice(0),rgb.splice(0),marks.splice(0)])
  }
  const side=256,data=new Uint8Array(side*side*4)
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const q=(y*side+x)*4,a=2*Math.PI/side
    const u=(x+Math.round(6*Math.sin(a*y)+4*Math.cos(a*y*2)))&255
    const track=Math.abs(u-89)<9||Math.abs(u-151)<9
    const v=151+94*rand()+4*Math.sin(a*(x*3+y))+3*Math.sin(a*(y*3-x*2))-
        (track?9+(((x+y*3)&15)<6?30:0):0)
    data[q]=data[q+1]=data[q+2]=Math.min(255,v)
    data[q+3]=255
  }
  const map=new T.DataTexture(data,side,side)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.needsUpdate=true
  records.forEach((r,i)=>{
    const [soil,tints,uv,panels,rgb,marks]=sections[i]
    r.soil=finish(r.works,soil,tints,uv,'施工区 · 夯土与车辙',map)
    r.panels=finish(r.works,panels,rgb,marks,'施工区 · 绿色围挡及清运碎石',null)
    sheets47(r.panels.material)
    grade47(T,r)
    if(r.site.courtyard&&r.shell)abut47(r.shell)
    root.add(r.works,r.house)
    r.house.traverse(o=>{if(o.isMesh)o.userData.archive47=true})
    r.works.traverse(o=>{if(o.isMesh)o.userData.archive47=true})
    place47(r)
  })
}

// The two end faces of the courtyard link were exactly coplanar with
// neighbouring walls. Tuck only the hidden joint into each existing wall.
// Leave the eaves, window rows and both adjoining buildings untouched.
function abut47(shell){
  shell.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const p=o.geometry.getAttribute('position')
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i)
      if(Math.abs(z+190.16)<.001)p.setZ(i,-190.176)
      if(Math.abs(z+153)<.001)p.setZ(i,-152.984)
    }
  })
}

// Ribs and paint are integral to the fence. Fade the rib contrast below
// pixel size instead of drawing many thin coplanar strips over the sheet.
function sheets47(mat){
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 sheet47;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsheet47=uv;')
    s.fragmentShader='varying vec2 sheet47;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 w47=fwidth(sheet47);
      if(sheet47.x>.5){
        float x47=sheet47.x-(sheet47.x>2.5?3.:1.);
        float rib47=abs(fract(10.*x47+.5)-.5);
        float width47=.009+5.*w47.x;
        float fade47=1.-smoothstep(.017,.084,w47.x);
        diffuseColor.rgb*=1.-.32*(1.-smoothstep(.027,.057+width47,rib47))*fade47;
        if(sheet47.x>2.5){
          float u47=abs(x47-.5);
          float h47=2.15*sheet47.y-1.085+2.86*u47;
          float v47=min(abs(h47),abs(h47-.67));
          float aa47=.002+1.075*w47.y+1.43*w47.x;
          float paint47=(1.-smoothstep(.115-aa47,.115+aa47,v47))*
                        (1.-smoothstep(.133-w47.x,.133+w47.x+.0001,u47));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.806,.734),paint47);
        }
      }`)
  }
}

// The base map contains the shadows of both low wings. Never expose a
// shadow before its roof has emerged. Keep the gravel surface at grade
// during this dissolve so it cannot intersect the lawn and kerbs.
function grade47(T,r){
  const mesh=r.soil,mat=mesh.material
  const p=mesh.geometry.getAttribute('position'),delay=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const west=1-smooth((x+2)/22),south=smooth((z+153)/10)
    delay[i]=r.site.courtyard ? .23 : .30+(.2+.205*west)*south
  }
  mesh.geometry.setAttribute('delay47',new T.BufferAttribute(delay,1))
  mesh.renderOrder=-1
  mat.side=T.FrontSide
  mat.transparent=true
  r.blend={value:0}
  mat.onBeforeCompile=s=>{
    s.uniforms.lift47=r.blend
    s.vertexShader='uniform float lift47; attribute float delay47; varying float opacity47;\n'+
      s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nopacity47=1.-smoothstep(delay47,delay47+.21,lift47);')
    s.fragmentShader='varying float opacity47;\n'+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.a*=opacity47;')
  }
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// Integral of an eased acceleration, a steady lift, then a longer brake.
// Position, speed and acceleration agree on both sides of each join.
function lift47(u){
  const t=(u-.035)/.965,a=.235,b=.36
  if(t<=0)return 0
  if(t>=1)return 1
  const span=1-.5*(a+b)
  const ramp=x=>x*x*x*(1-.5*x)
  if(t<a)return a*ramp(t/a)/span
  if(t>1-b)return 1-b*ramp((1-t)/b)/span
  return (t-.5*a)/span
}
function place47(r){
  const u=r.value,f=lift47(u)
  r.blend.value=f
  r.soil.visible=f<(r.site.courtyard ? .44 : .915)
  r.soil.material.depthWrite=f<=(r.site.courtyard ? .23 : .30)
  r.panels.position.y=-2.51*smooth(u/.192)
  r.panels.visible=u<.192
  r.works.visible=r.soil.visible||r.panels.visible
  // Keep the buried windows out of the shadow and colour passes.
  r.house.visible=f>(r.site.courtyard ? .047 : .052)
  r.house.position.y=-(1-f)*r.height
  if(r.dust){
    r.dust.visible=f>r.dustStart&&f<r.dustEnd
    r.phase.value=f
  }
}

// Survey-space wall runs. The last number is the roof height of this
// particular wing. Dust starts at the moving contact edge, never on a roof.
// A single depth-tested pass, independent of window count and hidden at rest.
function makeDust47(T,r){
  if(r.dust)return
  const runs=r.site.courtyard?[
    [-111.4,-189,-111.4,-154,14.57],[-89.6,-189,-89.6,-154,14.57]
  ]:[
    [-19,-150,21,-150,24.8],[21,-150,34,-150,28.43],
    [-19,-163.95,34,-163.95,24.8],[26.6,-150,26.6,-124,16.95],
    [52.38,-150,52.38,-118,16.95],[27,-117.4,52,-117.4,16.95],
    [-34.7,-136,-34.7,-122,10.4],[-34.7,-122,-29,-115.4,10.4],
    [-29,-115.4,-8,-115.4,10.4],[-8,-115.4,-2.8,-122,10.4],
    [-2.8,-122,-2.8,-137,10.4],[-2.8,-137,-10,-145,10.4],
    [-10,-145,-25,-145,10.4],[-25,-145,-34.7,-136,10.4],
    [-4,-119.6,26,-119.6,6.36]
  ]
  const pos=[],nrm=[],uv=[],index=[],plume=[]
  r.dustStart=1;r.dustEnd=0
  let seed=16307
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [x,z,X,Z,roof] of runs){
    const count=Math.ceil(Math.hypot(X-x,Z-z)/1.65)
    for(let i=0;i<count;i++){
      const t=(i+rand())/count,k=pos.length/3
      const start=1-roof/r.height-.04+.058*rand()
      const life=Math.min(.994-start,.195+.274*rand())
      r.dustStart=Math.min(r.dustStart,start)
      r.dustEnd=Math.max(r.dustEnd,start+life)
      const radius=1.22+1.24*rand(),phase=rand()*6.28
      for(let j=0;j<4;j++){
        pos.push(x+t*(X-x),.24,z+t*(Z-z))
        nrm.push(0,1,0)
        plume.push(start,life,radius,phase)
      }
      uv.push(-1,-1,1,-1,1,1,-1,1)
      index.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [attr,list,size] of [['position',pos,3],['normal',nrm,3],['uv',uv,2],['puff47',plume,4]])
    g.setAttribute(attr,new T.Float32BufferAttribute(list,size))
  g.computeBoundingSphere()
  g.boundingSphere.radius+=24
  const mat=new T.MeshLambertMaterial({color:0xd6c4a9,transparent:true,depthWrite:false})
  r.phase={value:0};r.time={value:0}
  mat.onBeforeCompile=s=>{
    s.uniforms.phase47=r.phase
    s.uniforms.clock47=r.time
    s.vertexShader='uniform float phase47,clock47; attribute vec4 puff47; varying vec3 cloud47;\n'+
      s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float age47=clamp((phase47-puff47.x)/puff47.y,0.,1.);
        float pulse47=smoothstep(.0,.26,age47)*(1.-smoothstep(.32,1.,age47));
        cloud47=vec3(uv,pulse47);
        float wind47=sin(puff47.w+clock47*2.3);
        transformed.xz+=pulse47*vec2(.28+.38*wind47,.13*wind47);
        transformed.y+=pulse47*(.43+.23*wind47);
      `).replace('#include <project_vertex>',`
        #include <project_vertex>
        mvPosition.xy+=uv*vec2(1.,.55+.13*wind47)*puff47.z*(.26+.74*pulse47);
        gl_Position=projectionMatrix*mvPosition;
        if(pulse47==0.)gl_Position=vec4(2.,2.,2.,1.);
      `)
    s.fragmentShader='varying vec3 cloud47;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float air47=max(0.,1.-dot(cloud47.xy,cloud47.xy));
      diffuseColor.a*=.238*air47*air47*cloud47.z;
    `)
  }
  const mesh=r.dust=new T.Mesh(g,mat)
  mesh.name='复原 · 墙脚扬尘'
  mesh.userData.archive47=true
  mesh.receiveShadow=true
  mesh.renderOrder=1
  r.works.parent.add(mesh)
}

export function toggle47(T,root,site,immediate){
  const r=scenes.get(root)?.find(q=>q.site===site)
  if(!r?.shell)return false
  r.target=1-r.target
  if(r.target)shown.add(site)
  else shown.delete(site)
  if(!immediate)makeDust47(T,r)
  else r.value=r.target
  place47(r)
  return true
}
export function frame47(root,seconds){
  const rows=scenes.get(root)
  if(!rows||!(seconds>0))return 0
  let change=0
  for(const r of rows){
    if(r.value===r.target)continue
    const delta=seconds/(r.site.courtyard?(r.target?1.98:1.49):(r.target?2.36:1.75))
    if(r.dust)r.time.value+=seconds
    r.value=r.target?Math.min(1,r.value+delta):Math.max(0,r.value-delta)
    place47(r)
    change=Math.max(change,r.value===r.target?2:1)
  }
  return change
}
export function progress47(root,site){
  const r=scenes.get(root)?.find(q=>q.site===site)
  return r?lift47(r.value):+restored47(site)
}
export function pick47(T,root,ray,offset,obstacle){
  let best=Infinity,chosen=null
  // Work in terrain-relative coordinates. A broad phase avoids raycasting
  // any triangles on ordinary mouse-look clicks elsewhere in the campus.
  for(const r of scenes.get(root)||[]){
    const [a,b,c,d]=r.site.bounds
    const h=offset((a+b)/2,(c+d)/2)
    const box=new T.Box3(new T.Vector3(a,h-2,c),new T.Vector3(b,h+r.height+2,d))
    // A constant centre elevation misses the near fence by up to 1.69 m.
    // Fit the change of grade only over the section inside the bounds.
    // Scale the resulting distance back to the original eye ray.
    const sight=ray.ray,entry=new T.Vector3(),exit=new T.Vector3()
    if(box.containsPoint(sight.origin))entry.copy(sight.origin)
    else if(!sight.intersectBox(box,entry))continue
    const start=entry.distanceTo(sight.origin)
    if(start>450)continue
    const back=new T.Ray(sight.at(start+140,new T.Vector3()),sight.direction.clone().negate())
    if(!back.intersectBox(box,exit))continue
    const rise=offset(entry.x,entry.z)
    const slope=(offset(exit.x,exit.z)-rise)/Math.max(.01,entry.distanceTo(exit))
    const local=new T.Raycaster()
    local.ray.copy(sight)
    local.ray.origin.y-=rise-start*slope
    local.ray.direction.y-=slope
    const scale=local.ray.direction.length()
    local.ray.direction.normalize()
    local.far=Math.min(450,best)*scale
    for(const m of [r.panels,r.soil,r.shell]){
      if(!m||!m.parent.visible||!m.visible)continue
      const hit=local.intersectObject(m,true)[0]
      if(!hit||hit.point.y<-.1)continue
      const distance=hit.distance/scale
      if(distance>=best)continue
      let visible=true
      const p=new T.Vector3()
      for(let t=1;t<distance-1;t+=1.25){
        ray.ray.at(t,p)
        if(siteAt47(p.x,p.z)===r.site)break
        if(p.y<120&&obstacle(p.x,p.z)+offset(p.x,p.z)>p.y+1.2){visible=false;break}
      }
      if(visible){chosen=r.site;best=distance}
    }
  }
  return chosen
}
