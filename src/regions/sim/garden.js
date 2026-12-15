import * as T from 'three'
import { isGreen } from './plan.js'

const TAU = Math.PI * 2
function seedling(seed) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
}

// All of the close-up planting shares one vertex-coloured mesh. Leaf sprays
// taper down at the tips. The flower heads get lighter towards the buds.
function understory(k) {
  const rand = seedling(3029), positions = [], colors = []
  const foliage = ['#486335','#628043','#6b9145','#84a347'].map(c => new T.Color(c))
  const petals = ['#b780c8','#a582c8','#d1acdf','#ede4e1'].map(c => new T.Color(c))
  function vertex(x,y,z,c,value) {
    positions.push(x,y,z)
    colors.push(c.r*value,c.g*value,c.b*value)
  }
  function bush(x,z,size,white) {
    const y = k.h(x,z)
    k.block(x,z,.83*size,.83*size,y-.05,y+size)
    const lilac = white ? petals[3] : petals[Math.floor(rand()*3)]
    const twig = '#72553c'
    for (let i=0; i<10; ++i) {
      const a=i*2.4, u=Math.cos(a), v=Math.sin(a)
      const reach = (i<7 ? .41 : .21)*size
      const top = (.68+rand()*.16+(i<7 ? 0 : .18))*size
      const tx=x+u*reach, tz=z+v*reach
      k.beam([x,y-.025,z],[tx,y+top,tz],.016*size,twig,5)
      // Opposite pairs of pointed leaves and little terminal panicles.
      for(let j=0; j<16; j++) {
        const f=.23+Math.floor(j/2)*.105, b=a+Math.floor(j/2)*1.57+(j%2)*Math.PI
        const dx=Math.cos(b), dz=Math.sin(b)
        const lx=x+u*f*reach, lz=z+v*f*reach, ly=y+top*f
        const width=(.077+rand()*.049)*size
        const length=(.18+rand()*.115)*size, tilt=(rand()-.39)*size*.19
        const c=foliage[Math.floor(rand()*2+1.5*f)]
        const base=()=>vertex(lx,ly,lz,c,.42+.23*f)
        const middle=sign=>vertex(lx+dx*length*.44+sign*width*dz,ly+.07*size+tilt*.53,
          lz+dz*length*.44-sign*width*dx,c,.7+.32*f)
        const tip=()=>vertex(lx+dx*length,ly+tilt,lz+dz*length,c,1.14)
        base(); middle(-1); tip(); base(); tip(); middle(1)
      }
      const tall = (.115+rand()*.073)*size
      for (let j=0;j<8;j++) {
        const f=j/8, b=j*2.4, radius=(.054-.031*f)*size
        const px=tx+u*tall*f*.52+Math.cos(b)*radius*.49, py=y+top+f*tall
        const pz=tz+v*tall*f*.52+Math.sin(b)*radius*.49
        for(let l=0;l<3;l++) {
          const t=b+TAU*l/3, s=t+TAU/3, shade=.86+f*.23
          vertex(px+Math.cos(t)*radius,py-radius*.56,pz+Math.sin(t)*radius,lilac,shade*.88)
          vertex(px+Math.cos(s)*radius,py-radius*.56,pz+Math.sin(s)*radius,lilac,shade*.77)
          vertex(px,py+radius*1.1,pz,lilac,shade*1.3)
        }
      }
    }
  }
  function tuft(x,z) {
    const y=k.h(x,z)-.028
    for (let n=0;n<11;n++) {
      const a=n*2.4, dx=Math.cos(a), dz=Math.sin(a), reach=.14+rand()*.16
      const height=.14+rand()*.27, c=foliage[n%4]
      vertex(x+.046*dz,y,z-.046*dx,c,.41)
      vertex(x-.046*dz,y,z+.046*dx,c,.58)
      vertex(x+reach*dx,y+height,z+reach*dz,c,1.28)
    }
  }
  function finish() {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name='松北 · 丁香花丛与沿阶草'
    m.receiveShadow=true
    k.mesh(m)
  }
  return {bush,tuft,finish}
}

