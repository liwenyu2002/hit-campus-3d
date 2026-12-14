// Bounds in district 0 coordinates, ordered west, east, north, south.
// Each footprint includes the old entrance apron, not the adjacent street.
export const renewalSites46 = [
  { labels: ['逸夫楼'], bounds: [-36,53,-165,-112] },
  // The former 东力楼 met the south wall of 动力楼 and the north wall of
  // 节能楼. Keep both existing walls, their roof lips and the skywalk intact.
  { labels: ['东力楼'], bounds: [-111.4,-89.6,-189.62,-153.56], courtyard:true }
]

export function renewal46(T, root) {
  if (root.userData.renewed46) return
  root.userData.renewed46 = true
  const labels = new Set(renewalSites46.flatMap(s => s.labels))
  function inside({position:{x,z}}) {
    for(const site of renewalSites46){
      const [a,b,c,d]=site.bounds
      if(x>=a && x<=b && z>=c && z<=d) return true
    }
    return false
  }
  // Remove old walls, stairs, plaques and sculptures as a unit, then strip
  // window, AC, car, tree and lamp instances BEFORE the shared batches are built.
  for (const g of [...root.children]) {
    if (labels.has(g.userData.label)) root.remove(g)
    else if (g.transforms26) {
      const a=g.transforms26
      let w=0
      for (const v of a) if (!inside(v)) a[w++]=v
      a.length=w
      if (!w) root.remove(g)
    }
  }
  let seed=11129
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Low footprint repeating grit, with overlapping patches and track marks.
  // No photo or network fetch is needed. Keep mipmaps for distant flyovers.
  function finish(positions,colors,uv,name,map) {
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
    root.add(obj)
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
  for (const {bounds:[a,b,c,d],courtyard} of renewalSites46) {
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
  finish(soil,tints,uv,'施工区 · 夯土与车辙',map)
  finish(panels,rgb,null,'施工区 · 绿色围挡及清运碎石',null)
}
