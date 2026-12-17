import {roomShader} from './finishes.js'
// Main entrance. The view from the left shows a single door at the side and
// three paired openings in the middle, with flush granite piers between them.
// seie.hit.edu.cn/2023/0630/c9262a319508/page.htm, fourth photo
// map.hit.edu.cn/upload/photos/20230605094912557072233.jpg (roof and plan)
// map.hit.edu.cn/upload/photos/202306050949101778818408.jpg (cornice)
// tv.hit.edu.cn/2026/1012/c32a2196/page.htm and /2026/1210/c32a2312/page.htm

// Foyer photographs 9 and 10 at sohu.com/a/904432485_121106822.
// The two flights and landing are a spatial approximation of those views.
// The navigation buffer includes clearance for the camera near plane.
const risers=14, run=.329, startZ=25.95, endZ=startZ-risers*run
const landing=1.02+risers*.16

// Return nav heights in the same 2 cm units as the source walk map.
export function mainFloor51(x,z) {
  const a=Math.abs(x)
  if (z < 15.8 || z > 39.6 || a > 10.35) return null
  if (z > 37.86) return z<38.65&&a>=.575&&a<1.26 ? 0 : 152
  if (z > 36.86) return a<.575 ? 152 : 0
  if (z < 17.15 || a>8.53) return 0
  if (z < endZ-.32) return 152+8*risers
  if (z < startZ+.55) {
    if (a<1.93 || a>5.04) return 0
    return 152+8*Math.min(risers,Math.max(0,Math.ceil((startZ-z)/run)))
  }
  if (Math.abs(a-5.86)<.73 && Math.abs(z-31.91)<.73) return 0
  return 152
}

function clearEntry(T, root, wall) {
  // Remove the seven old window modules (two ground, five upper) and the
  // blank bay at the base of the tower, before building the deep reveals.
  for (const obj of root.children) {
    if (!obj.isInstancedMesh || !obj.name.startsWith('窗框·三大楼')) continue
    const m = obj.instanceMatrix.array
    let keep = 0
    for (let n=0; n<obj.count; n++) {
      const k=n*16, x=Math.abs(m[k+12]), y=m[k+13], z=m[k+14]
      if (Math.abs(z-37.25)<.003 && x<6.2 &&
          (Math.abs(y-1.135)<.003 || Math.abs(y-5.557)<.003 ||
           (x<.01 && Math.abs(y-11.29)<.003))) continue
      if (n!==keep) m.copyWithin(keep*16,k,k+16)
      keep++
    }
    if (keep!==obj.count) {
      obj.count=keep
      obj.instanceMatrix.needsUpdate=true
      obj.computeBoundingSphere()
    }
  }
  const g=wall.geometry, p=g.attributes.position.array, a=g.index.array
  let end=0
  for (let j=0;j<a.length;j+=3) {
    const u=3*a[j],v=3*a[j+1],w=3*a[j+2]
    const lo=Math.min(p[u+1],p[v+1],p[w+1]), hi=Math.max(p[u+1],p[v+1],p[w+1])
    if (lo>1.019 && hi<7.842 && Math.min(p[u+2],p[v+2],p[w+2])>37.2 &&
        Math.max(p[u+2],p[v+2],p[w+2])<39.23 &&
        Math.max(Math.abs(p[u]),Math.abs(p[v]),Math.abs(p[w]))<10.27) continue
    // Nine placeholder lamps, distinct from the original lettering and cap.
    if (lo>11.10 && hi<11.22 && Math.min(p[u+2],p[v+2],p[w+2])>45.34 &&
        Math.max(Math.abs(p[u]),Math.abs(p[v]),Math.abs(p[w]))<8.35) continue
    a[end++]=a[j]; a[end++]=a[j+1]; a[end++]=a[j+2]
  }
  g.setIndex(new T.BufferAttribute(a.subarray(0,end),1))
  // The two side wings step back to the column line. Move the front edge
  // of each course, leaving the central recessed stone and gold script intact.
  for (let k=0;k<p.length;k+=3) {
    const x=Math.abs(p[k]), y=p[k+1], z=p[k+2]
    // Lift the base of the old wall to the transom. The new doorway
    // below is open through both faces and has unobstructed side returns.
    if (Math.abs(z-37.25)<.001 && y<.001 && x<10.402) p[k+1]=3.943
    if (y>7.834&&y<9.704&&z>45.12&&z<45.43&&(x<.002||x>14.75&&x<15.08)) p[k+2]-=1.365
    if (y>9.71&&y<9.84&&Math.abs(z-44.755)<.002&&x>10.1&&x<14.75) p[k+2]-=1.365
  }
  g.attributes.position.needsUpdate=true
}

