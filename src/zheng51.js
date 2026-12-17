import {roomShader} from './finishes.js'
// South entrance. Campus map photo 202005141405171374205370, and the
// ground-floor hall in gh.hit.edu.cn/2023/0417/c12068a303247/page.htm.
// The hall depth, side returns and termination of the passage are estimates.
const axis=413.326

// Approximate the soft reflections on polished granite from the fixed planes
// of the curtain wall and the hanging lights. One pass, no extra scene render.
function bounce(shader){
 // Baked fill from the hanging fittings. No per-frame lights or shadow maps.
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.15,.144,.136);')
}
function stoneFloor(T){
 const a=new Uint8Array(128*128*4)
 let seed=87233
 for(let i=0;i<a.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const g=150+(seed>>>26)+(seed>>>8&31)
  a[i]=a[i+1]=a[i+2]=g;a[i+3]=255
 }
 const map=new T.DataTexture(a,128,128)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.73,emissive:0x171719})
 mat.onBeforeCompile=shader=>{
    roomShader(shader)
  bounce(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 p=vMapUv,fw=max(fwidth(p),vec2(.0001));
   vec2 d=abs(fract(p+.5)-.5);
   vec2 seam=(1.-smoothstep(vec2(.001),vec2(.002)+fw,d))*min(vec2(1.),.01/fw);
   vec3 slab=vec3((p+floor(p)*vec2(.119,.132))*.302,1.);
   diffuseColor.rgb*=mix(vec3(1.),surfaceGrain(slab),.72)*(1.-.29*max(seam.x,seam.y));
   // Daylight from the south glazing breaks at the existing mullion axes.
   float pool=exp(-pow(abs(p.y+138.)*.2,2.));
   float pane=abs(fract((p.x+.52*(p.y+134.79))/1.296)-.5);
   diffuseColor.rgb*=1.+.3*pool*smoothstep(.014,.108,pane);
   vec3 ray=inverseTransformDirection(-vViewPosition,viewMatrix);
   ray.y=abs(ray.y);
   float t=(-134.79-p.y)/max(.001,ray.z);
   vec2 hit=vec2(p.x-413.326,0.)+t*ray.xy;
   float edge=abs(abs(hit.x)-10.5);
   float mask=(1.-smoothstep(4.2,4.92,edge))*smoothstep(.16,.69,hit.y)*(1.-smoothstep(4.45,5.21,hit.y));
   float rib=abs(fract(hit.x/1.296)-.5);
   vec2 light=p+ray.xz*7.23/max(.001,ray.y);
   vec2 grid=abs(fract((light-vec2(401.4,-138.01))/vec2(7.04,5.)+.5)-.5);
   float gleam=(1.-smoothstep(.06,.122,grid.x))*(1.-smoothstep(.0,.044,grid.y));
   gleam*=1.-smoothstep(1.,1.1,max(abs(light.x-411.96)/14.05,abs(light.y+143.01)/7.01));
   diffuseColor.rgb+=vec3(.073,.094,.118)*mask*(.42+.58*smoothstep(.02,.14,rib))+.069*gleam;
  `)
 }
 return mat
}
function openHall(T,tile,fixtures){
 // The tall wing and the low volume each have a wall at both junctions.
 // Reuse the inward facing quads for the two remaining exterior strips.
 const p=tile.attributes.position,n=tile.attributes.normal,uv=tile.attributes.uv
 const idx=tile.index.array
 for(let k=0;k<idx.length;k+=6){
  const a=idx[k],b=idx[k+1],c=idx[k+2],d=idx[k+5]
  const x=p.getX(a),z=p.getZ(a),h=p.getY(c)
  if(p.getY(a)>.01)continue
  if(h>39&&((x===418&&z===-137&&p.getX(b)===418)||(x===397&&z===-137&&p.getX(b)===418))){
   for(const j of [a,b]){p.setY(j,8.596);uv.setY(j,8.596/1.88)}
  }else if(Math.abs(h-8.596)<.01&&x===418&&Math.abs(z+150.96)<.01&&p.getX(b)===418){
   for(const j of [a,b,c,d]){
    const end=j===b||j===c
    p.setZ(j,end?-206:-150.96);uv.setX(j,end?69/1.88:13.96/1.88);n.setXYZ(j,1,0,0)
   }
  }else if(Math.abs(h-8.596)<.01&&x===418&&z===-137&&p.getX(b)<398){
   for(const j of [a,b,c,d]){
    const end=j===b||j===c
    p.setX(j,end?397.338:397);uv.setX(j,end?.338/1.88:0);n.setXYZ(j,0,0,1)
   }
  }else if(Math.abs(z+134.874)<.01&&p.getX(b)-x>31){
   // Solid lower panel gives way to the real glazed frontage.
   for(const j of [a,b]){p.setY(j,7.886);uv.setY(j,7.886/1.88)}
  }
 }
 p.needsUpdate=n.needsUpdate=uv.needsUpdate=true
 const q=fixtures.attributes.position.array,I=fixtures.index.array
 let keep=0
 for(let k=0;k<I.length;k+=3){
  const a=3*I[k],b=3*I[k+1],c=3*I[k+2]
  const lo=Math.min(q[a+2],q[b+2],q[c+2]),hi=Math.max(q[a+2],q[b+2],q[c+2])
  if(lo> -150.8&&hi< -137&&Math.min(q[a],q[b],q[c])>418.02&&Math.max(q[a],q[b],q[c])<418.34&&Math.max(q[a+1],q[b+1],q[c+1])<8.59)continue
  // Old opaque glass, including the eight leaf inserts. Leave the stone
  // fins, projecting canopy, handrails, three steps and all upper work.
  if(lo> -134.874&&hi< -134.055&&Math.min(q[a+1],q[b+1],q[c+1])>.4425&&Math.max(q[a+1],q[b+1],q[c+1])<7.96&&Math.min(q[a],q[b],q[c])>397.75&&Math.max(q[a],q[b],q[c])<428.9)continue
  I[keep++]=I[k];I[keep++]=I[k+1];I[keep++]=I[k+2]
 }
 fixtures.setIndex(new T.BufferAttribute(I.subarray(0,keep),1))
}

function floor(x,z){
 if(z> -131.78||z< -160.4||x<397.4||x>428.92)return null
 const w=Math.abs(x-axis)
 if(z> -134.86){
  if(w>6.12)return z< -134.39?0:null
  if(w>5.38)return 0
  if(z> -131.956)return 101
  if(z> -132.3)return 108
  if(z> -132.644)return 116
  if(z> -133.15)return 123
  if(Math.abs(w-1.02)<.37||z< -134.14&&w>.65)return 0
  return 123
 }
 if(z> -135.29)return w<.65?123:0
 if(z< -148.802&&(Math.abs(x-401.48)<2.31||Math.abs(x-414.75)<2.31))return 0
 if(z< -149.92)return x>405.63&&x<411.25&&z> -159.07?123:0
 return x>398.15&&x<428.22&&(z< -135.68||w<4.16)?123:0
}

export function zheng51(T,root,i,nav){
 if(i!==0)return
 const hall=root.children.find(o=>o.userData.label==='正心楼')
 const tile=hall?.children.find(o=>o.material?.name==='正心楼浅方砖')?.geometry
 const fixtures=hall?.children.find(o=>o.material?.name==='建筑与景观')?.geometry
 if(!tile?.index||!fixtures?.index||hall.userData.zheng51)return
 hall.userData.zheng51=true
 openHall(T,tile,fixtures)
 const old=nav.level
 nav.level=(x,z)=>floor(x,z)??old(x,z)
 const xyz=[],rgb=[],idx=[],color=new T.Color(),panes=[]
 function quad(a,b,c,d,tint,light=1){
  const k=xyz.length/3
  color.setHex(tint).multiplyScalar(light)
  for(const p of [a,b,c,d]){xyz.push(...p);rgb.push(color.r,color.g,color.b)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(x,y,z,w,h,d,tint){
  const l=x-w*.5,r=x+w*.5,s=z+d*.5,t=z-d*.5
  const a=[[l,y,s],[r,y,s],[r,y,t],[l,y,t]],b=a.map(([X,,Z])=>[X,y+h,Z])
  for(let j=0;j<4;j++){const k=(j+1)%4;quad(a[j],a[k],b[k],b[j],tint,j%2?.88:1)}
  quad(...b,tint,1.08);quad(...a.reverse(),tint,.72)
 }
 function mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(material.map){
   const uv=[]
   for(let k=0;k<xyz.length;k+=3)uv.push(xyz[k],xyz[k+2])
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  g.setIndex(idx.slice());g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='正心楼 · '+name;hall.add(m)
  xyz.length=rgb.length=idx.length=0
 }
 // Lighter panels just inside the curtain wall.
 function paving(x0,x1,z0,z1,n,m){
  const w=(x1-x0)/n,d=(z1-z0)/m
  for(let a=0;a<n;a++)for(let b=0;b<m;b++){
   const x=x0+a*w,z=z0+b*d
   const edge=Math.min(a,n-1-a,b)
   const light=.83+.042*Math.sin(a*57+b*3.7)+.19*Math.min(edge,2)+.24*Math.exp((z+135)/3)
   quad([x,.444,z+d],[x+w,.444,z+d],[x+w,.444,z],[x,.444,z],0x8c8789,light)
  }
 }
 paving(397.62,428.73,-150.38,-134.874,32,16)
 paving(405.23,411.65,-159.78,-150.38,7,10)
 mesh('磨光石材地面',stoneFloor(T))
 const steel=0x95a4a6,stone=0xd1caba,dark=0x393a3e,joint=0xaaa69c
 // Lintel and side lights follow the existing window axes.
 box(axis,5.226,-134.94,31.96,.991,.37,stone)
 for(const side of [-1,1]){
  box(axis+side*10.008,0,-134.94,11.95,.64,.37,0x948f86)
  box(axis+side*5.016,.439,-134.92,1.95,4.8,.39,stone)
  box(axis+side*15.384,.624,-134.936,1.179,4.62,.34,stone)
  box(axis+side*15.71,6.19,-134.937,.537,1.704,.35,stone)
 }
 function light(x,y,w,h,n,r,z){
  panes.push([x,y,z,w,h])
  for(let k=0;k<=n;k++)box(x+w*(k/n-.5),y,z,w>20?.063:.081,h,.137,steel)
  for(let k=0;k<=r;k++)box(x,y+h*k/r-.038,z+.006,w+.054,.076,.144,steel)
 }
 light(axis,6.217,30.915,1.669,25,1,-134.797)
 light(402.862,.639,8.981,4.591,7,3,-134.79)
 light(423.611,.639,9.201,4.591,7,3,-134.79)
 light(axis,3.004,8.11,2.237,8,2,-134.719)
 for(const s of [-1,1]){
  for(let k=1;k<=4;k++)box(axis+s*1.014*k,.44,-134.719,.084,2.571,.134,steel)
  for(let k=1;k<=3;k++){
   const x=axis+s*(k+.5)*1.014
   panes.push([x,.678,-134.718,.934,2.321])
   box(x,.446,-134.719,.936,.235,.1,steel)
   box(x,1.784,-134.713,.934,.056,.042,0xb04942)
   box(x+s*(k===2?-.324:.324),1.217,-134.618,.034,.682,.048,0xd9d6c4)
  }
  const x=axis+s*1.014,z=-134.18
  panes.push([x,.677,z,.924,2.291,true])
  for(const dz of [-.468,.468])box(x,.456,z+dz,.091,2.518,.065,steel)
  box(x,.461,z,.102,.224,.882,steel)
  box(x,2.91,z,.089,.06,.882,steel)
  box(x,1.785,z,.052,.056,.882,0xb04942)
  box(x-s*.092,1.217,z+.318,.048,.682,.029,0xd9d6c4)
 }
 // Limestone courses and black skirting in the double-height space.
 function wall(x0,x1,y,h,z){
  const n=Math.round((x1-x0)/1.27),w=(x1-x0)/n
  box((x0+x1)/2,y,z-.086,x1-x0,h,.167,joint)
  for(let j=0;j<n;j++)for(let k=0;k<h-.01;k+=.832){
   const x=x0+w*j,t=y+k,H=Math.min(.832,h-k)-.013
   quad([x,t,z],[x+w-.012,t,z],[x+w-.012,t+H,z],[x,t+H,z],stone,.97+.052*Math.cos(j*7.8+k*4.9))
  }
  if(y<1)box((x0+x1)/2,.433,z+.012,x1-x0,.175,.045,dark)
 }
 wall(397.59,405.26,.428,7.938,-150.27)
 wall(411.62,428.71,.428,7.938,-150.27)
 wall(405.26,411.62,4.588,.832,-150.27)
 wall(405.26,411.62,7.956,.412,-150.27)
 box(413.17,8.32,-142.6,31.18,.204,15.64,0xd5d5d1)
 for(const x of [397.61,428.735]){
  const s=x<410?1:-1
  box(x,.426,-142.56,.186,7.931,15.51,stone)
  box(x+s*.119,.434,-142.56,.063,.17,15.51,dark)
  for(let k=1;k<10;k++)box(x+s*.098,.428+.832*k,-142.56,.013,.014,15.51,joint)
  for(let k=1;k<12;k++)box(x+s*.105,.607,-134.86-k*1.291,.013,7.7,.015,joint)
 }
 // Roller shutter and perforated wall grilles.
 box(422.36,.446,-150.174,8.71,4.43,.172,0xa4a5a6)
 for(let k=0;k<47;k++)box(422.36,.527+.091*k,-150.081,8.59,.014,.024,0x83858b)
 for(let s of [-1,1]){
  box(422.36+s*4.351,.44,-150.141,.101,4.5,.252,steel)
  for(let a=0;a<4;a++)for(let b=0;b<3;b++)box(422.36+s*4.11+.061*a,5.712+.061*b,-150.256,.037,.033,.023,0x646660)
 }
 // Recessed gallery, dark metal rails and a short passage under it.
 box(408.44,4.611,-155.06,6.48,.753,9.445,0xbdbbb6)
 box(408.44,7.94,-155.06,6.48,.312,9.445,0x94999d)
 box(408.44,.412,-159.692,6.59,7.631,.163,0x85868a)
 for(let k=0;k<=8;k++)box(405.31+k*.783,5.415,-150.365,.053,1.127,.053,dark)
 for(let k=0;k<=4;k++)box(408.44,5.606+.233*k,-150.365,6.323,k===4?.065:.028,.065,dark)
 for(let s of [-1,1]){
  const x=408.44+s*3.246
  box(x,.39,-155.074,.166,7.653,9.537,0xcac9c4)
  box(x-s*.095,.43,-155.074,.034,.166,9.537,dark)
  box(408.44+s*1.062,.436,-159.469,.106,2.553,.208,0x48312a)
  box(408.44+s*2.138,.433,-159.557,2.064,.169,.128,dark)
  // Small glazed lights in the paired dark wood doors seen on campus.
  box(408.44+s*.515,.446,-159.464,1.019,2.419,.146,0x684639)
  box(408.44+s*.515,2.039,-159.38,.651,.342,.039,0x454f53)
  box(408.44+s*.138,1.318,-159.312,.033,.336,.051,steel)
 }
 for(const x of [401.4,408.44,415.48,422.52]){
  box(x,7.95,-142.65,.272,.421,15.257,0xd5d3cc)
  for(const z of [-138.01,-143.01,-148.01]){
   box(x,7.741,z,1.253,.077,.173,0x909697)
   for(const s of [-1,1])box(x+s*.483,7.808,z,.018,.185,.019,steel)
  }
 }
 for(const x of [402.86,423.61]){
  box(x,.883,-135.17,7.32,.061,.285,0xc8c6bb)
  for(let k=0;k<52;k++)box(x+(k-25.5)*.138,.51,-135.147,.093,.366,.159,0xbdbfba)
 }
 box(408.44,2.855,-159.469,2.059,.134,.209,0x48312a)
 // Wall-mounted directory, two side seating areas and a recessed cove.
 for(const x of [401.48,414.75]){
  box(x,2.009,-150.176,4.365,2.055,.136,0x8b6846)
  box(x,2.072,-150.097,4.217,1.926,.039,0xe8e4d8)
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*1.013
   box(u,2.204,-150.072,.911,1.593,.025,i%2?0x55727b:0x84423d)
   box(u,2.261,-150.054,.859,1.315,.016,0xf1eadc)
   box(u,3.524,-150.042,.614,.048,.018,0xffe8b6)
   for(let k=0;k<6;k++)box(u-.028*(k%3),2.455+k*.147,-150.041,.695-.062*(k%3),.024,.011,0x898880)
  }
  for(let j=0;j<7;j++)box(x,.903,-149.412+(j-3)*.102,4.189,.055,.085,j%2?0x89573b:0x9b6946)
  for(const dir of [-1,1]){
   box(x+dir*1.852,.46,-149.413,.101,.444,.574,dark)
   box(x+dir*1.852,.474,-149.413,.205,.064,.623,steel)
  }
  box(x,4.183,-150.013,4.635,.092,.424,steel)
 }
 const lining=new T.MeshStandardMaterial({vertexColors:true,color:0xe3e3e3,roughness:.64,emissive:0x171819})
 lining.onBeforeCompile=bounce
 mesh('南门与挑空大厅',lining)
 for(const x of [401.4,408.44,415.48,422.52])for(const z of [-138.01,-143.01,-148.01])box(x,7.695,z,1.207,.053,.127,0xffffff)
 for(let j=0;j<3;j++)box(408.44,4.467,-151.13-3.31*j,1.105,.149,.138,0xf5fbff)
 for(const x of [401.48,414.75])box(x,4.154,-149.943,4.519,.025,.092,0xffedca)
 mesh('门厅灯管',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 for(const [x,y,z,w,h,side] of panes){
  const dx=side?0:w/2,dz=side?w/2:0
  quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],0x395973)
 }
 const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.432,side:T.DoubleSide,depthWrite:false})
 glass.forceSinglePass=true
 mesh('通透前窗',glass)
}
