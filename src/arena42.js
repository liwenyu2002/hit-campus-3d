// 一校区风雨操场. Plan registered to the two curved landings at opposite corners.
// https://cco.hit.edu.cn/info/1056/1507.htm (plan, entrance and courts)
// https://tv.hit.edu.cn/2026/1103/c32a2239/page.htm (12–14 s, roof profiles)
// Heights, unphotographed returns and salients of the Zhengxin wing are approximate.
const vents=[506,520,534],sheds=[[495,507],[515,533],[544,549],[557,562]]
const baskets=[502.25,518.75,535.25,551.75]
export function arenaHeight42(x,z){
 if(x>460.8&&x<482&&Math.abs(z+250.8)<2.98)return 9.695
 if(x<420||x>569||z< -449||z> -348)return 0
 if(x>465.6&&x<491.4&&z< -417.3&&z> -443.4)return 8.93
 if(Math.abs(z+398.1)<1.8&&vents.some(a=>Math.abs(x-a)<6.35))return 1.51
 if(x>=494&&(Math.abs(z+440.25)<2.28||Math.abs(z+354.67)<2.12)&&sheds.some(([a,b])=>x>a-.18&&x<b+.18))return 3.79
 if(x>=429&&x<=446&&Math.abs(z+440.15)<2.43)return 3.88
 return 0
}
export function arenaLevel42(x,z){
 if(Math.abs(x-474.16)<.78&&Math.abs(z+250.8)<.8)return 0
 if(Math.abs(x-478.802)<.89&&Math.abs(z+231.875)<.89)return 101
 if(x<420.9||x>568||z< -449||z> -348)return null
 if(arenaHeight42(x,z))return 0
 // Keep both escalator comb plates and the original warm-corridor navigation.
 if((x>561&&z> -431&&z< -402)||(x>442&&x<472&&z> -351.2))return null
 if(x>473&&x<484&&z< -443.4&&z> -446.2)return 106+Math.round(Math.min(1,(z+446.2)/1.55)*20)
 return 106
}