function bench(k,x,z,yaw) {
  const y=k.h(x,z)+.05, u=Math.cos(yaw), v=Math.sin(yaw)
  const pt=(a,b,c)=>[x+a*u+c*v,y+b,z-a*v+c*u]
  const steel='#445155', slats=['#a16a41','#a9744b','#b58155']
  for(const a of [-.79,.79]){
    for (const c of [-.19,.19]) k.box(...pt(a,.14,c),.066,.5,.067,steel,yaw)
    k.box(...pt(a,.38,0),.078,.065,.51,steel,yaw)
    k.beam(pt(a,.37,-.23),pt(a,.87,-.33),.036,steel)
    k.beam(pt(a,.38,.16),pt(a,.62,.16),.024,steel)
    k.beam(pt(a,.62,.16),pt(a,.62,-.25),.025,steel)
  }
  for(let i=0; i<5; ++i) k.box(...pt(0,.438,(i-2)*.103),1.96,.046,.09,slats[i%3],yaw)
  for(let i=0; i<3; ++i) k.box(...pt(0,.59+i*.114,-.23-.023*i),1.96,.10,.043,slats[i],yaw)
  k.block(x,z,1.96,.63,y-.10,y+.88,yaw)
}

// A small turnout in the lawn. Granite edging follows the same terrain
// triangles as the paving, so there's no step where the paths meet.
function lilacWalk(k, plant) {
  const rand=seedling(2611)
  const path=[[-77.5,-79],[-59,-79]]
  for(let i=1;i<=12;i++){
    const a=TAU*(12-i)/48
    path.push([-59+16*Math.cos(a),-95+16*Math.sin(a)])
  }
  path.push([-43,-114.5])
  const spur=[path[6],[-46,-80.2],[-42,-77.7],[-37,-75.5],[-31,-74],[-22,-73]]
  for(const branch of [path,spur]) {
    k.road(branch,2.72,'#938b7f',.034)
    k.road(branch,2.4,'#c7bfad',.042)
  }
  for(const [x,z,yaw] of [[-62,-76.95,Math.PI],[-67,-76.95,Math.PI],[-45.05,-101,Math.PI/2]]){
    const u=Math.cos(yaw), v=Math.sin(yaw)
    const p=[x+.38*v,z+.38*u]
    k.road([[p[0]-1.56*u,p[1]+1.56*v],[p[0]+1.56*u,p[1]-1.56*v]],2.12,'#b8b2a4',.041)
    bench(k,x,z,yaw)
  }
  const plants=understory(k)
  for (const [x,z] of [[-69,-75.8],[-64.4,-76.2],[-60,-76.2],[-58.8,-76.4],
    [-57.8,-81.4],[-56.65,-81.65],[-55.5,-81.96],[-54.52,-82.46],
    [-50.6,-84.4],[-49.7,-85.15],[-48.94,-85.95],[-48.3,-86.85],
    [-44.4,-84],[-43.58,-85.08],[-43.13,-86.3],[-45.39,-97.8],[-45.46,-99],[-45.6,-103]]){
    plants.bush(x,z,.9+rand()*.32,rand()<.22)
    for(let i=0;i<8;i++){
      const a=i/8*TAU
      plants.tuft(x+.49*Math.cos(a),z+.49*Math.sin(a))
    }
  }
  plants.finish()
  const y=k.h(-57.4,-80.9)
  k.box(-57.4,y+.28,-80.9,.047,.6,.046,'#4e5850')
  k.box(-57.4,y+.56,-80.9,.58,.22,.035,'#324f43')
  k.sign('紫丁香',-57.4,y+.592,-80.872,.375,.104,0,'#f8f6dd')
  k.sign('Syringa oblata',-57.4,y+.505,-80.872,.4,.042,0,'#e1e4ce')
  k.block(-57.4,-80.9,.55,.09,y,y+.67)
  for(const [x,z] of [[-65,-74.1],[-60,-73.25],[-52,-75.7],[-42,-72.6],[-38,-88],[-46.8,-96],[-48,-102],[-62,-84],[-69,-86]]) {
    plant(x,z,6+rand()*1.7,'leaf',true)
  }
  k.stop('松北 · 丁香花径',[-59,k.h(-59,-79)+1.62,-79],[-50,2.4,-89],
    '从丁香花丛望向综合楼。行道幼树参考校方照片，花径和休憩角按哈尔滨五月景致设计。')
}

