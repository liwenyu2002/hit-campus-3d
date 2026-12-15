// 电机楼二号楼。校图正门 202005311959561848661679 与铭牌
// 202005312002001170717070。门轴和石阶沿用原网格，内间尺度为估计。
const base=1.158, door=105.663, z0=-34, back=95.55

// The door meshes are shared with 机械楼. Take out just the centre transform
// in each partition. Keep its fanlight, little carved discs, stiles and glass.
// The original backing board and fixed centre post would block the opening.
function swing(T,root,part,n){
  const g=part.geometry.clone(),p=g.attributes.position,idx=g.index.array
  const hinge=.811, a=1.558, sn=Math.sin(a),cs=Math.cos(a)
  let count=0
  for(let k=0;k<idx.length;k+=3){
    const i=idx[k],j=idx[k+1],l=idx[k+2]
    const x=Math.max(Math.abs(p.getX(i)),Math.abs(p.getX(j)),Math.abs(p.getX(l)))
    if(Math.min(p.getY(i),p.getY(j),p.getY(l))<3.071 && (x<.033 || (x>.854&&x<.858)))continue
    idx[count++]=i
    idx[count++]=j
    idx[count++]=l
  }
  g.setIndex(new T.BufferAttribute(idx.slice(0,count),1))
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),z=p.getZ(k),s=Math.sign(x)
    if(Math.abs(x)>.811 || p.getY(k)>3.073)continue
    const u=x-s*hinge,v=z+.138
    p.setX(k,s*hinge+cs*u-s*sn*v)
    p.setZ(k,-.138+s*sn*u+cs*v)
  }
  const m=new T.Matrix4()
  part.getMatrixAt(n,m)
  g.deleteAttribute('paneClass27')
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const leaf=new T.Mesh(g,part.material)
  leaf.applyMatrix4(m)
  leaf.castShadow=leaf.receiveShadow=true
  leaf.name='电机楼 · 正门中扇'
  root.add(leaf)
  part.getMatrixAt(part.count-1,m)
  part.setMatrixAt(n,m)
  part.count--
  part.instanceMatrix.needsUpdate=true
  part.computeBoundingSphere()
}

// The tower wall runs across a recessed bay behind the three doors.
// Remove only its two infill triangles, below the string course.
function openBay(T,g){
  const p=g.attributes.position,a=g.index.array,keep=[]
  const bay=i=>Math.abs(p.getX(i)-102.47)<.002&&Math.abs(p.getZ(i)-z0)<5.142&&p.getY(i)<5.352
  for(let k=0;k<a.length;k+=3){
    if(bay(a[k])&&bay(a[k+1])&&bay(a[k+2]))continue
    keep.push(a[k],a[k+1],a[k+2])
  }
  if(keep.length!==a.length-6)return false
  g.setIndex(new T.BufferAttribute(new a.constructor(keep),1))
  return true
}