export function main51(THREE,model,i) {
  if (i!==0) return
  const building=model.children.find(o=>o.userData.label==='主楼')
  const wall=building?.children.find(o=>o.material?.name==='建筑与景观')
  if (!wall?.geometry.index || building.userData.entry51) return
  building.userData.entry51=true
  clearEntry(THREE,model,wall)

  // All exterior work, including the optical glass, reuses the original
  // district's material. The lettering shares a small atlas.
  const xyz=[],rgb=[],idx=[],color=new THREE.Color()
  function face(points,c) {
    const k=xyz.length/3
    color.setHex(c)
    for (const p of points) {
      xyz.push(...p)
      rgb.push(Math.round(color.r*255),Math.round(color.g*255),Math.round(color.b*255),255)
    }
    for (let j=2;j<points.length;j++) idx.push(k,k+j-1,k+j)
  }
  function box(x,y,z,w,h,d,c,top=c) {
    const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2,t=y+h
    const p=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]], q=p.map(([u,,v])=>[u,t,v])
    for (let j=0;j<4;j++) {
      const k=(j+1)%4
      face([p[j],p[k],q[k],q[j]],c)
    }
    face(q,top);face(p.reverse(),c)
  }
  // True bevel between an outer rectangular stile and clipped glass corners.
  // The cut glass is a single surface with no coplanar overlay.
  function leaf(x,y,w,h,top) {
    const cut=top?.046:.074
    function loop(rx,ry,d,z) {
      return [[-rx,-ry+d],[-rx+d,-ry],[rx-d,-ry],[rx,-ry+d],
        [rx,ry-d],[rx-d,ry],[-rx+d,ry],[-rx,ry-d]].map(([u,v])=>[x+u,y+v,z])
    }
    const W=.5*w,H=.5*h,a=W-(top?.071:.164),b=H-(top?.073:.146)
    const profiles=[loop(W,H,.003,37.457),loop(a+.027,b+.027,cut+.016,37.457),
      loop(a+.016,b+.016,cut,37.473),loop(a,b,cut,37.448),loop(a,b,cut,37.378)]
    const shades=[0x803139,0xa4493c,0x63292a,0x401d21]
    for(let n=0;n<profiles.length-1;n++) {
      const u=profiles[n],v=profiles[n+1]
      for(let j=0;j<8;j++) {
        const k=(j+1)%8
        face([u[j],u[k],v[k],v[j]],shades[n])
      }
    }
    face(profiles[4],top?0x455a67:0x344c5b)
  }
  const stone=0xd1c9bd, ivory=0xe6dccb, red=0x712531, shadow=0x492022
  const brass=0xc49448
  const openings=[-5.38,-2.19,0,2.19,5.38]
  let left=-10.4
  for (const x of openings) {
    const edge=x-.953
    box((edge+left)/2,1.02,37.373,edge-left,6.818,.254,stone)
    left=x+.953
    for(const s of [-1,1]) {
      box(x+s*.938,1.026,37.414,.067,6.801,.127,shadow)
      box(x+s*1.007,1.021,37.509,.076,6.803,.035,ivory)
      const mid=x+s*.451
      leaf(mid,4.434,.902,.758,true)
      const first=xyz.length
      leaf(mid,2.656,.896,2.574,false)
      box(mid,1.047,37.421,.898,.257,.077,brass)
      box(mid,1.304,37.417,.898,.065,.08,red)
      box(x+s*.118,2.134,37.588,.049,.818,.052,0xb36a30)
      for(const y of [2.149,2.901]) box(x+s*.118,y,37.521,.056,.052,.129,brass)
      if (x===0) {
        box(mid,1.369,37.371,.898,2.574,.007,0x401e22)
        for(const d of [-.415,.415])box(mid+d,1.369,37.416,.065,2.574,.08,red)
        // Fixed open centre leaves. Rotate around the brass hinges,
        // including the kick plates and handles, not the overhead panel.
        for(let k=first;k<xyz.length;k+=3) {
          const dx=xyz[k]-s*.903,dz=xyz[k+2]-37.456
          xyz[k]=s*.903+dx*.122+s*dz*.993
          xyz[k+2]=37.456-s*dx*.993+dz*.122
        }
      }
      for(const y of [1.543,2.63,3.732]) box(x+s*.903,y,37.485,.035,.104,.054,brass)
    }
    if(x!==0)box(x,1.044,37.3,1.855,3.83,.05,shadow)
    box(x,1.02,37.514,1.887,.026,.326,0x817673)
    box(x,3.943,37.411,1.818,.112,.1,red)
    box(x,4.813,37.411,1.818,.072,.103,red)
    box(x,4.885,37.372,1.906,.299,.259,stone)
    // Tall fanlight. Only the two outer panes have a short middle rail.
    box(x,5.184,37.33,1.872,2.655,.044,0x3f5868)
    for (const s of [-1,1]) {
      box(x+s*.479,5.184,37.403,.046,2.655,.091,red)
      box(x+s*.692,6.494,37.41,.38,.046,.08,red)
    }
    for(const y of [5.184,5.817,7.348,7.774]) box(x,y,37.407,1.809,.058,.108,red)
  }
  box((10.4+left)/2,1.02,37.373,10.4-left,6.818,.254,stone)

  // Plate colours and layout only. The changing notices aren't reproduced.
  function plate(x,y,w,h,c) {
    box(x,y,37.537,w+.018,h+.018,.079,0x544943)
    box(x,y+.009,37.587,w,h,.026,c)
    for(const s of [-1,1])for(const t of [.044,h-.027])box(x+s*(w/2-.035),y+t,37.603,.015,.015,.009,0x756448)
  }
  plate(-8.373,3.716,.902,.693,0xd8b664)
  plate(-7.313,3.716,.984,.693,0xa96349)
  plate(-7.313,2.95,.984,.667,0x423e38)
  plate(7.29,3.735,.953,.574,0x2a426e)
  plate(8.444,3.677,1.135,.727,0xcb9f58)
  for(const s of [-1,1]){
    plate(s*3.784,3.81,.896,.536,ivory)
    box(s*3.784,4.162,37.603,.893,.188,.01,0x3f6594)
  }

  // Raised centre with a narrower return, stepped stone lips, folded zinc
  // flashing, and four physical downlights aligned with the existing night rig.
  box(0,7.841,44.652,18.48,.248,1.894,0xd9cdb9)
  box(0,8.244,45.698,18.606,.074,.079,0xc8b9a2,ivory)
  box(0,8.331,45.684,18.58,.039,.066,ivory)
  box(0,10.896,45.697,18.579,.074,.087,ivory)
  box(0,11.204,44.705,19.101,.057,2.019,0x84786c,0xafa99c)
  for(const s of [-1,1]) {
    for(const y of [8.244,8.331,10.896])
      box(s*9.287,y,44.76,.074,y===8.331?.039:.074,1.79,0xdacebb)
    box(s*14.78,9.703,39.78,.237,.121,8.446,0x9c9586)
    box(s*10.28,9.703,40.51,.173,.083,6.56,0x998a78)
  }
  for(const x of [-7.51,-2.5,2.5,7.51]){
    for(const s of [-1,1]){
      const u=x+s*.113
      box(u,11.261,45.428,.081,.068,.251,0x594438)
      box(u,11.329,45.46,.036,.409,.047,0x6a4930)
      box(u,11.705,45.786,.036,.034,.684,0x6f4a34)
    }
    box(x,11.641,46.121,.454,.079,.276,0x4a4541)
    box(x,11.629,46.111,.375,.012,.201,0xe7dfbe)
    for(let j=-3;j<=3;j++) box(x+j*.054,11.72,46.121,.016,.028,.235,0x605653)
  }

  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new THREE.Uint8BufferAttribute(rgb,4,true))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=new THREE.Mesh(g,wall.material)
  mesh.name='主楼 · 五组双扇门、格窗与门楣射灯'
  mesh.castShadow=mesh.receiveShadow=true
  model.add(mesh)
  // Keep the room in one separately shaded batch. The campus facade shader
  // would put outdoor frost and dressed-stone joints on the plaster indoors.
  xyz.length=rgb.length=idx.length=0
  foyer51(box,face)
  const count=xyz.length/3
  const uv=new Float32Array(2*(count+8))
  // Each half of the atlas has a 12px inset to keep its neighbouring sign
  // out of the mip chain. Other vertices have (0,0), the unprinted area.
  for(const [x,y,z,w,h,u] of [[0,2.09,25.974,2.64,4.18,0],[3.48,4.48,16.54,1.71,1.93,.5]]){
    const j=xyz.length/3
    face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],u?0xf6dfc4:0xf0e5db)
    uv.set([u+.012,.018,u+.488,.018,u+.488,.982,u+.012,.982],j*2)
  }
  const room=new THREE.BufferGeometry()
  room.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  room.setAttribute('color',new THREE.Uint8BufferAttribute(rgb,4,true))
  room.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  room.setIndex(idx)
  room.computeVertexNormals()
  room.computeBoundingSphere()
  const interior=new THREE.Mesh(room,foyerMaterial51(THREE))
  interior.name='主楼 · 校训厅与两侧楼梯'
  model.add(interior)
}