function floors(T,root,winter){
 // Atlas the markings per sport rather than stretching a single low-resolution
 // campus image over a 147 m parcel. Painted stripes are filtered with the rubber.
 const c=document.createElement('canvas');c.width=2048;c.height=1024
 const ctx=c.getContext('2d'),paint='#ce4243'
 const pos=[],uv=[],idx=[]
 const slab=(a,b,l,r,u,v,w,h,y=.126)=>{
  const i=pos.length/3
  pos.push(a,y,l,a,y,r,b,y,r,b,y,l)
  uv.push(u,1-v,u,1-v-h,u+w,1-v-h,u+w,1-v)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const rect=(x,y,w,h,c)=>{if(c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}ctx.strokeRect(x,y,w,h)}
 const line=(x,y,u,v)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 const arc=(x,y,r,a=0,b=2*Math.PI)=>{ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()}
 ctx.fillStyle=paint;ctx.fillRect(0,0,2048,1024);ctx.strokeStyle='#f4f4e9'
 ctx.setTransform(512/16.5,0,0,1024/33,256,512);ctx.lineWidth=.079
 rect(-7.48,-14,14.96,28,'#1d9a82');line(-7.48,0,7.48,0);arc(0,0,1.8)
 for(let k=0;k<2;k++){
  rect(-2.46,-14,4.92,5.8,paint)
  arc(0,-8.2,1.8);arc(0,-12.4,1.24,0,Math.PI)
  arc(0,-12.4,6.73,0,Math.PI)
  for(const x of [-6.73,6.73])line(x,-14,x,-12.4)
  ctx.rotate(Math.PI)
 }
 for(const z of [-421.5,-373.5])for(const x of baskets)
  slab(x-8.25,x+8.25,z-16.5,z+16.5,.001,.001,.248,.998)
 for(let i=0;i<2;i++){
  const tennis=!i,n=tennis?5:3,w=tennis?35:26,h=tennis?16:13
  ctx.setTransform(0,1024/w,-512/h,0,768+i*512,512)
  ctx.lineWidth=.069
  if(tennis){
   rect(-11.885,-5.485,23.77,10.97,'#1e5fa5')
   rect(-11.885,-4.115,23.77,8.23);rect(-6.4,-4.115,12.8,8.23)
   line(-6.4,0,6.4,0);line(0,-5.485,0,5.485)
  }else{
   rect(-9,-4.5,18,9,'#2068b1')
   for(const x of [-3,0,3])line(x,-4.5,x,4.5)
  }
  for(let j=0;j<n;j++){
   const x=tennis?429:465,z=tennis?-437+16*j:-394+13*j
   slab(x,x+w,z,z+h,.251+.25*i,.001,.248,.998)
  }
 }
 ctx.setTransform(1,0,0,1,0,0)
 ctx.fillStyle='#afaeab';ctx.fillRect(1536,0,512,1024)
 for(let j=0;j<32;j++)for(let k=0;k<8;k++){
  let t=171+((j*31+k*7+j*k*11)%17)
  ctx.fillStyle='rgb('+t+','+(t-1)+','+(t-3)+')'
  ctx.fillRect(1536+k*64,j*32,63,31)
 }
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)slab(421+i*36.75,457.75+i*36.75,-449+j*20.2,-428.8+j*20.2,.752,.003,.247,.994,.096)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshStandardMaterial({map,roughness:.84})
 mat.onBeforeCompile=s=>{
  s.uniforms.snow42=winter
  s.vertexShader='varying vec2 court42;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourt42=position.xz;')
  s.fragmentShader='varying vec2 court42; uniform float snow42;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 st42=court42;
  vec2 dd42=max(abs(dFdx(st42)),abs(dFdy(st42)));
  float fine42=1.-smoothstep(.017,.14,max(dd42.x,dd42.y));
  vec3 seed42=fract(floor(st42.xyx*66.)*.1031);
  seed42+=dot(seed42,seed42.yzx+33.33);
  float grain42=(fract((seed42.x+seed42.y)*seed42.z)-.5)*fine42;
  float cloud42=.36*sin(st42.x*.63+sin(st42.y*.68))+.3*cos(1.33*st42.y+.77*st42.x);
  float plaza42=step(.75,vMapUv.x);
  vec2 seam42=abs(fract(st42/vec2(.83,.465))-.5)*vec2(.83,.465);
  float grout42=plaza42*(1.-smoothstep(.001,.008,min(seam42.x,seam42.y)))*fine42;
  diffuseColor.rgb*=.99+.053*cloud42+.29*grain42-.33*grout42;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.742,.785,.85)*(.95+.081*cloud42+.13*grain42),smoothstep(.04,.985,snow42)*.956);
  `)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.name='风雨操场 · 分区面层';m.receiveShadow=true;root.add(m)
}

export function arena42(T,root,i,winter={value:0}){
 if(i||root.getObjectByName('风雨操场 · 场馆'))return
 const area=root.children.find(o=>o.userData?.label==='风雨操场')
 const old=area?.isMesh?area:area?.children.find(o=>o.isMesh)
 if(!old)return
 const main=new T.Group();main.name='风雨操场 · 场馆';root.add(main)
 // Preserve selectable bounds and avoid an empty box in terrain samplers.
 old.geometry.setDrawRange(0,0)
 floors(T,main,winter)
 const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),rgb=new T.Color()
 const p=[],n=[],v=[],ix=[]
 function q(a,b,c,d,color,f=1){
  X.fromArray(a);Y.fromArray(b).sub(X);Z.fromArray(c).sub(X);Y.cross(Z).normalize()
  rgb.setHex(color).multiplyScalar(f)
  const o=p.length/3
  for(let u of [a,b,c,d]){p.push(...u);v.push(rgb.r,rgb.g,rgb.b);n.push(Y.x,Y.y,Y.z)}
  ix.push(o,o+1,o+2,o,o+2,o+3)
 }
 function box(x,z,w,l,y,h,color,dx=0,dz=0){
  const a=x-w/2,b=x+w/2,c=z-l/2,d=z+l/2
  const A=[a,y,c],B=[b,y,c],C=[b,y,d],D=[a,y,d]
  const E=[a+dx,y+h,c+dz],F=[b+dx,y+h,c+dz],G=[b+dx,y+h,d+dz],H=[a+dx,y+h,d+dz]
  q(A,E,F,B,color);q(B,F,G,C,color,.9);q(C,G,H,D,color,.96);q(D,H,E,A,color,.94)
  q(E,H,G,F,color,1.04);if(y>.14)q(A,B,C,D,color,.69)
 }
 function finish(label,host=main,mat=old.material){
  const g=new T.BufferGeometry()
  for(let [k,data] of [['position',p],['normal',n],['color',v]]){g.setAttribute(k,new T.Float32BufferAttribute(data,3));data.length=0}
  g.setIndex(ix.slice());ix.length=0;g.computeBoundingSphere()
  const o=new T.Mesh(g,mat);o.name=label;o.receiveShadow=o.castShadow=true;host.add(o)
 }
 const red=0xa8503a,brown=0x823b2e,steel=0x43535a,paint=0x365443,stone=0xc6c3b8,glass=0x39616b,white=0xe6e5df
 // Three ridged skylights and structural glazing beads in the central yard.
 for(const x of vents){
  box(x,-398.1,12.25,3.13,.08,.61,brown)
  for(const s of [-1,1]){
   const z=-398.1+s*1.51
   box(x,z,12.27,.085,.641,.13,steel)
   for(let k=0;k<9;k++){
    const a=x-6.1+1.357*k,b=a+1.357
    const pane=(lo,hi,d,c)=>{
     const row=[[lo,.72+d,z],[hi,.72+d,z],[hi,1.47+d,-398.1],[lo,1.47+d,-398.1]]
     q(...(s>0?row:row.reverse()),c)
    }
    pane(a,b,0,k%3?0x487371:glass);pane(a,a+.062,.036,steel)
   }
   for(const t of [-1,1])box(x+t*6.08,z,.113,.055,.7,.74,red,0,-s*1.475)
  }
  box(x,-398.1,12.27,.12,1.46,.078,steel)
 }
 // Recessed glass bays, roof fascias, open pergolas on the edges of the two banks.
 function shed(a,b,z,s,h=3.63){
  const x=(a+b)*.5,w=b-a
  box(x,z,w,3.66,.07,h,red)
  box(x,z,w-.33,3.32,h+.077,.04,0xaca8a0)
  box(x,z,w+.16,3.89,h-.28,.38,brown)
  for(const t of [-1,1]){
   box(x,z+1.845*t,w-.83,.072,.36,h-1.04,glass)
   box(x,z+1.917*t,w-.77,.073,h-1.49,.078,steel)
   const count=Math.round(w/1.21)
   for(let k=0;k<=count;k++)box(a+.415+(w-.83)*k/count,z+1.91*t,.058,.064,.32,h-.95,steel)
  }
  box(x,z+2.014*s,w,.41,.11,.16,0xb9b6ac)
 }
 for(const s of [-1,1]){
  const z=s<0?-440.25:-354.67
  for(const [a,b] of sheds)shed(a,b,z,-s)
  for(let k=0;k<sheds.length-1;k++){
   let a=sheds[k][1],b=sheds[k+1][0]
   for(const t of [-1,1])box((a+b)/2,z+t*1.61,b-a,.131,2.91,.164,brown)
   for(let u=a+.45;u<b;u+=1.06)box(u,z,.084,3.61,2.91,.099,red)
  }
 }
 shed(429,446,-440.15,1)
 // Terracotta lobby, inset curtain wall and slanted fins on the street elevation.
 box(478.5,-430.35,25,24.66,.065,7.92,red)
 box(478.5,-430.35,25.59,25.64,6.14,1.95,red)
 box(478.5,-430.35,24.92,25.01,8.094,.045,0xcbc7bb)
 for(let s of [-1,1]){
  box(478.5,-430.35+s*12.66,25.64,.19,8.08,.29,brown)
  box(478.5+12.67*s,-430.35,.19,25.39,8.08,.29,brown)
  for(let k=0;k<19;k++)box(466.43+k*1.34,-430.35+s*12.834,.025,.023,6.16,1.91,brown)
 }
 for(let j=0;j<3;j++)box(478.5,-444.51+j*.47,10.92,1.78-j*.22,.093+.136*j,.136,stone)
 for(const side of [-1,1]){
  const z=-430.35+side*12.401
  box(478.5,z,22.17,.102,.486,5.63,0x38595a)
  for(let j=0;j<=18;j++)box(467.4+j*1.2333,z+.09*side,.081,.105,.466,5.71,steel)
  for(const h of [1.16,3.38,5.82])box(478.5,z+.13*side,22.3,.091,h,.093,steel)
  for(const x of [474.8,478.5,482.2]){
   box(x,z+.176*side,3.37,.071,.52,2.781,0x293e42)
   for(const u of [-1.61,0,1.61])box(x+u,z+.22*side,.093,.08,.494,2.792,0x172228)
   for(const u of [-.17,.17])box(x+u,z+.28*side,.034,.125,1.37,.914,0xbfbdba)
  }
  for(let j=0;j<11;j++)box(478.5,z+.178*side,17.62,.117,3.64+j*.211,.098,0xa19884)
  for(let j=0;j<9;j++)box(478.5,z+.438*side,15.43,.064,6.62+j*.116,.061,0x8a8479)
  for(const t of [-1,1])box(478.5+t*10.17,z+.284*side,1.39,.675,.126,6.02,red,-t*2.62)
 }
 for(let j=0;j<25;j++)box(491.018,-442+j*.994,.237,.121,.32,5.82,brown)
 box(491.188,-430.45,.188,17.72,1.29,5.77,0x242a30)
 box(491.291,-430.45,.045,17.36,1.51,5.32,0x33404c)
 box(478.6,-426.4,8.34,8.02,8.12,.67,glass)
 for(let k=0;k<=6;k++)box(474.48+k*1.372,-426.4,.061,8.04,8.77,.078,steel)
 for(let k=0;k<=5;k++)box(478.6,-430.38+k*1.59,8.312,.08,8.78,.08,steel)
 finish('风雨操场 · 北入口与采光带')
 // Each court has its own run-off strip, independent fence and access gaps.
 const nets=[],tex=[],index=[]
 function net(x,z,X,Z,h,y=.17){
  const l=Math.hypot(X-x,Z-z),i=nets.length/3
  nets.push(x,y,z,X,y,Z,X,y+h,Z,x,y+h,z)
  tex.push(0,0,l,0,l,h,0,h);index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function fence(x,z,u,w,h=2.115){
  const length=Math.hypot(x-u,z-w),count=Math.ceil(length/3.03)
  for(let j=0;j<=count;j++)box(x+(u-x)*j/count,z+(w-z)*j/count,.059,.059,.115,h+.072,paint)
  for(const y of [.133,h+.144])box((x+u)/2,(z+w)/2,Math.abs(u-x)+.037,Math.abs(z-w)+.037,y,.044,paint)
  net(x,z,u,w,h)
 }
 for(const [a,b,l,r] of [[429,464,-437,-357],[465,491,-394,-355],[494,560,-390,-357],[494,560,-438,-405]]){
  for(const x of [a,b])fence(x,l,x,r)
  for(const z of [l,r]){
   const mid=(a+b)/2
   fence(a,z,mid-1.387,z);fence(mid+1.387,z,b,z)
  }
 }
 for(const s of [-1,1]){
  const z=s<0?-404.32:-390.67
  for(const x of [501,514,539,553]){
   for(const d of [-1,1])box(x+d*.741,z,.09,.413,.112,.393,steel)
   for(let k=0;k<4;k++)box(x,z-.19+k*.119,1.92,.109,.501,.055,0x924d36)
   for(let k=0;k<3;k++)box(x,z+s*.192,1.92,.051,.609+k*.102,.089,0x8d4632)
  }
 }
 // Transparent chain-link panels. A single small repeat texture filters down at distance.
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const ctx=tile.getContext('2d')
 ctx.lineWidth=1.26;ctx.strokeStyle='#274042'
 for(let i=-256;i<512;i+=16){
  ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+256,256);ctx.moveTo(i,0);ctx.lineTo(i-256,256);ctx.stroke()
 }
 const map=new T.CanvasTexture(tile);map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const wire=new T.MeshLambertMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.82,forceSinglePass:true})
 function netPole(x,z,w,h){
  net(x,z-w/2,x,z+w/2,h-.12,.181)
  for(const t of [-1,1])box(x,z+t*w/2,.085,.085,.1,h+.16,steel)
  box(x,z,.041,w,h+.059,.049,white)
 }
 for(let j=0;j<5;j++)netPole(446.5,-429+16*j,12.75,.991)
 for(let j=0;j<3;j++)netPole(478,-387.5+13*j,10,2.34)
 for(let x of baskets)for(let z of [-373.5,-421.5])for(let t of [-1,1]){
  const a=z+t*15.68,b=z+t*12.84,moss=0x60904a
  box(x,a,.452,.54,.12,.18,steel);box(x,a,.228,.297,.268,3.889,moss)
  box(x,a,.172,.231,2.6,1.351,moss,0,b-a)
  box(x,(a+b)/2,.158,Math.abs(a-b),3.834,.166,moss)
  for(let k of [-1,1])box(x+.365*k,(a+b)/2,.044,Math.abs(a-b),4.001,.056,moss)
  for(let [w,h,H] of [[1.8,1.07,3.04],[.612,.452,3.213]]){
   for(let k of [-1,1])box(x+k*w/2,b,.048,.048,H,h,white)
   for(let y of [H,H+h])box(x,b,w+.055,.051,y,.053,white)
  }
  const ring=b-t*.313
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,b=a+Math.PI/6
   const edge=(r,y,t)=>[x+r*Math.cos(t),y,ring+r*Math.sin(t)]
   q(edge(.239,3.193,a),edge(.239,3.193,b),edge(.239,3.146,b),edge(.239,3.146,a),0xbe4631)
   q(edge(.239,3.193,a),edge(.201,3.193,a),edge(.201,3.193,b),edge(.239,3.193,b),0xcf5942)
   if(j%2===0)q(edge(.228,3.15,a),edge(.228,3.15,a+.052),edge(.162,2.804,a+.33),edge(.162,2.804,a+.274),white)
  }
 }
 for(let x of [425.9,563.1])for(let z of [-444.3,-353.9]){
  box(x,z,.467,.467,.112,.321,stone);box(x,z,.176,.176,.321,15.15,0xa3a6a8)
  for(let j of [-1,1]){
   box(x,z,2.961,.118,14.663+j*.327,.091,steel)
   for(let k=-2;k<=2;k++){
    box(x+k*.612,z,.538,.22,14.732+j*.327,.426,steel)
    box(x+k*.612,z+(z< -400?.128:-.128),.467,.038,14.771+j*.327,.335,white)
   }
  }
 }
 finish('风雨操场 · 球架与照明')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(nets,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(index);g.computeVertexNormals()
 const mesh=new T.Mesh(g,wire);mesh.name='风雨操场 · 分区围网';main.add(mesh)

 // The lower heads in the aerial are narrow and rounded. Extend each glass
 // return around the stairs without blocking the two original moving belts.
 function bay(x,z,east,l,w,top){
  const r=w/2
  const pt=(u,v,y)=>east?[x+u,y,z+v]:[x+v,y,z+u]
  const bar=(u,v,width,depth,y,h,c)=>box(...(east?[x+u,z+v,width,depth]:[x+v,z+u,depth,width]),y,h,c)
  for(const t of [-1,1]){
   const v=t*(r+.073)
   for(let j=0;j<10;j++){
    const u=j*l/10,Y=top*(1.-j/10)
    bar(u,v,.109,.086,Y+.036,3.79,steel)
    bar(u,v,.153,.142,Y+3.681,.312,stone)
   }
   for(let [a,b,c] of [[3.593,3.936,0xc3c8c9],[3.496,3.596,steel],[.139,.238,steel]]){
    const wall=[pt(0,v,top+a),pt(l,v,a),pt(l,v,b),pt(0,v,top+b)]
    q(...wall,c);q(...wall.reverse(),c)
   }
   for(const v of [t*(r-.038),t*(r+.169)]){
    const cover=[pt(0,v,top+3.943),pt(l,v,3.943),pt(l,v+.086,3.943),pt(0,v+.086,top+3.943)]
    q(...cover,0xc4c7c3);q(...cover.reverse(),0xb9babe)
   }
   bar(l+1.126,v,2.274,.163,.092,3.835,steel)
  }
  q(...(east?[[x,top+3.797,z-r],[x,top+3.797,z+r],[x+l,3.797,z+r],[x+l,3.797,z-r]]:[[x-r,top+3.797,z],[x-r,3.797,z+l],[x+r,3.797,z+l],[x+r,top+3.797,z]]),0xcdd0cd)
  bar(l+1.084,0,2.196,w+.24,3.682,.137,0xcdd4d9)
  for(let j=0;j<16;j++){
   const arc=(a,r,h)=>pt(l+2.168+r*Math.sin(a*Math.PI/16),r*Math.cos(a*Math.PI/16),h)
   const A=arc(j,r+.17,3.824),B=arc(j+1,r+.17,3.824),O=arc(0,0,3.824)
   q(...(east?[O,A,B,O]:[O,B,A,O]),0xc7cfd3)
   const side=[arc(j,r+.17,3.437),arc(j+1,r+.17,3.437),B,A]
   q(...(east?side:side.reverse()),0xa9b3b7)
   if(j%4===0&&j!==8)bar(l+2.168+r*Math.sin(j*Math.PI/16),r*Math.cos(j*Math.PI/16),.103,.141,.092,3.377,steel)
  }
 }
 bay(452.675,-348.131,true,15.118,4.392,5.766)
 bay(565.986,-421.851,false,15.421,4.45,6.368)
 finish('风雨操场暖廊 · X7 与 N5 弧端')
 // A10 is only a few metres from the X2 tee, opposite the Zhengxin doors.
 // The A08 branch leaves directly to the east. See the university panorama
 // https://map.hit.edu.cn/qj/yxnl_x2/hgd49/index.html
 const span=root.children.find(o=>o.userData?.label==='正心楼暖廊')
 const panes=span?.children.find(o=>o.material?.name==='暖廊透光玻璃')
 if(!panes)return
 const y=5.954,z=-250.8,bx=481.97,width=5.568
 // Keep the two ends, the school signs and all the other bridges. Reuse the
 // original side, brace and ceiling modules instead of adding new draws.
 for(const o of span.children){
  if(o.material?.name==='牌正心·横牌A08公寓'){
   o.geometry.translate(-487.022,0,244.111).rotateY(-Math.PI/2).translate(bx-.646,0,z)
   continue
  }
  if(o!==panes&&o.material?.name!=='建筑与景观')continue
  const g=o.geometry,a=g.attributes.position,ids=g.index?.array||Uint32Array.from({length:a.count},(_,k)=>k)
  const left=[]
  for(let j=0;j<ids.length;j+=3){
   const tri=[ids[j],ids[j+1],ids[j+2]]
   if(tri.every(k=>a.getZ(k)>-259&&a.getZ(k)<-226&&a.getX(k)<492)){
    const cap=tri.every(k=>a.getX(k)<461.28)&&
     (tri.every(k=>a.getZ(k)<-256.162)||tri.every(k=>a.getZ(k)>-228.692))
    if(!cap)continue
   }
   left.push(...tri)
  }
  g.setIndex(left)
 }
 // The original A08 west wall has condensers and casements directly behind
 // the new doorway. Cull these individual instances to clear the two jambs.
 const rows=[],ceil=[],matrix=new T.Matrix4()
 for(const o of root.children){
  if(!o.isInstancedMesh||!/^公寓外机$|^窗框·宿舍/.test(o.name))continue
  const a=o.instanceMatrix.array
  let count=0
  for(let k=0;k<o.count;k++){
   const p=k*16,x=a[p+12],h=a[p+13],d=a[p+14]
   if(x>481.39&&x<482.31&&h>5.57&&h<10.02&&Math.abs(d-z)<3.05)continue
   if(count!==k)a.copyWithin(count*16,p,p+16)
   count++
  }
  if(count!==o.count){o.count=count;o.instanceMatrix.needsUpdate=true;o.boundingBox=null;o.computeBoundingSphere()}
 }
 const row=(list,x,Z,dx,dz,count)=>{
  const L=Math.hypot(dx,dz)
  for(let j=0;j<count;j++){
   const r=(j+.5)/count
   list.push([x+r*dx,Z+r*dz,-Math.atan2(dz,dx),L/(5*count)])
  }
 }
 row(rows,461.184,z+2.784,bx-461.184,0,4)
 row(rows,bx,z-2.784,461.184-bx,0,4)
 row(rows,455.616,-256.809,0,28.801,6)
 row(rows,461.184,-228.008,0,z+2.784+228.008,4)
 row(rows,461.184,z-2.784,0,-256.809-z+2.784,1)
 row(ceil,458.4,-256.502,0,28.188,6)
 row(ceil,460.708,z,bx-.37-460.708,0,4)
 for(const o of root.children){
  if(!o.isInstancedMesh||!/^暖廊·正心(窗[01]|顶)$/.test(o.name))continue
  const list=o.name.endsWith('顶')?ceil:o.name.endsWith('1')?rows:[]
  let total=0,j=0,touched=false
  for(let k=0;k<o.count;k++){
   o.getMatrixAt(k,matrix)
   const [a,b,c]=matrix.elements.slice(12,15)
   if(a>455&&a<491&&Math.abs(b-y)<.018&&c> -257&&c< -227){
    touched=true
    if(j>=list.length)continue
    const [x,Z,r,s]=list[j++]
    matrix.makeRotationY(r).scale(new T.Vector3(s,1,1)).setPosition(x,y,Z)
   }
   if(touched)o.setMatrixAt(total,matrix)
   total++
  }
  if(touched){o.count=total;o.instanceMatrix.needsUpdate=true;o.boundingBox=null;o.computeBoundingSphere()}
 }
 for(const [x,Z,w,d] of [[458.4,-242.406,width,28.802],[(bx+461.184)/2,z,bx-461.184,width]]){
  box(x,Z,w,d,y-.46,.46,0xaaaead)
  box(x,Z,w,d,y+3.256,.418,0xc8cbca)
  box(x,Z,w,d,y+3.674,.064,0xd9d9d4)
 }
 for(const [x,Z] of [[458.4,-232.028],[474.16,z]]){
  box(x,Z,.99,1.04,0,5.278,0xabaea9)
  box(x,Z,1.14,1.19,4.811,.426,0xb4b4af)
  box(x,Z,1.77,1.84,5.231,.26,0xbfc3bf)
  box(x,Z,1.193,1.213,.03,.48,0x898e8d)
 }
 for(let j=0;j<3;j++)box(458.4,-252.06+j*.481,4.034,.033,y+.007,.007,steel)
 // A08 dark door, aluminium jambs, portal header and two access lanes.
 box(bx-.271,z,.362,5.539,y,3.269,0xcac5b8)
 box(bx-.504,z,.141,3.501,y,2.478,0x302d2b)
 for(let j=0;j<4;j++){
  const Z=z+(j-1.5)*.814
  box(bx-.589,Z,.075,.776,y+.042,2.233,0xd2d2ca)
  box(bx-.643,Z,.037,.287,y+.819,.973,0x243b42)
 }
 for(const s of [-1,1]){
  box(bx-1.21,z+s*1.966,.281,.444,y,2.912,white)
  box(472.5,z+s*1.24,.795,.185,y,1.05,0x9da5a9)
  box(472.5,z+s*1.24,.815,.211,y+1.05,.074,0x36629a)
 }
 box(472.5,z,.78,.19,y,1.05,0xacafaa)
 finish('正心楼 · X2 转角与 A08 支廊',span)
 for(const [x,Z,dx,dz] of [[461.184,z+2.784,bx-461.184,0],[bx,z-2.784,461.184-bx,0],[455.616,-256.809,0,28.801],[461.184,-228.008,0,z+2.784+228.008],[461.184,z-2.784,0,-256.809-z+2.784]]){
  q([x,y+.29,Z],[x+dx,y+.29,Z+dz],[x+dx,y+3.093,Z+dz],[x,y+3.093,Z],white)
 }
 finish('正心楼 · X2 外玻璃',span,panes.material)
 // North frontage. Lower dark plinth, dressed classroom window edges,
 // setback portal below the bridge and narrow upright service shafts.
 const wing=root.children.find(o=>o.userData?.label==='正心楼')
 if(!wing)return
 for(let [a,b] of [[403.112,455.008],[461.876,480.932]]){
  box((a+b)*.5,-228.138,b-a,.251,.028,.631,0x989793)
  box((a+b)*.5,-228.124,b-a,.297,9.63,.219,0xd7d5cd)
  box((a+b)*.5,-228.202,b-a,.106,.678,.055,0xd5d1ca)
 }
 for(const x of [409.83,413.72,417.61,423.02,426.91,430.8,436.05,439.94,443.83,448.97,452.86,456.75,460.64,465.72,469.61,473.5]){
  for(let j=0;j<9;j++){
   const h=10.783+j*3.914
   if(j===0&&Math.abs(x-458.4)<3.43){
    for(const t of [-1,1]){
     const a=x+.719*t
     box(a,-228.065,.912,.121,h,2.067,0x454f55)
     box(a,-228.147,.779,.056,h+.057,1.948,0x3d525f)
     box(a,-228.177,.86,.039,h+1.497,.047,0xaab0ac)
     box(a,-228.153,.988,.287,h-.062,.064,0xb6b5ac)
    }
   }
   box(x,-228.056,.394,.102,h-.052,2.196,0xdad8d1)
   box(x,-228.102,2.54,.216,h+2.109,.087,0xe7e4dd)
  }
  if(Math.abs(x-458.4)<3.36)continue
  for(let j=0;j<2;j++){
   const h=1.18+j*4.473
   for(const t of [-1,1])box(x+t*1.183,-228.128,.089,.251,h-.064,3.125,0xaaa9a3)
   box(x,-228.165,2.48,.345,h-.108,.098,0xbcbeb9)
  }
 }
 for(let s of [-1,1]){
  const x=458.4+3.428*s
  box(x,-228.427,.46,.557,.016,9.825,0xc4c4bb)
  box(x,-228.614,.512,.261,.017,.593,0x858786)
  const u=442+s*36.353
  for(let r of [-1,1])box(u+1.683*r,-228.237,.153,.463,4.39,40.7,0xaaaead)
  for(let j=1;j<11;j++)box(u,-228.226,3.308,.151,4.42+3.936*j,.298,0x3d515b)
 }
 box(458.4,-228.875,6.734,1.698,4.018,.227,0x707779)
 box(458.4,-229.718,6.813,.081,4.03,.253,0xb8bdbd)
 for(let j=0;j<8;j++)box(458.4,-228.986,6.63,.068,4.409+j*.132,.055,0x6e7b7c)
 for(let j=0;j<3;j++)box(458.4,-228.263-j*.589,6.09,.049,.303-.097*j,.033,0xadaea9)
 for(const [a,b] of [[404,427],[430,455],[461,480]]){
  box((a+b)*.5,-230.358,b-a,.871,.014,.239,0x887560)
  for(let j=0;j<b-a;j++)box(a+j+.5,-230.368,1.003,.824,.248,.38+.109*Math.sin(j*7.137),j%2?0x586430:0x626c37)
 }
 for(let j=0;j<=32;j++)box(403.32+j*2.413,-227.78,.042,.042,46.662,.914,steel)
 for(let h of [46.982,47.536])box(441.928,-227.78,77.27,.041,h,.049,steel)
 finish('正心楼 · 北侧双窗与门厅',wing)
}
export function arenaRoute42(levels,close){
 const branch=levels[0].find(o=>o.name==='正心楼暖廊'&&Math.abs(o.y-5.954)<.002)
 if(branch)branch.outer=[[456.76,-229.099],[460.04,-229.099],[460.04,-249.16],[480.674,-249.16],[480.674,-252.44],[460.04,-252.44],[460.04,-255.685],[456.76,-255.685]]
 const pose=close[0].find(o=>o[0]==='X2 支线 · A08 一侧')
 if(pose)pose.splice(1,6,463.81,7.664,-250.8,-90,-2,66)
}
