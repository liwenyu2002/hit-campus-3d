// Science Park, Nanyuan. Local z points out through the campus-map portico.
// The upper floors and the rear kitchens remain outside the walkthrough.
const angle=13.4*Math.PI/180,C=Math.cos(angle),S=Math.sin(angle)
const X=-76.631,Z=-238,F=.88
const windows=5,spacing=4.44

// Retain the original gable, lettering, granite steps, upper transom,
// window bars and canopy. Seven survey surfaces cross the interior at eye level.
// Move only their lower edges. The faces have independent normals and vertices.
function openHall(root){
 const building=root.children.find(o=>(o.userData.label||o.name)==='南苑餐厅')
 if(!building)return false
 let geo
 building.traverse(o=>{
  if(!o.isInstancedMesh&&o.geometry?.index?.count>30000)geo=o.geometry
 })
 if(!geo)return false
 const p=geo.attributes.position,ix=geo.index.array,flag=new Uint8Array(p.count)
 for(let k=0;k<p.count;k++){
  const x=p.getX(k)-X,z=p.getZ(k)-Z,y=p.getY(k),u=Math.abs(C*x-S*z),v=S*x+C*z
  if(u<5.48&&v>.237&&v<.867){
   if((Math.abs(u-5.47)<.002&&(Math.abs(y-.872)<.002||Math.abs(y-6.012)<.002))
      ||(u<3.896&&y>.94&&(y<3.45||Math.abs(y-3.545)<.001)))flag[k]=1
  }
  if((Math.abs(u-17.138)<.001||Math.abs(u-17.24)<.001)&&v< -5.34&&v> -8.06-(windows-1)*spacing&&
     (Math.abs(y-.984)<.001||Math.abs(y-4.316)<.001))flag[k]=2
  if(Math.abs(u-8.806)<.001&&(Math.abs(v-.316)<.001||Math.abs(v+12.799)<.001)&&
     (y<.001||Math.abs(y-15.282)<.001))flag[k]=4
  if((Math.abs(u-17.132)<.001||Math.abs(u-17.09)<.001)&&
     (Math.abs(y-.814)<.001||Math.abs(y-11.721)<.001)){
   if(Math.abs(v+4.31)<.001)flag[k]=8|16
   if(Math.abs(v+50.6)<.001)flag[k]=16
  }
 }
 const out=[],raise=new Set()
 let cut=0,lights=0
 for(let k=0;k<ix.length;k+=3){
  const a=ix[k],b=ix[k+1],c=ix[k+2],m=flag[a]&flag[b]&flag[c]
  if(m&1){cut++;continue}
  if(m&2){lights++;continue}
  if(m&12||m&16&&(flag[a]===24||flag[b]===24||flag[c]===24)){
   for(const j of [a,b,c])if(p.getY(j)<.85)raise.add(j)
  }
  out.push(a,b,c)
 }
 // Fail closed if a future asset has a different set of panels.
 if(cut!==492||lights!==24*windows||raise.size!==14)return false
 for(const k of raise)p.setY(k,flag[k]===16||flag[k]===24?4.316:4.665)
 geo.setIndex(out)
 return true
}