function foyer51(box,face) {
  const plaster=0xf1dfc5, light=0xfff4dd, wood=0x603b2c, trim=0x422925
  const rail=0x9e4330, bright=0xddaf6a, iron=0x89908b, stone=0xbdb9ad
  const cap=7.71, top=landing, base=1.02
  // Wooden wall panels run in front of the plaster. A raised frame,
  // short upper relief, baseboard and slim chair rail catch the light.
  function panel(x,y,z,width) {
    box(x,y,z,width,1.06,.096,wood)
    box(x,y,z+.057,width,.106,.037,trim)
    box(x,y+.989,z+.066,width,.069,.048,trim)
    box(x,y+1.058,z+.046,width,.032,.112,0x926246)
    const n=Math.max(2,Math.round(width/.55)),d=width/n
    for(let k=0;k<n;k++){
      const u=x-width/2+(k+.5)*d
      box(u,y+.173,z+.052,d-.071,.592,.026,0x744834)
      box(u,y+.212,z+.068,d-.123,.503,.016,wood)
      box(u,y+.832,z+.054,d-.123,.095,.027,0x86553d)
    }
  }
  function doors(x,y,z) {
    box(x,y,z,2.265,3.25,.128,trim)
    for(const s of [-1,1]) {
      const u=x+s*.518
      box(u,y+.061,z+.081,1.015,2.397,.053,wood)
      box(u,y+.192,z+.125,.789,.586,.041,trim)
      box(u,y+.834,z+.128,.794,1.502,.046,0x566069)
      box(u,y+2.591,z+.09,.937,.518,.073,0x6c7880)
      box(x+.109*s,y+.962,z+.187,.046,.524,.104,bright)
    }
    box(x,y+3.25,z,2.414,.073,.255,wood)
  }
  // The slab stops at the existing granite apron. A recessed border and
  // inset stone beneath the posts leave the full middle path clear.
  box(0,.902,31.625,18,.118,11.35,stone,0xdcd2c0)
  for (const s of [-1,1]){
    for(const [x,w] of [[5.862,.242],[5.607,.051],[6.103,.051]])
      box(s*x,base,31.599,w,.005,11.236,0x837068)
    for(const z of [27.02,36.14]){
      box(s*2.866,base,z,5.732,.006,.228,0x837068)
      box(s*2.774,base,z+(z>31?-.237:.237),5.548,.006,.047,0x837068)
    }
    const x=s*5.86
    for(const [h,w,d,c] of [[0,.45,.89,wood],[.45,.052,.93,trim],[.502,.129,.78,stone],
       [.631,5.319,.673,plaster],[5.95,.131,.784,light],[6.081,.085,.918,0xdebf93],
       [6.166,.336,1.134,light],[6.502,.188,1.341,plaster]])
      box(x,base+h,31.91,d,w,d,c)
    // Outer walls, panelled returns and the projecting gallery.
    box(s*9.13,base,26.86,.26,cap-base,20.83,plaster)
    for (const [z,y,d] of [[31.613,base,11.236],[18.89,landing,4.89]]) {
      box(s*8.94,y,z,.137,1.05,d,wood)
      box(s*8.90,y+1.05,z,.246,.076,d,trim)
      const n=Math.round(d/.581)
      for(let j=0;j<n;j++)box(s*8.84,y+.13,z-d/2+(j+.5)*d/n,.086,.784,d/n-.081,0x734739)
    }
    box(s*8.16,4.64,31.598,1.686,.586,11.226,light)
    box(s*7.318,5.226,31.594,.064,.12,11.21,trim)
    box(s*7.318,6.19,31.594,.088,.074,11.21,wood)
    for(let j=0;j<=26;j++)box(s*7.318,5.345,26.025+j*.428,.046,.845,.037,iron)
    box(s*7.24,base,23.647,3.52,cap-base,4.606,plaster)
    doors(s*7.21,base,25.982)
    box(s*7.247,landing,21.326,3.501,1.061,.085,wood)
    box(s*7.247,landing+1.061,21.318,3.523,.063,.125,trim)
    // Large fixed, dark glazed panels with inward facing frames.
    for(const z of [28.673,34.559]){
      box(s*8.927,2.192,z,.164,2.26,3.657,wood)
      for(let j=-1;j<=1;j++)box(s*8.82,2.328,z+j*1.171,.066,1.989,1.063,0x52636a)
      box(s*8.766,3.687,z,.075,.095,3.537,trim)
    }
  }
  // A central return and two short flights share the upper landing.
  box(0,base,23.651,2.994,cap-base,4.614,plaster)
  panel(0,base,25.948,3.016)
  for(const s of [-1,1]){
    box(s*1.418,2.086,25.982,.213,5.61,.104,wood)
    for(let k=-1;k<=1;k++)box(s*1.418+k*.061,2.086,26.042,.029,5.61,.029,0x87543a)
  }
  box(0,6.276,25.99,2.641,.066,.086,0xa76a49)
  box(0,2.984,18.896,18,.276,4.896,stone,0xd8cdb9)
  box(0,top,16.319,18.05,cap-top,.378,plaster)
  panel(0,top,16.514,18)
  for (const x of [-6.74,-2.274,1.209,6.74])doors(x,top,16.61)
  for(const s of [-1,1]){
    const x=s*3.485
    for(let j=0;j<risers;j++){
      const z=startZ-(j+.5)*run,y=base+j*.16
      box(x,y,z,3.982,.16,run,0x8c8981,0xdddbd2)
      box(x,y+.115,z+run/2+.011,3.967,.045,.022,stone,0xe9e7da)
      for(const a of [.032,.055])
        box(x,y+.16,z+run/2-a,3.795,.003,.008,0x6a6357)
    }
  }
  // Sweep a slim metal profile on each side. Diagonal members, small hoops
  // and the rounded timber cap follow the pitch of the actual tread mesh.
  const slope=.16/run
  for(const x of [-5.326,-1.642,1.642,5.326]){
    const point=(w,t,h)=>[x+w,base+.08+t*slope+h,startZ-t]
    function bar(a,b,h,k,r,c){
      const [u,v]=[a,b].map((t,i)=>[
        point(-r,t,(i?k:h)-r),point(r,t,(i?k:h)-r),
        point(r,t,(i?k:h)+r),point(-r,t,(i?k:h)+r)])
      for(let j=0;j<4;j++)face([u[j],u[(j+1)%4],v[(j+1)%4],v[j]],c)
      face(u,c);face(v.reverse(),c)
    }
    const length=run*risers
    for(const h of [.196,.805])bar(0,length,h,h,.018,iron)
    bar(0,length,.964,.964,.048,rail)
    bar(0,length,1.012,1.012,.037,0xb7553b)
    for(let j=0;j<=7;j++){
      const t=j*2*run
      box(x,base+t*slope-.018,startZ-t,.049,1.031,.049,iron)
      if(j===7)break
      const u=t+run
      for(const h of [.325,.672])bar(u-.172,u+.172,h,h,.012,iron)
      for(const dir of [-1,1]){
        const a=u+dir*.172
        box(x,base+a*slope+.399,startZ-a,.025,.374,.024,iron)
        const c=u+dir*.249
        for(let k=0;k<10;k++){
          const theta=k*Math.PI/5,phi=theta+Math.PI/5
          const arc=(theta,r)=>point(.002,c+r*Math.cos(theta),.5+r*Math.sin(theta))
          face([arc(theta,.068),arc(phi,.068),arc(phi,.048),arc(theta,.048)],iron)
        }
      }
    }
    box(x,1.066,startZ,.108,.176,.131,trim)
    box(x,1.987,startZ+.099,.113,.113,.239,rail)
  }
  // Inside the portico the wall conceals the retained tower shell. Leave
  // the open leaf and the view through the portal unobstructed to 3.94m.
  box(0,3.942,37.184,18.15,3.794,.103,plaster)
  for(const s of [-1,1]){
    for(const [a,b] of [[.957,1.233],[3.147,4.423],[6.337,9.013]]){
      const x=(a+b)*s/2
      box(x,base,37.185,b-a,2.922,.102,plaster)
      box(x,base,37.118,b-a,1.052,.048,wood)
      box(x,base+1.052,37.113,b-a,.061,.079,trim)
    }
  }
  for(const x of [-5.38,-2.19,0,2.19,5.38]){
    for(const s of [-1,1]){
      box(x+s*.94,base,37.187,.108,3.846,.158,wood)
      box(x+s*.454,4.059,37.091,.825,.683,.051,0x869598)
      if(x===0)continue
      box(x+s*.452,base,37.22,.899,2.931,.112,wood)
      box(x+s*.452,1.536,37.123,.652,2.21,.092,0x68787e)
      box(x+s*.133,2.14,37.035,.052,.812,.116,bright)
    }
    box(x,3.935,37.111,1.959,.128,.152,wood)
    box(x,4.754,37.111,1.959,.111,.152,wood)
    box(x,5.174,37.108,1.873,2.436,.124,wood)
    for(const t of [-1,0,1])
      box(x+t*.585,5.285,37.023,.516,2.226,.066,0xaebec1)
    box(x,6.824,36.979,1.803,.062,.068,trim)
  }
  // Coffered plaster, warm multi-arm pendants and smaller vestibule lamps.
  box(0,cap,26.852,18.011,.212,20.76,0xf5e7d4)
  for(const x of [-8.78,-5.86,5.86,8.78])box(x,7.359,26.85,.502,.351,20.71,plaster)
  for(const z of [16.737,21.281,25.808,31.91,36.892])box(0,7.481,z,17.93,.228,.368,light)
  for(const [x,z,y] of [[0,31.91,5.74],[-3.48,23.74,6.57],[3.48,23.74,6.57]]){
    box(x,y-.114,z,.164,.94,.164,0xb88b4d)
    box(x,y+.826,z,.053,6.88-y,.053,0xb88b4d)
    for(const tier of [0,1]){
      const r=tier?.438:.824, n=tier?6:12, h=y+tier*.44
      for(let k=0;k<n;k++){
        const angle=2*Math.PI*k/n,u=Math.cos(angle),v=Math.sin(angle)
        const bulbX=x+r*u,bulbZ=z+r*v
        const arc=(a,h)=>[x+r*Math.cos(a),h,z+r*Math.sin(a)]
        face([arc(angle,h),arc(angle+2*Math.PI/n,h),arc(angle+2*Math.PI/n,h+.061),arc(angle,h+.061)],bright)
        if(k%3===0)face([[x,h+.666,z],[x+.031,h+.666,z],[bulbX+.033,h,bulbZ],[bulbX,h,bulbZ]],bright)
        box(bulbX,h-.048,bulbZ,.113,.134,.113,bright)
        // Opal glass lampshades widen at the shoulder then close at the cap.
        const rim=(j,r,y)=>[bulbX+r*Math.cos(j*Math.PI/4),h+y,bulbZ+r*Math.sin(j*Math.PI/4)]
        for(let j=0;j<8;j++){
          for(const [r,a,R,b] of [[.049,.086,.084,.156],[.084,.156,.066,.277],[.066,.277,.003,.303]])
            face([rim(j,r,a),rim(j,R,b),rim(j+1,R,b),rim(j+1,r,a)],0xfffffb)
        }
      }
    }
  }
}