export function garden(k) {
  const rand=seedling(195607), cells=new Map()
  // Keep the main approach and photography positions clear. A grid avoids
  // comparing every pair of trees where the formal rows meet the groves.
  function plant(x,z,h,kind='leaf',alongPath=false) {
    if(x>-55 && x<65 && z<-254) return
    if(!alongPath && x>-77 && x<-19 && z>-115 && z<-70) return
    if(x>151 && x<165 && z>-137 && z<-126) return
    if(!isGreen(x,z,2)) return
    const ix=Math.floor(x/6), iz=Math.floor(z/6)
    for (let a=ix-1;a<=ix+1;a++) for(let b=iz-1;b<=iz+1;b++){
      const points=cells.get(a*256+b)
      if(points) for(const [u,v] of points) if((x-u)**2+(z-v)**2<16) return
    }
    const key=ix*256+iz
    if(!cells.has(key)) cells.set(key,[])
    cells.get(key).push([x,z])
    k.tree(x,z,h,kind)
  }
  lilacWalk(k,plant)
  function avenue(x,z,X,Z,step,height,kind='leaf') {
    const n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/step))
    for (let i=0;i<=n;i++) {
      const t=i/n
      plant(x+t*(X-x)+(rand()-.5)*.23,z+t*(Z-z)+(rand()-.5)*.23,height*(.83+rand()*.29),kind)
    }
  }
  // Young broadleaf rows close to the white façades. Leave the long lawn
  // south of the street open, with taller trees only on the outer margins.
  for(const z of [-132,-108]) avenue(-187,z,177,z,7.3,4.76)
  for(const x of [-70,-63,-56,-49,-36,-29,-22]) plant(x,-108,4.7+rand()*.63,'leaf',true)
  avenue(-106,-187,-106,-162,7.8,8.65)
  for(const x of [-91,-71]) avenue(x,-292,x,217,7.8,5.63)
  for(const x of [86,104]) avenue(x,-288,x,-91,7,5.14)
  avenue(-171,-292,-171,-128,7.5,4.86)
  avenue(-165,-292,86,-292,7.5,5.2)
  avenue(168,-103,168,50,7,4.91)
  avenue(55,67,182,67,7.6,5.26)
  for(const side of [-1,1]) {
    avenue(88+side*9,-53,73+side*9,-1,8,5.27)
    avenue(73+side*9,-1,47+side*9,55,8,5.27)
  }
  avenue(-187,-312,177,-312,6.6,6.8,'pine')
  avenue(-190,-306,-190,293,7.1,7.12)
  avenue(-179,296,219,296,7.3,6.41)
  avenue(183,-312,185,-158,7,6.63)
  avenue(188,-77,201,87,7,6.27)
  avenue(201,87,226,289,7,6.8)
  // Low shrub bands along the front of B leave the entry apron open.
  for(const [start,end] of [[-159,-140],[-123,-117]]) {
    for(let i=0;i<2;i++) for(let x=start;x<end;x+=.82){
      const z=-155.3+i*.69
      if(isGreen(x,z,.72)) k.tree(x+i*.38,z,1.25+rand()*.42,'pine')
    }
    k.block((start+end)/2,-154.96,end-start,1.11,k.h(start,-155)-.1,k.h(end,-155)+1.4)
  }
  const patches=[
    [-127,-226,31,9,10],[-108,-166,9,19,7],[-127,-286,39,7,15],
    [128,-274,36,13,16],[114,-160,11,15,8],
    [-152,-75,29,17,13],[-166,20,23,37,23],[-143,123,33,45,17],
    [-157,241,25,46,25],[-111,267,10,23,10],[-44,208,27,15,10],
    [48,254,36,26,12],[185,247,20,30,17],[203,189,12,31,14],
    [170,101,26,26,15],[100,91,36,14,9],[113,-55,14,35,12],
    [25,-15,22,18,8],[-37,71,20,27,11],[-8,167,27,16,7],
  ]
  for(const [cx,cz,w,d,n] of patches) {
    const pines=rand()<.42
    for(let i=0;i<n*2;i++) {
      const a=rand()*TAU, r=Math.sqrt(rand())
      const x=cx+Math.cos(a)*w*r, z=cz+Math.sin(a)*d*r
      const height=(5+rand()*3.77)*(1.23-.31*r)
      plant(x,z,height,(rand()<.84)===pines?'pine':'leaf')
    }
  }
}