export function south51(THREE,root,i,nav,winter){
 if(i!==2||root.userData.south51||!openHall(root))return
 const T=THREE,room=new T.Group(),solid=[],glass=[],stone=[],round=[],obstacles=[]
 room.name='南苑餐厅 · 一层就餐区'
 room.position.set(X,F,Z)
 room.rotation.y=angle
 const m=new T.Matrix4(),col=new T.Color(),scale=new T.Vector3()
 function put(rows,x,y,z,w,h,d,t,rotation=0,gain=1){
  m.makeRotationY(rotation).scale(scale.set(w,h,d)).setPosition(x,y,z)
  col.setHex(t).multiplyScalar(gain)
  rows.push(...m.elements,col.r,col.g,col.b)
 }
 const box=(...args)=>put(solid,...args)
 const pane=(x,y,z,w,h,turn=0)=>put(glass,x,y,z,w,h,1,0x9ec2ca,turn)
 const block=(x,z,u,v)=>obstacles.push([x,z,u/2+.284,v/2+.284])
 const trim=0xa2967e,white=0xf7f3e8,steel=0x969e9e,graphite=0x414442
 // Raised landing, bronze jambs and four pairs of doors. The middle leaves
 // turn into the porch on their hinges and clear the original 69 mm saddle.
 for(const j of [-1,1]){
  box(j*7.102,1.905,.039,3.356,3.85,.186,0xdccfbb)
  put(stone,j*8.692,1.859,-2.127,.226,4.052,4.912,0xc9bfb4)
  box(j*8.532,1.885,-2.227,.123,3.81,4.92,0xe2d9c9)
  box(j*4.599,1.78,.364,1.491,3.577,.286,0x495659)
  box(j*3.888,1.337,.611,.065,2.67,.166,trim)
  for(let n=0;n<4;n++){
   const open=n===0,x=j*(open?.954:(n+.5)*.973),z=open?1.149:.649
   const w=open?.086:.952,d=open?.953:.086
   pane(x,1.349,z,.84,2.372,open?Math.PI/2:0)
   for(const s of [-1,1])box(x+(open?0:s*.448),1.334,z+(open?s*.448:0),open?w:.057,2.586,open?.057:d,trim)
   for(const y of [.138,2.581])box(x,y,z,w,.139,d,trim)
   const px=x+(open?-j*.102:j*(n%2?-.332:.332)),pz=z+(open?.311:.102)
   box(px,1.084,pz,.033,.486,.036,0xe4d6af)
   for(const y of [.882,1.286])box(px+(open?j*.045:0),y,pz-(open?0:.045),open?.098:.034,.028,open?.034:.098,trim)
  }
  box(j*12.84,1.896,-4.538,8.248,3.82,.131,0xece5d5)
  // Reuse the existing three-light mullions and bars in each window bay.
  const outer=j<0?17.132:17.09
  function pier(a,b){
   put(stone,j*(outer-.096),1.731,-(a+b)/2,.192,3.52,b-a,0xe8d9ba)
   box(j*16.792,1.731,-(a+b)/2,.261,3.5,b-a,0xefe9dc)
  }
  let end=4.31
  for(let n=0;n<windows;n++){
   const z=-6.699-n*spacing
   pier(end,-z-1.349)
   end=-z+1.349
   pane(j*17.189,1.77,z,2.716,3.332,Math.PI/2)
   box(j*16.95,.038,z,.543,.134,2.7,0xb4a497)
   box(j*16.81,.129,z,.446,.061,2.867,0xe3e1d7)
   for(const s of [-1,1])box(j*16.962,1.776,z+s*1.342,.545,3.362,.032,0xb9b3a8)
   box(j*16.944,3.445,z,.544,.09,2.715,0xd4cbba)
  }
  pier(end,50.6)
 }
 box(0,3.184,.433,10.877,1.126,.217,0x454f50)
 box(0,2.666,.618,7.822,.072,.169,trim)
 box(0,-.054,-1.905,17.437,.108,4.446,0xbebbaf)
 box(0,3.744,-1.905,17.437,.128,4.446,white)
 for(let n=0;n<4;n++){
  const x=(n-1.5)*8.5
  box(x,-.055,-15.839,8.5,.11,23.422,0xcfcabb)
  box(x,3.752,-15.839,8.5,.154,23.422,white)
 }
 box(0,.018,-.879,4.28,.027,1.963,0x554b41)
 // The campus gallery dated 2019-03-29 shows striped linens, red seats
 // interspersed with yellow ones, white beams and timber-clad column bases.
 // The exact floor in the gallery and the post-2025 finishes are uncertain.
 const shell=solid.splice(0),red=0x8c3035
 for(let side of [-1,1]){
  for(let a=0;a<5;a++)for(let b=0;b<6;b++){
   const x=side*(3.12+a*2.859),z=-6.83-b*2.79
   const tint=.934+.058*Math.sin(a+b*2)
   box(x,.757,z,1.441,.049,.802,0xf1ebde,0,tint)
   box(x,.665,z,1.437,.148,.798,0xf2ece1)
   for(const k of [-1,1]){
    const u=x+k*.41
    box(u,.368,z,.067,.675,.087,steel)
    box(u,.042,z,.078,.084,1.278,0x686968)
    for(const j of [-1,1]){
     const v=z+j*.591
     box(u,.251,v,.057,.37,.064,steel)
     const seat=(a+2*b+(k+j)/2)%7===1?0xd9a842:red
     box(u,.441,v,.407,.066,.37,seat,0,tint)
     box(u,.616,v+j*.167,.059,.316,.046,steel)
     box(u,.775,v+j*.194,.408,.287,.057,seat,0,tint)
    }
   }
   block(x,z,1.451,1.657)
  }
  // Paired piers between table aisles, faced with pale ceramic.
  for(const z of [-8.225,-16.595])for(const x of [side*4.55,side*10.267]){
   box(x,1.853,z,.489,3.706,.489,0xebe6d9)
   box(x,.071,z,.533,.143,.533,0x635952)
   box(x,.612,z,.513,1.028,.513,0xcca876)
   box(x,1.121,z,.524,.023,.524,0x998e83)
   box(x,3.54,z,.67,.271,.67,0xe9e1d3)
   block(x,z,.532,.532)
  }
 }
 // The transverse beams carry long fluorescent strips. Warm spill is
 // concentrated at table height and underneath the striped counter fascia.
 for(const z of [-4.68,-8.225,-16.595,-22.351]){
  box(0,3.54,z,33.43,.293,.386,0xddd9ce)
 }
 for(const x of [-10.267,-4.55,4.55,10.267])box(x,3.558,-14.46,.294,.261,19.512,0xe7e4db)
 for(const z of [-1.343,-3.544,-6.83,-9.62,-12.41,-15.2,-17.99,-20.78,-23.44]){
  for(let a=-3;a<=3;a++){
   const x=Math.sign(a)*(3.12+5.718*(Math.abs(a)-1))
   if(Math.abs(x)>7&&z> -4)continue
   box(x,3.613,z,1.883,.133,.326,0xc8c2b4)
   box(x,3.526,z,1.8,.055,.225,0xfffffb,0,1.74)
  }
 }
 // Servery. Dishes correspond to the first-floor list published by HIT
 // Logistics on 13 May 2025. Number and spacing of stations are approximate.
 put(shell,0,1.875,-27.38,34.21,3.837,.162,0xd6d0bc)
 box(0,1.866,-26.93,33.85,1.233,.48,0xbbbdb7)
 box(0,.443,-24.512,31.64,.885,.936,0xd6c7af)
 box(0,.924,-24.526,31.74,.094,1.164,steel)
 box(0,.136,-24.031,31.62,.256,.083,0x554e4c)
 box(0,2.532,-24.419,31.74,.849,.447,0x6b252b)
 box(0,2.066,-24.413,31.7,.055,.308,0xffdea4,0,1.56)
 box(0,3.305,-24.646,31.776,.73,1.041,0xf0e9de)
 for(let i=-44;i<=44;i++)box(i*.355,3.218,-24.064,.354,.492,.222,i%2?red:0xf2ebe1)
 for(let k=0;k<6;k++){
  const x=(k-2.5)*5.23
  box(x,2.53,-24.16,5.124,.723,.085,red)
  box(x,.56,-24.021,5.092,.491,.092,0xe6ddd1)
  for(let n=-2;n<=2;n++){
   const u=x+.828*n
   box(u,1.006,-24.555,.68,.053,.449,0xbec1b6)
   box(u,1.032,-24.555,.632,.024,.406,0x77776b)
   box(u,1.06,-24.559,.584,.037,.369,[0xd29a53,0x73974e,0xb26236,0xefcd86,0xefdab2][n+2])
   for(let j=0;j<3;j++)put(round,u,1.682+j*.041,-26.21,.321,.04,.321,0xeae5d8)
  }
  for(const s of [-1,1]){
   const u=x+s*1.18
   box(u,1.881,-24.694,.022,.471,.022,graphite)
   put(round,u,1.658,-24.694,.435,.233,.435,0xbc5b52)
   put(round,u,1.537,-24.694,.412,.026,.412,0xffdc9a,0,1.77)
  }
  box(x,1.611,-26.19,4.992,.101,1.003,steel)
  box(x,2.302,-26.19,4.992,.077,1.003,steel)
  for(let s of [-1,1]){
   box(x+s*2.571,1.534,-24.429,.073,1.128,.263,0xc4c7c2)
   box(x+s*1.833,1.073,-24.168,.266,.209,.106,graphite)
   box(x+s*1.833,1.078,-24.11,.201,.123,.022,0x537378)
  }
 }
 for(const j of [-1,1]){
  box(j*16.31,1.861,-24.496,.956,3.777,.722,0xe7ded2)
  box(j*16.79,1.868,-26.284,.208,3.743,2.472,0xe4e1d4)
 }
 const fine=new T.Group(),lod=new T.LOD()
 lod.addLevel(fine,0);lod.addLevel(new T.Group(),118,.115)
 room.add(lod)
 // Instanced rows remain in local coordinates, including the lighting math.
 function batch(name,rows,shape,mat){
  const mesh=new T.InstancedMesh(shape,mat,rows.length/19)
  for(let k=0;k<mesh.count;k++){
   mesh.setMatrixAt(k,m.fromArray(rows,19*k))
   mesh.setColorAt(k,col.fromArray(rows,19*k+16))
  }
  mesh.name=name;mesh.receiveShadow=rows===stone
  mesh.computeBoundingSphere()
  const parent=rows===solid||rows===round?fine:room
  parent.add(mesh)
  return mesh
 }
 const unit=new T.BoxGeometry(),indoor=indoorMaterial(T)
 batch('南苑 · 门厅与内墙',shell,unit,indoor)
 batch('南苑 · 灯带与就餐区',solid,unit,indoor)
 batch('南苑 · 暖光灯具与餐具',round,new T.CylinderGeometry(.43,.5,1,10),indoor)
 batch('南苑 · 门侧与窗间墙',stone,unit,new T.MeshLambertMaterial()).castShadow=true
 const glazed=new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide})
 glazed.forceSinglePass=true
 batch('南苑 · 玻璃',glass,new T.PlaneGeometry(),glazed)
 if(typeof document!=='undefined')lettering(T,fine)
 root.add(room)
 root.userData.south51={tables:60,windows:windows*2}
 if(nav)walk(nav,obstacles)
}