function foyerMaterial51(T) {
  // Redraw the two inscriptions from the photographs. All lettering and the
  // simplified line drawing are baked once. The lettering pack is local.
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=704
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,1024,704)
  ctx.textAlign='center';ctx.textBaseline='middle'
  const ink='#a32f22'
  ctx.fillStyle=ink;ctx.strokeStyle=ink
  const brush='CampusBrush,CampusSans,STKaiti, KaiTi, "Kaiti SC", "Songti SC", serif'
  ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;ctx.shadowBlur=3;ctx.shadowColor='#5c291653'
  ctx.font='101px '+brush
  for(const [text,x,y] of [['规格严格',324,78],['功夫到家',189,135]])
    for(let j=0;j<4;j++)ctx.fillText(text[j],x,y+117*j)
  ctx.shadowBlur=ctx.shadowOffsetX=ctx.shadowOffsetY=0
  function tower(x,y,scale){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
    ctx.lineWidth=1.85
    for(const [w,h,b] of [[360,28,0],[240,35,0],[64,58,0],[42,82,59],[23,94,82]]){
      ctx.strokeRect(-w/2,-h,w,h-b)
      for(let j=b+6;j<h-2;j+=7){
        ctx.beginPath();ctx.moveTo(-w/2,-j);ctx.lineTo(w/2,-j);ctx.stroke()
      }
    }
    ctx.beginPath();ctx.moveTo(0,-94);ctx.lineTo(0,-117);ctx.stroke()
    ctx.restore()
  }
  tower(256,643,1.09)
  // Compensate for the narrower panel on the landing.
  ctx.save()
  ctx.translate(0,-80);ctx.scale(1,1.30)
  ctx.lineWidth=5
  ctx.beginPath()
  for(let j=0;j<72;j++){
    const a=j*Math.PI/36, r=j%4<2?83:77
    ctx.lineTo(662+r*Math.cos(a),208+r*Math.sin(a))
  }
  ctx.closePath();ctx.stroke()
  for(const r of [72,59]){
    ctx.beginPath();ctx.arc(662,208,r,0,Math.PI*2);ctx.stroke()
  }
  tower(662,221,.374)
  ctx.font='bold 22px serif';ctx.fillText('HIT',662,247)
  ctx.font='bold 92px Georgia,serif';ctx.fillText('100',870,181)
  tower(870,275,.483)
  ctx.font='56px '+brush
  ctx.fillText('哈尔滨工业大学',768,375,435)
  ctx.font='bold 20px Arial,sans-serif'
  ctx.fillText('HARBIN INSTITUTE OF TECHNOLOGY',768,429,437)
  ctx.font='bold 35px Georgia,serif';ctx.fillText('1920–2020',768,485)
  for(const x of [563,879])ctx.fillRect(x,482,93,2)
  ctx.restore()
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
  mat.name='主楼门厅暖光'
  // Evaluate a small fixed set of indoor lights in room space. This keeps the
  // foyer lit during the winter night pass with no extra scene lights.
  mat.onBeforeCompile=shader=>{
    roomShader(shader)
    const vars='varying vec3 foyerPos, foyerN;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfoyerPos=position;foyerN=normal;')
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=foyerPos, n=normalize(foyerN);
      vec3 q=vec3(0.,5.96,31.91)-p;
      vec3 e=vec3(sign(p.x)*3.48,6.72,23.74)-p;
      vec3 b=diffuseColor.rgb;
      float E=.38+.19*max(0.,n.y)+.08*abs(n.z);
      E+=(.19+.76*max(0.,dot(n,normalize(q))))/(1.+.079*dot(q,q));
      E+=(.17+.65*max(0.,dot(n,normalize(e))))/(1.+.091*dot(e,e));
      float d=min(abs(abs(p.x)-5.86)+abs(p.z-31.91),9.-abs(p.x));
      float edge=min(d,min(abs(p.z-16.51),abs(p.z-37.1)));
      E*=.76+.24*smoothstep(.0,1.29,edge);
      vec2 u=abs(n.x)>.6?p.zy:abs(n.y)>.6?p.xz:p.xy;
      vec2 footprint=fwidth(u);
      float grain=fract(52.982*fract(dot(floor(u*218.),vec2(.06711,.005837))))-.5;
      float closeup=1.-smoothstep(.002,.018,max(footprint.x,footprint.y));
      if(n.y>.9 && p.y<3.27 && b.b>.21){
        vec2 tile=u/.838;
        vec2 seam=abs(fract(tile+.5)-.5);
        vec2 width=max(footprint/.838,vec2(.001));
        vec2 grout=(1.-smoothstep(vec2(.0),width+.002,seam))*min(vec2(1.),.004/width);
        E*=1.-.32*max(grout.x,grout.y);
        float w=min(length(p.xz-vec2(0.,31.91)),length(vec2(abs(p.x)-3.48,p.z-23.74)));
        E+=.116/(.52+.71*w*w);
        float post=length(max(abs(vec2(abs(p.x)-5.86,p.z-31.91))-.446,vec2(.0)));
        float skirting=abs(p.z-25.97);
        if(abs(p.x)>1.501 && abs(p.x)<5.48)skirting=1.;
        float nearWall=min(post,min(skirting,abs(p.z-16.5)));
        E*=.61+.39*smoothstep(.0,.67,nearWall);
      }
      if(b.b>b.r*1.15 && abs(n.y)<.12){
        float sheen=pow(max(0.,.5+.5*cos(1.46*u.x+.7*u.y)),6.);
        E*=.65+.47*sheen+.07*u.y;
      }
      if(b.r>b.b*1.8 && b.r<.38)
        E*=.985+closeup*.083*sin(u.x*138.+2.*sin(u.y*4.));
      if(p.z>25.94 && p.z<25.99 && abs(p.x)<1.326 && p.y>2.08){
        float vein=sin(p.x*8.+p.y*3.4+sin(p.y*7.+p.x*2.));
        E*=1.19-.044*pow(max(0.,vein),12.);
      }
      bool polished=n.y>.91 && p.y<3.27;
      bool wood=b.r>b.b*1.72 && b.r<.42;
      vec3 finishID=vec3(u*(wood?vec2(.34,.79):vec2(.285)),wood?0.:polished?2.:1.);
      vec3 grainColor=surfaceGrain(finishID);
      float gloss=texture(finishRelief,finishID).b;
      if(b.b<.92 && b.b<b.r*1.1)b*=mix(vec3(1.),grainColor,wood?.88:polished?.65:.46);
      if(polished){
        vec3 ray=foyerPos-cameraPosition;
        vec2 mirror=p.xz+ray.xz*4.82/max(.11,-ray.y);
        float bulb=length(mirror-vec2(0.,31.91));
        float pair=length(vec2(abs(mirror.x)-3.48,mirror.y-23.74));
        float gleam=1.-smoothstep(.14,.58+gloss,min(bulb,pair));
        b+=vec3(.28,.21,.119)*gleam;
      }
      float chip=polished?.121:.036;
      diffuseColor.rgb=b*(E+chip*closeup*grain)*vec3(1.035,.995,.946);
      if(b.b>.925)diffuseColor.rgb=vec3(1.31,1.116,.827)*(.96+.21*n.y);
    `)
  }
  return mat
}
