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
  }
  const soil=[],tints=[],uv=[],panels=[],rgb=[]
  const face=(a,b,c,t)=>{
    panels.push(...a,...b,...c)
    for(let i=0;i<3;i++)rgb.push(...t)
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
      front(0,1,.13,2.282,0,c)
      front(0,.029,.09,2.318,.04,metal)
      front(0,1,2.28,2.32,.016,metal)
      quad(pt(j,2.32,.048),pt(j+1,2.32,.048),pt(j+1,2.32,-.048),pt(j,2.32,-.048),cap)
      for(let k=1;k<=9;k++){
        const u=k/10
        front(u,u+.009,.218,2.27,.017,[.014,g*.65,.042])
      }
      if(j%3===1)for(const h of [.72,1.39])for(const s of [-1,1]){
        const u=j+.5,v=u+s*.133
        quad(pt(u,h+.38,.037),pt(v,h,.037),pt(v,h+.231,.037),pt(u,h+.611,.037),[.77,.806,.734])
      }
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
    sections.push([soil.splice(0),tints.splice(0),uv.splice(0),panels.splice(0),rgb.splice(0)])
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
    const [soil,tints,uv,panels,rgb]=sections[i]
    finish(r.works,soil,tints,uv,'施工区 · 夯土与车辙',map)
    finish(r.works,panels,rgb,null,'施工区 · 绿色围挡及清运碎石',null)
    root.add(r.works,r.house)
    r.house.traverse(o=>{if(o.isMesh)o.userData.archive47=true})
    r.works.traverse(o=>{if(o.isMesh)o.userData.archive47=true})
    place47(r)
  })
}

// Lift the intact structure through the local ground. The fence sinks first,
// followed by a sweep of warm light over the facade, then a short settle.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function place47(r){
  const u=r.value,f=smooth((u-.105)/.86),clear=smooth(u/.21)
  r.works.visible=u<.35
  // The packed soil stays in place a little longer than the fence, so
  // underground geometry cannot darken a bare yard before it appears.
  r.works.children[1].position.y=-clear*2.65
  r.works.children[0].position.y=-smooth((u-.12)/.23)*.35
  r.house.visible=f>0
  r.house.position.y=-(1-f)*r.height
  if(r.traces){
    r.traces.visible=u>.105&&u<1
    r.traceHeight.value=r.height*(-.02+1.11*smooth((u-.28)/.72))
    r.tracePower.value=smooth((u-.105)/.17)*(1-smooth((u-.85)/.15))
  }
}

function makeTraces(T,r){
  if(r.traces||!r.shell)return
  // Reuse facade buffers with a transparent overlay. The ground, trees,
  // foreground buildings and the nearest face still occlude the light.
  const layer=r.traces=new T.Group()
  r.tracePower={value:0};r.traceHeight={value:0}
  layer.name='复原 · 立面扫光'
  const mat=new T.MeshBasicMaterial({color:0xffda96,transparent:true,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false})
  mat.forceSinglePass=true
  mat.onBeforeCompile=s=>{
    s.uniforms.revealHeight=r.traceHeight
    s.uniforms.revealPower=r.tracePower
    s.vertexShader='varying float facadeY;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfacadeY=(modelMatrix*vec4(position,1.)).y;')
    s.fragmentShader='varying float facadeY; uniform float revealPower,revealHeight;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        float dist=abs(facadeY-revealHeight);
        diffuseColor.a=revealPower*(.61*(1.-smoothstep(.025,.21,dist))+.32*exp(-dist*1.45));
        #include <opaque_fragment>`)
  }
  r.shell.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const light=new T.Mesh(o.geometry,mat)
    light.name=layer.name
    light.userData.archive47=true
    light.matrixAutoUpdate=false
    light.matrix.copy(o.matrix)
    layer.add(light)
  })
  r.house.add(layer)
}
export function toggle47(T,root,site,immediate){
  const r=scenes.get(root)?.find(q=>q.site===site)
  if(!r?.shell)return false
  r.target=1-r.target
  if(r.target)shown.add(site)
  else shown.delete(site)
  if(!immediate)makeTraces(T,r)
  else r.value=r.target
  place47(r)
  return true
}
export function frame47(root,seconds){
  const rows=scenes.get(root)
  if(!rows)return 0
  let change=0
  for(const r of rows){
    if(r.value===r.target)continue
    const delta=seconds/(r.target?2.45:1.65)
    r.value=r.target?Math.min(1,r.value+delta):Math.max(0,r.value-delta)
    place47(r)
    change=Math.max(change,r.value===r.target?2:1)
  }
  return change
}
export function progress47(root,site){
  const r=scenes.get(root)?.find(q=>q.site===site)
  return r?smooth((r.value-.105)/.86):+restored47(site)
}
export function pick47(T,root,ray,offset,obstacle){
  let best=Infinity,chosen=null
  // Work in terrain-relative coordinates. A broad phase avoids raycasting
  // any triangles on ordinary mouse-look clicks elsewhere in the campus.
  for(const r of scenes.get(root)||[]){
    const [a,b,c,d]=r.site.bounds
    const h=offset((a+b)/2,(c+d)/2)
    const box=new T.Box3(new T.Vector3(a,h-2,c),new T.Vector3(b,h+r.height+2,d))
    if(!ray.ray.intersectsBox(box))continue
    const local=new T.Raycaster()
    local.ray.copy(ray.ray)
    local.ray.origin.y-=h
    for(const m of [r.works,r.shell]){
      if(!m||!m.parent.visible||!m.visible)continue
      const hit=local.intersectObject(m,true)[0]
      if(!hit||hit.distance>=best||hit.distance>450||hit.point.y<-.1)continue
      let visible=true
      const p=new T.Vector3()
      for(let t=1;t<hit.distance-1;t+=1.25){
        ray.ray.at(t,p)
        if(siteAt47(p.x,p.z)===r.site)break
        if(p.y<120&&obstacle(p.x,p.z)+offset(p.x,p.z)>p.y+1.2){visible=false;break}
      }
      if(visible){chosen=r.site;best=hit.distance}
    }
  }
  return chosen
}