function walk(nav,obstacles){
 const previous=nav.level
 nav.level=(x,z)=>{
  const dx=x-X,dz=z-Z
  if(dx< -25||dx>19||dz< -30||dz>15)return previous(x,z)
  const u=dx*C-dz*S,v=dx*S+dz*C,a=Math.abs(u)
  if(a<.545&&v>-.18&&v<2.204)return v>.543&&v<.846?148:145
  if(v>=-.176&&a<8.75){
   if(v<1.133||v<1.94&&a<1.286)return 0
   if(Math.abs(u-4.991)<.677&&v<1.932)return 0
   if(a<4.91&&v<=9.57){
    const step=Math.min(6,Math.max(0,Math.floor((v-7.374)/.366)))
    return 101+Math.round((6-step)*.872*50/6)
   }
  }
  if(a<8.874&&v<-.176&&v> -4.746){
   return a<8.147?145:0
  }
  if(a<17.17&&v<=-4.746&&v>=-24.428){
   if(a>16.318||v< -23.628||v> -4.902&&a>8.143)return 0
   for(const [sx,sz,w,d] of obstacles)if(Math.abs(u-sx)<w&&Math.abs(v-sz)<d)return 0
   return 145
  }
  return previous(x,z)
 }
}

// Diffuse light is evaluated in metres and independent of how many lamps
// are visible. No point-light shadow maps or post-processing passes.
function indoorMaterial(T){
 const mat=new T.MeshBasicMaterial()
 mat.customProgramCacheKey=()=> 'south51_warm'
 mat.onBeforeCompile=shader=>{
  const decl='varying vec3 southP; varying vec3 southN;\n'
  shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   southP=(instanceMatrix*vec4(transformed,1.)).xyz;
   southN=normalize(mat3(instanceMatrix)*normal);
  `)
  shader.fragmentShader=decl+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p51=southP.xz;
   float h51=southP.y;
   vec2 q51=vec2(abs(p51.x),-p51.y);
   vec2 bulb51=q51-vec2(3.12,6.83);
   vec2 spot51=bulb51-vec2(5.718,2.79)*clamp(floor(bulb51/vec2(5.718,2.79)+.5),vec2(0.),vec2(2.,5.));
   float pool51=1./(1.+dot(spot51,spot51)*1.37);
   float light51=dot(southN,vec3(.093,.228,.113))+.74;
   vec3 bounced51=vec3(1.02,.964,.897)*light51+pool51*vec3(.337,.218,.105);
   bounced51+=vec3(.11,.16,.19)*smoothstep(11.,16.34,q51.x);
   if(diffuseColor.r>1.33){
    diffuseColor.rgb=diffuseColor.b>.92?vec3(1.18,1.13,1.013):vec3(1.32,1.005,.712);
   }else{
    // Filter the narrow fabric bands to their average in distant views.
    if(h51>.589&&h51<.786&&q51.y>5.8&&q51.y<21.6&&diffuseColor.g>.56){
     float sample51=abs(fract(p51.x/.127)-.5);
     float edge51=clamp(fwidth(p51.x)*5.,.012,.235);
     float ink51=1.-smoothstep(.168-edge51,.168+edge51,sample51);
     ink51=mix(ink51,.336,smoothstep(.026,.076,fwidth(p51.x)));
     diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.173,.188),ink51);
    }
    if(abs(h51)<.003||h51>3.669){
     float t51=h51<1.?.775:.616;
     vec2 tile51=abs(fract(p51/t51+.5)-.5)*t51;
     float grout51=min(tile51.x,tile51.y);
     float aa51=max(.004,min(.15,fwidth(grout51)));
     bounced51*=1.-.38*(.004/aa51)*(1.-smoothstep(0.,aa51+.006,grout51));
     if(h51<1.){
      vec2 table51=bulb51-vec2(2.859,2.79)*clamp(floor(bulb51/vec2(2.859,2.79)+.5),vec2(0.),vec2(4.,5.));
      float chair51=length(max(abs(table51)-vec2(.55,.614),vec2(0.)));
      bounced51*=.57+.43*smoothstep(0.,.63,chair51);
      bounced51*=.712+.288*smoothstep(.0,.87,23.97-q51.y);
      vec2 foot51=abs(abs(table51)-vec2(.41,.59));
      bounced51*=.61+.39*smoothstep(.01,.188,length(foot51));
     }
    }else if(h51<.49){
     bounced51*=.687+.31*smoothstep(.0,.49,h51);
    }
    diffuseColor.rgb*=bounced51;
   }
  `)
 }
 return mat
}

function lettering(T,room){
 const image=document.createElement('canvas')
 image.width=2048;image.height=64
 const ctx=image.getContext('2d')
 if(!ctx)return
 const labels=['水饺','鲜鱼粉','川菜米饭套餐','牛杂面','炒饭','轻食']
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle='#823039';ctx.fillRect(0,0,2048,64)
 for(const [j,label] of labels.entries()){
  const w=2048/6
  ctx.fillStyle='#f9d4a2';ctx.fillRect(w*j+2,8,2,47)
  ctx.fillStyle='#fff7df';ctx.font='600 35px CampusSans,CampusSong,"PingFang SC","Microsoft Yahei",sans-serif'
  ctx.fillText(label,w*(j+.5),34)
 }
 const map=new T.CanvasTexture(image)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(31.38,.716),new T.MeshBasicMaterial({map}))
 sign.name='南苑 · 供餐品类'
 sign.position.set(0,2.539,-24.099)
 room.add(sign)
}