export function motor51(THREE,root,i,nav,winter){
  if(i!==0)return
  const tower=root.children.find(o=>o.userData.label==='电机楼')
  const plinth=tower?.children.find(o=>o.material?.name==='三大楼·基座')
  if(!plinth?.geometry.index||tower.userData.motor51)return
  const parts=[]
  for(const q of root.children){
    if(!q.isInstancedMesh||q.name!=='22·门槛')continue
    const a=q.instanceMatrix.array
    for(let n=0;n<q.count;n++){
      if(Math.abs(a[n*16+12]-door)<.002&&Math.abs(a[n*16+14]-z0)<.002)parts.push([q,n])
    }
  }
  if(parts.length!==2||!openBay(THREE,plinth.geometry))return
  tower.userData.motor51=true
  for(const [q,n] of parts)swing(THREE,root,q,n)

  // Floor and ceiling follow the actual return of the entrance projection.
  // One batch with baked shading. No external textures, light or frame loop.
  const xyz=[],uv=[],colors=[],indices=[],rgb=new THREE.Color()
  const cream=0xe6dcc9, plaster=0xf1e9d8, stone=0xb2a99b, brown=0x793d2e,
    trim=0x542e24, brass=0xd2ad6a,slate=0x67615e
  function face(points,c,shade=1){
    rgb.setHex(c)
    const j=xyz.length/3
    const horizontal=points.every(p=>p[1]===points[0][1])
    const across=points.every(p=>p[0]===points[0][0])
    for(const [x,y,z] of points){
      xyz.push(x,y+base,z0+z)
      uv.push(across?z:x,horizontal?z:y)
      const floor=horizontal&&y===0
      const edge=Math.min(x-back,4.18-Math.abs(z),floor?1:y,4.135-y)
      const occlusion=.77+.23*Math.min(1,Math.max(0,edge)*2.7)
      const light=floor?.81+.157*Math.exp(-.72*(Math.abs(z)-1.843)**2):1
      const f=c===0xfffbe7?1:shade*occlusion*light
      colors.push(rgb.r*f,rgb.g*f,rgb.b*f)
    }
    for(let k=2;k<points.length;k++)indices.push(j,j+k-1,j+k)
  }
  function box(x,y,z,w,h,d,c,top=c){
    const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2
    const p=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],q=p.map(([u,v,t])=>[u,v+h,t])
    for(let k=0;k<4;k++){
      const j=(k+1)%4
      face([p[k],p[j],q[j],q[k]],c,[.91,.86,.93,1][k])
    }
    face(q,top)
    face(p.reverse(),c,.79)
  }
  const length=105.36-back,mid=back+length/2
  // Inset terrazzo panels. The outdoor slab already covers x >= 103.703.
  const width=103.703-back
  box(back+width/2,-.121,0,width,.117,8.37,slate,0x89847c)
  for(let u=0;u<10;u++)for(let v=0;v<10;v++){
    const x=back+u*width/10,z=-4.18+v*.836
    const rim=u===0||u===9||v===0||v===9
    face([[x,0,z+.832],[x+width/10-.004,0,z+.832],[x+width/10-.004,0,z],[x,0,z]],
      rim?0xb3a99b:0xe1d8c9,.98+.035*Math.sin(u*23+v*41))
  }
  box(mid,4.135,0,length,.11,8.4,plaster)
  box(back-.078,0,0,.156,4.14,8.44,cream)
  for(const s of [-1,1]){
    box(mid,0,s*4.265,length,4.14,.17,plaster)
    box(mid,0,s*4.14,length,1.097,.09,stone)
    box(mid,0,s*4.084,length,.16,.033,slate)
    box(mid,1.097,s*4.105,length,.055,.158,0x877767)
    box(mid,1.152,s*4.104,length,.044,.187,cream)
    for(let k=0;k<12;k++)box(back+(k+.5)*length/12,.165,s*4.087,length/12-.008,.919,.023,0xc6bbab)
    for(const [y,d,h] of [[3.875,.145,.049],[3.924,.18,.094],[4.018,.263,.117]])
      box(mid,y,s*(4.18-d/2),length,h,d,cream)
    for(const x of [96.08,99.275,102.47]){
      box(x,0,s*4.059,.54,4.134,.347,cream)
      for(const [y,w,h,d,c] of [[0,.655,.181,.51,slate],[.181,.599,.934,.431,stone],
        [1.115,.623,.064,.485,cream],[3.627,.57,.089,.407,stone],[3.716,.657,.086,.482,cream],[3.802,.736,.14,.561,plaster]])
        box(x,y,s*4.08,w,h,d,c)
    }
    // Interior face of the stone front. The open centre is clear all the
    // way through, with only the original timber transom spanning the reveal.
    box(105.392,0,s*2.5245,.104,4.14,3.311,cream)
    box(105.393,0,s*.838,.108,3.075,.068,trim)
    box(105.284,0,s*.917,.084,3.107,.143,brown)
    box(105.235,.017,s*.921,.03,3.011,.057,trim)
    box(back+.042,0,s*2.647,.097,1.097,3.063,stone)
    box(back+.059,0,s*2.647,.146,.16,3.063,slate)
    box(back+.063,1.097,s*2.647,.163,.081,3.063,cream)
  }
  box(105.392,3.073,0,.107,1.065,1.74,cream)
  box(105.298,3.07,0,.147,.241,1.979,brown)
  box(105.268,3.311,0,.244,.061,2.04,trim)
  box(105.491,.001,0,.316,.017,1.765,0x887766)
  // The two side pairs remain shut. Recessed frames and paired pull bars
  // face into the room. Use the same panel proportions at the inner limit.
  function pair(x,z,s,w){
    const piece=(d,y,u,a,h,b,c)=>box(x+d*s,y,z+u*w,a,h,b*w,c)
    piece(.021,.006,0,.107,3.272,1.89,trim)
    piece(.076,3.22,0,.178,.087,1.986,brown)
    piece(.072,3.307,0,.207,.045,2.06,trim)
    for(const q of [-1,1]){
      const t=q*.413
      piece(.101,.024,t,.061,3.046,.791,brown)
      piece(.133,.07,t,.027,.218,.769,0xb49562)
      piece(.141,.344,t,.044,.612,.663,trim)
      piece(.162,.398,t,.022,.505,.551,0x844432)
      piece(.14,1.033,t,.043,1.776,.666,trim)
      for(let k=-1;k<=1;k++)piece(.167,1.106,t+k*.19,.021,1.623,.162,0x53616a)
      for(const y of [.957,1.558])piece(.22,y,.109*q,.148,.043,.047,brass)
      piece(.297,.914,.109*q,.044,.721,.04,brass)
    }
  }
  for(const s of [-1,1])pair(105.338,s*2.397,-1,1)
  pair(back+.013,0,1,1.216)
  // Beam lines at the measured rear of the entrance and adjacent bays.
  for(const x of [96.08,99.275,102.47]){
    box(x,3.904,0,.51,.23,8.021,cream)
    box(x,3.881,0,.438,.024,7.74,plaster)
  }
  for(const x of [97.676,100.87,103.875])for(const s of [-1,1]){
    box(x,4.038,s*1.843,1.298,.097,.42,0x827b6f)
    box(x,4.011,s*1.843,1.241,.028,.364,0xfffbe7)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeBoundingSphere()
  // Mipmapped mineral grain stays fine at door height and fades in flight.
  const pixels=new Uint8Array(64*64*4)
  let seed=105663
  for(let k=0;k<pixels.length;k+=4){
    seed=Math.imul(seed,1664525)+1013904223|0
    const n=seed>>>24
    pixels[k]=pixels[k+1]=pixels[k+2]=n<7?206+n*3:240+(n>>4)
    pixels[k+3]=255
  }
  const grain=new THREE.DataTexture(pixels,64,64)
  grain.generateMipmaps=true
  grain.magFilter=THREE.LinearFilter
  grain.minFilter=THREE.LinearMipmapLinearFilter
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping
  grain.needsUpdate=true
  const hall=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,map:grain}))
  hall.name='电机楼 · 一层门厅'
  root.add(hall)

  // 159 in the walk mask is 1.16 m. The original stair sampler supplies
  // the 1.158 m landing from x=103.58 out. Keep the flight mask intact.
  const old=nav.level
  nav.level=function(x,z){
    if(x>95.4&&x<106.48&&Math.abs(z-z0)<4.52){
      const a=Math.abs(z-z0)
      if(x>106.31)return 159
      if(x>104.382)return a<.473?159:0
      return x>96.3&&a<3.474?159:0
    }
    return old.call(this,x,z)
  }
}
