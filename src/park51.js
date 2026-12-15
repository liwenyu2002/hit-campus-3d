// Science Park. Campus GIS photographs
// https://map.hit.edu.cn/upload/photos/20240701094003417051980.jpg  (interior)
// https://map.hit.edu.cn/upload/photos/20240701094004898577267.jpg  (round end)
// https://map.hit.edu.cn/upload/photos/202407011002031049718270.jpg (metal bands)
// The lobby reconstructs the visible public space only. Its depth, door pairing,
// fixture spacing and the planting footprint are photographic estimates.
const x0=368.145756,z0=-139.889446,C=.829496301,S=.558512208
const hallName='科创大厦 · 木饰面门厅'
const wallWidth=6.364,terminalWidth=.893

export function park51(THREE,model,i,nav,winter={value:0}){
 if(i!==2||model.userData.park51)return
 const T=THREE,box=new T.BoxGeometry(),m=new T.Matrix4(),col=new T.Color()
 let seed=11157
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function row(rows,x,y,z,w,h,d,c,s,t,gain=1,tilt=0){
  m.set(c,0,-s,x,0,1,0,y,s,0,c,z,0,0,0,1)
  if(tilt)m.multiply(new T.Matrix4().makeRotationX(tilt))
  m.scale(new T.Vector3(w,h,d));col.setHex(t).multiplyScalar(gain)
  rows.push(...m.elements,col.r,col.g,col.b)
 }
 function batch(name,rows,mat,cast=false,shape=box){
  const o=new T.InstancedMesh(shape,mat,rows.length/19)
  for(let k=0;k<o.count;k++){
   o.setMatrixAt(k,m.fromArray(rows,19*k))
   o.setColorAt(k,col.fromArray(rows,19*k+16))
  }
  o.name=name;o.castShadow=cast;o.receiveShadow=true
  o.computeBoundingSphere();model.add(o)
  return o
 }
 const inside=[],outer=[],glazing=[]
 // The local frame is tangent to panels 15 and 16 (out of 39) of the curved entrance.
 const hall=(x,y,z,w,h,d,t,g=1,tilt=0)=>row(inside,x0+C*x+S*z,y,z0-S*x+C*z,w,h,d,C,-S,t,g,tilt)
 const opened=openLobby(model)
 if(opened){
  const dark=0x282629,oak=0xad7548,bronze=0x90846c,white=0xe8e6dd
  // Replace the opaque infills along the real 14 chords. Keep the original
  // jambs, crossbars, pull handles and the glazing above the canopy.
  const pane=(x,y,z,w,h,c,s)=>row(glazing,x,y,z,w,h,1,c,s,0xc5e7f3)
  const chord=k=>{
   const t=k/39,x=-17.532+11.042*(.119*t+.881*(.5-.5*Math.cos(Math.PI*t))),z=-17+41.72*t
   return [365-.224951054*x+.974370065*z,-153-.974370065*x-.224951054*z]
  }
  // Threshold, two open leaves and an overhead glazed light.
  hall(0,.047,0,2.271,.091,.56,bronze)
  hall(0,2.896,-.002,2.26,.142,.217,bronze)
  hall(0,3.774,-.002,.065,1.634,.133,bronze)
  for(const j of [-1,1]){
   pane(x0+C*j*1.04+S*.557,1.48,z0-S*j*1.04+C*.557,1.007,2.558,S,C)
   for(const z of [.059,1.071])hall(j*1.04,1.482,z,.082,2.737,.069,bronze)
   for(const y of [.179,1.345,2.766])hall(j*1.04,y,.557,.081,y===1.345?.045:.143,.98,bronze)
   hall(j*.949,1.478,.886,.035,.974,.049,0xd2bd8d)
   for(const y of [1.059,1.875])hall(j*.987,y,.886,.089,.029,.033,bronze)
  }
  // Lined room shell. End walls close against the curved facade at the edges.
  hall(0,2.377,-9.16,16.56,4.716,.154,0x453731)
  for(const j of [-1,1]){
   const edge=j<0?-.353:-.092
   hall(j*8.16,2.365,(edge-9.12)*.5,.132,4.71,9.12+edge,0x634e42)
   for(let k=0;k<9;k++){
    const d=(9.12+edge)/9,z=edge-d*(k+.5)
    hall(j*8.078,2.36,z,.076,4.594,d-.013,0x73523e,.82+noise()*.22)
    hall(j*8.03,.18,z,.031,.2,d-.013,0x3e352f)
   }
  }
  // Slotted wood panels wrapping the recessed presentation wall and the columns.
  const panels=(x,z,w,h=4.51,narrow=false)=>{
   hall(x,h/2+.09,z,w,h,.099,0x392921)
   const n=Math.ceil(w/(narrow?.084:.113)),p=w/n
   for(let j=0;j<n;j++)hall(x-w*.5+p*(j+.5),h*.5+.208,z+.071,p-.014,h-.236,.066,oak,.852+.241*noise())
   hall(x,.215,z+.067,w,.261,.098,0xaa774e)
   for(const y of [1.915,2.273,3.977])hall(x,y,z+.108,w,.048,.017,0xaf8058)
   for(let k=1;k*1.137<w-.08;k++)hall(x-w/2+1.137*k,2.318,z+.102,.042,3.976,.023,0xb17c54)
  }
  panels(-5.12,-9.032,5.846);panels(3.761,-9.032,2.158)
  for(const x of [-2.701,4.982]){
   hall(x,2.36,-8.467,.301,4.527,1.063,0x91613f)
   hall(x+Math.sign(x)*.792,1.592,-8.989,1.34,3.01,.153,0x56453b)
   hall(x+Math.sign(x)*.792,1.557,-8.86,1.166,2.914,.159,0x45505a)
  }
  panels(1.133,-7.961,7.874)
  hall(1.212,2.106,-7.784,6.459,3.061,.204,0x141516)
  hall(1.212,2.111,-7.668,wallWidth,2.968,.038,0x19171a)
  hall(1.212,.529,-7.74,6.442,.069,.169,0x272424)
  for(let k=0;k<4;k++){
   const x=5.569+.719*k
   hall(x,2.277,-8.923,.684,4.269,.064,0x34404b)
   for(const y of [1.541,3.248])hall(x,y,-8.871,.722,.056,.043,0x242a2d)
  }
  hall(-2.414,1.531,-7.818,.161,.107,.086,white)
  // Touch terminal and the pale stone desk in the left-hand bay.
  hall(-2.333,.124,-6.552,.707,.087,.493,0x545255)
  hall(-2.333,.596,-6.573,.381,.951,.191,0x797574,.94,-.122)
  hall(-2.333,1.098,-6.518,.962,.067,.537,0x95938c,1,.342)
  hall(-2.333,1.143,-6.502,terminalWidth,.023,.486,0x191a1b,1,.342)
  hall(-6.6,.153,-6.674,2.575,.122,.625,dark)
  hall(-6.6,.568,-6.674,2.772,.792,.841,0xbfb5a0)
  hall(-6.6,1,-6.674,2.837,.083,.874,0xddd8c9)
  hall(-6.218,1.136,-6.497,.345,.179,.067,0x4b8895)
  for(const x of [-3.354,6.614]){
   hall(x,2.305,-4.193,.945,4.46,.944,0x694a36)
   panels(x,-3.722,.971,4.331,true)
   hall(x,2.368,-4.682,.97,4.382,.079,0x553c2c)
   for(let k=0;k<11;k++)hall(x-.44+k*.088,2.336,-4.743,.073,4.117,.067,oak,.845+noise()*.23)
   for(const h of [.235,1.915,2.273,3.977])hall(x,h,-4.196,1.064,h===.235?.278:.055,1.17,0xb77f52)
   for(const j of [-1,1])for(let k=0;k<11;k++){
    hall(x+j*.484,2.372,-4.623+k*.088,.068,4.119,.074,oak,.81+.178*noise())
   }
  }
  // The polished stone and the wood inlay are shaded together on one surface.
  // The sill and ceiling follow the westward bend of the curtain wall.
  // Above the transoms a deep lintel closes off the unmodelled upper floor.
  hall(0,.038,-4.805,16.201,.085,8.75,0xaaa49a)
  hall(0,4.705,-4.8,16.24,.225,8.74,white)
  for(let k=9;k<23;k++){
   const [x,z]=chord(k),[u,v]=chord(k+1),w=Math.hypot(u-x,v-z)
   const a=(u-x)/w,b=(v-z)/w
   const start=k===15||k===16?2.953:.172
   pane((x+u)*.5,(start+4.598)*.5,(z+v)*.5,w-.029,4.598-start,a,b)
   row(inside,(x+u)/2+.091*b,4.695,(z+v)/2-.091*a,w-.003,.181,.188,a,b,0x484848)
   if(k!==15&&k!==16)row(inside,(x+u)/2+.067*b,.131,(z+v)/2-.067*a,w-.005,.118,.136,a,b,0x626462)
   const left=((x-x0)*C-(z-z0)*S),right=((u-x0)*C-(v-z0)*S)
   const depth=.405+Math.min((x-x0)*S+(z-z0)*C,(u-x0)*S+(v-z0)*C)
   hall((left+right)/2,.035,-.43+depth/2,right-left,.091,depth,0xa39e95)
   hall((left+right)/2,4.71,-.43+depth/2,right-left,.235,depth,white)
  }
  hall(0,4.474,-3.526,16.397,.255,2.677,dark)
  for(let n=0;n<35;n++)hall(0,4.314,-2.219-n*.0774,16.382,.084,.031,0x433d38)
  for(let j=-3;j<=3;j++)hall(j*2.485+.551,4.268,-3.568,1.212,.046,.652,white,2.5)
  for(let j=-4;j<=4;j++)for(const z of [-1.498,-5.647,-7.671]){
   hall(j*1.693,4.576,z,.167,.041,.163,0x8d8783)
   hall(j*1.693,4.553,z,.122,.028,.119,white,1.81)
  }
  const mat=new T.MeshStandardMaterial({roughness:.64,metalness:.025})
  shadeLobby(mat,standby51(T))
  batch(hallName,inside,mat)
  const panes=new T.MeshStandardMaterial({roughness:.17,metalness:.14,transparent:true,opacity:.266,depthWrite:false,side:T.DoubleSide})
  panes.forceSinglePass=true
  batch('科创大厦 · 弧形玻璃与开启门扇',glazing,panes,false,new T.PlaneGeometry()).receiveShadow=false
  if(nav)walkLobby(nav)
 }
 outside51(T,model,outer,row,noise,nav)
 const trim=new T.MeshStandardMaterial({roughness:.786,metalness:.016})
 trim.customProgramCacheKey=()=>'park-edging-51'
 trim.onBeforeCompile=program=>{
  program.uniforms.snowOnTrim51=winter
  program.fragmentShader='uniform float snowOnTrim51;\n'+program.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   float up51=dot(normal,viewMatrix[1].xyz);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.629,.684,.756),.86*snowOnTrim51*smoothstep(.7,.99,up51));
  `)
 }
 batch('和兴路 · 科创转角及园内街景',outer,trim,true)
 model.userData.park51={doors:opened,inside:inside.length/19,outer:outer.length/19}
}

// The curved lobby is stored under the adjacent wing in the original GLB.
// Bit 1 opens the middle doors. Bit 2 matches the opaque pane end elevations.
function openLobby(root){
 const door=root.children.find(q=>(q.userData.label||q.name)==='基础科研楼')
 if(!door)return 0
 let removed=0
 door.traverse(o=>{
  const g=o.geometry,p=g?.attributes.position
  if(!p||o.isInstancedMesh)return
  const ix=g.index?.array,n=ix?.length??p.count
  const cut=new Uint8Array(p.count)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)-x0,z=p.getZ(i)-z0
   if(Math.abs(x)>7.2||Math.abs(z)>5.3||p.getY(i)>4.95)continue
   const u=x*C-z*S,v=x*S+z*C
   const y=p.getY(i)
   if(Math.abs(u)<1.18&&v>-.252&&v<.337&&(Math.abs(u)<1.025||Math.abs(y-.014)>.001&&Math.abs(y-4.873)>.001))cut[i]=1
   if(u> -7.96&&u<8.102&&v>-.408&&v<.07&&(Math.abs(y-.031)<.0007||Math.abs(y-4.924)<.0007))cut[i]|=2
  }
  if(!cut.some(q=>q&1))return
  const out=[]
  for(let i=0;i<n;i+=3){
   const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2
   const shared=cut[a]&cut[b]&cut[c]
   if((shared&2)||((shared&1)&&Math.min(p.getY(a),p.getY(b),p.getY(c))<3.024))removed++
   else out.push(a,b,c)
  }
  if(out.length<n)g.setIndex(out)
 })
 return removed
}

function walkLobby(nav){
 const base=nav.level
 nav.level=(x,z)=>{
  const dx=x-x0,dz=z-z0
  if(Math.abs(dx)>14||Math.abs(dz)>14)return base(x,z)
  const u=dx*C-dz*S,v=dx*S+dz*C
  if(Math.abs(u)<.792&&v>=-.61&&v<1.62)return v>.285?101:105
  if(u< -8.28||u>8.28||v>1.41||v< -9.24)return base(x,z)
  if(v>=-.571)return Math.abs(u)<1.364||v<.328?0:base(x,z)
  if(v< -7.31||Math.abs(u)>7.709)return 0
  if((Math.abs(u+3.354)<.797||Math.abs(u-6.614)<.797)&&Math.abs(v+4.193)<.829)return 0
  if(Math.abs(u+2.333)<.809&&Math.abs(v+6.552)<.646||u< -4.882&&v< -5.898)return 0
  return 105
 }
}

// The GIS photo shows a dark display and a touch console. The idle graphic
// is illustrative. Both use the same static artwork without event details.
function standby51(T){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d')
 if(!ctx)return null
 const sky=ctx.createRadialGradient(512,194,12,512,194,560)
 sky.addColorStop(0,'#234463');sky.addColorStop(1,'#0d1d32')
 ctx.fillStyle=sky;ctx.fillRect(0,0,1024,512)
 for(let j=0;j<5;j++){
  ctx.beginPath();ctx.moveTo(-2,337+j*18)
  ctx.bezierCurveTo(308,532-j*16,671,280+j*38,1026,385-j*11)
  ctx.strokeStyle=j===1?'#8f856c':'#385875';ctx.lineWidth=2;ctx.stroke()
 }
 // Stepped silhouette of the main building above the bilingual wordmark.
 ctx.translate(512,198);ctx.lineWidth=2;ctx.strokeStyle='#c1ae85'
 ctx.beginPath()
 for(const side of [-1,1]){
  ctx.moveTo(0,-95)
  for(const [x,y] of [[0,77],[9,77],[9,67],[17,67],[17,47],[26,47],[26,28],[97,28],[97,22],[145,22],[145,0],[0,0]])
   ctx.lineTo(side*x,-y)
  for(let x=8;x<143;x+=9){
   ctx.moveTo(side*x,-5);ctx.lineTo(side*x,x<17?-60:x<26?-40:x<97?-22:-16)
  }
 }
 ctx.stroke()
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle='#ded9c8';ctx.font='bold 72px STKaiti, KaiTi, "Kaiti SC", "Songti SC", serif'
 for(const [j,glyph] of [...'哈尔滨工业大学'].entries())ctx.fillText(glyph,(j-3)*82,64)
 ctx.fillStyle='#b3c5d3';ctx.font='26px Georgia, serif'
 ctx.fillText('HARBIN INSTITUTE OF TECHNOLOGY',0,128,547)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

// The stone reflects a soft image of the light wells, and the timber courses
// are locked to the lobby axes, including when viewed from the other campus.
function shadeLobby(mat,standby){
 mat.customProgramCacheKey=()=> 'tib-lobby-51'
 mat.onBeforeCompile=s=>{
  // Use the existing box faces directly. Widths survive instance reordering
  // during culling. Box +Z faces the entrance and tilted +Y faces the user.
  s.uniforms.standby51={value:standby}
  const vars='varying vec3 hall51, display51;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float width51=length(instanceMatrix[0].xyz);
   float wall51=step(abs(width51-${wallWidth}),.0005)*max(normal.z,0.);
   float touch51=step(abs(width51-${terminalWidth}),.0005)*max(normal.y,0.);
   display51=vec3((uv-.5)*vec2(1.-.081*touch51,1.-.067*wall51)+.5,wall51+.76*touch51);
   vec3 lab51=(instanceMatrix*vec4(transformed,1.)).xyz-vec3(368.145756,0.,-139.889446);
   hall51=vec3(.8294963*lab51.x-.5585122*lab51.z,lab51.y,.5585122*lab51.x+.8294963*lab51.z);
  `)
  s.fragmentShader=vars+'uniform sampler2D standby51;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 room51=hall51.xz;
   float h51=hall51.y;
   float dist51=min(8.15-abs(room51.x),room51.y+7.91);
   float post51=length(max(abs(room51-vec2(room51.x<2.?-3.354:6.614,-4.193))-.50,vec2(0.)));
   float ambient51=clamp(.68+.056*max(0.,room51.y+5.5),.67,1.06);
   float d51=max(fwidth(room51.x),fwidth(room51.y));
   if(h51<.084&&room51.y<-.066){
    float x=room51.x,y=room51.y;
    float wood=step(-5.16,y)*step(y,-.808)*(1.-step(.0,x)*step(-3.42,y)*step(y,-2.74));
    vec2 uv=vec2(x*.535,y*5.9);
    uv.x+=fract(floor(uv.y)*.3628);
    float knot=fract(sin(dot(floor(uv),vec2(2.467,14.63)))*9147.);
    float line=min(1.-fract(uv.y),fract(uv.y));
    float grain=(sin(113.*y+3.54*sin(2.66*x+y*27.))+.43*sin(87.*y))*(1.-smoothstep(.011,.059,d51));
    vec3 plank=vec3(.356,.17,.071)*(.81+.394*knot+.065*grain-.158*(1.-smoothstep(.0,.042,line)));
    vec2 tile=abs(fract(room51/.87+.5)-.5);
    float marble=.01*sin(x*15.+y*4.+2.*cos(x*3.+y))+.004*sin(y*33.+x*7.);
    vec3 stone=vec3(.346,.335,.321)+marble-.061*(1.-smoothstep(.001,.011,min(tile.x,tile.y)));
    vec3 floor51=mix(stone,plank,wood);
    if(abs(x)<1.378&&y> -3.64&&y<-.338)floor51=vec3(.098,.107,.128);
    float desk51=length(max(abs(room51-vec2(-6.6,-6.674))-vec2(1.34,.386),vec2(.0)));
    float terminal51=length(max(abs(room51-vec2(-2.333,-6.552))-vec2(.353,.245),vec2(.0)));
    float occlusion=min(min(desk51,terminal51),min(post51,max(.0,dist51)));
    floor51*=.62+.38*smoothstep(.0,.75,occlusion);
    float shaft=smoothstep(-4.81,-4.33,y)*(1.-smoothstep(-.64,-.27,y))*
     smoothstep(.053,.147,abs(fract((x+.099*y)/1.145+.5)-.5))*
     smoothstep(.04,.113,abs(y+2.35));
    // Project the turned-back view vector towards the ceiling strip and
    // screen. This keeps the diffuse stone reflections local and inexpensive.
    vec3 dir51=(-vViewPosition)*mat3(viewMatrix);
    vec2 ray51=mat2(.8294963,.5585122,-.5585122,.8294963)*dir51.xz/max(.12,-dir51.y);
    vec2 light51=room51+ray51*4.17;
    float lum51=(1.-smoothstep(.24,.58,abs(light51.y+3.568)))*
     (1.-smoothstep(.42,.81,abs(mod(light51.x+.6915,2.485)-1.2425)))*
     (1.-smoothstep(7.91,8.25,abs(light51.x)));
    float wallH51=(y+7.65)/max(.04,-ray51.y);
    float screen51=(1.-smoothstep(3.08,3.46,abs(x+wallH51*ray51.x-1.212)))*
     (1.-smoothstep(1.31,1.83,abs(wallH51-2.025)));
    diffuseColor.rgb=floor51*(.93+shaft*.58-.157*screen51)+vec3(.178,.159,.147)*lum51;
   }
   if(h51>.31&&h51<4.274&&diffuseColor.r>.214&&diffuseColor.g<.283){
    float strip51=hall51.x+.853*hall51.z;
    float wood51=.038*sin(strip51*303.+.62*sin(h51*3.2))+.039*cos(strip51*106.+sin(h51*4.));
    diffuseColor.rgb*=1.+(1.-smoothstep(.003,.026,d51))*wood51;
   }
   if(h51>.1&&h51<4.24&&room51.y<-.2){
    diffuseColor.rgb*=.8+.2*smoothstep(.0,.62,min(h51-.09,4.44-h51));
   }
   if(diffuseColor.r>1.21)totalEmissiveRadiance+=vec3(1.99,1.88,1.69);
   else totalEmissiveRadiance+=diffuseColor.rgb*ambient51*(.44+.083*smoothstep(.0,1.4,h51));
   if(display51.z>.5)totalEmissiveRadiance+=texture2D(standby51,display51.xy).rgb*display51.z;
  `)
 }
}

// Short planting strips along the pedestrian walk stop before the
// opening between the existing trees. The gate itself already has raised beds.
function outside51(T,model,outer,row,noise,nav){
 const c=Math.cos(77.55*Math.PI/180),s=Math.sin(77.55*Math.PI/180)
 const leaves=model.getObjectByName('和兴路 · 修篱'),tips=[],beds=[]
 const strips=[[28.6,38.45,11.48,1.18],[27.3,37.44,25.35,.92],[42.35,46.24,25.1,.92]]
 for(const [a,b,v,width] of strips){
  const n=Math.ceil((b-a)/.93),d=(b-a)/n
  const pt=(u,w)=>[405.212+c*u-s*w,-297.738+s*u+c*w]
  const put=(u,y,w,l,h,t,color,g=1)=>{
   const [x,z]=pt(u,w)
   row(outer,x,y,z,l,h,t,c,s,color,g)
  }
  const mid=(a+b)/2
  beds.push([mid,v,(b-a)/2+.23,width/2+.25])
  put(mid,.047,v,b-a-.23,.094,width-.212,0x554430)
  for(let j of [-1,1]){
   put(j<0?a+.056:b-.056,.081,v,.112,.158,width,0xbcb6a8)
   for(let k=0;k<n;k++)put(a+(k+.5)*d,.079,v+j*(width/2-.057),d-.009,.154,.114,0xc4bfb2,.906+.115*noise())
  }
  for(let j=0;j<n*2;j++){
   const center=a+.157+(j+.5)*(b-a-.314)/(2*n)
   const h=.337+.036*Math.sin(center*1.23)+noise()*.052
   put(center,.096+h/2,v,(b-a-.314)/(2*n)-.004,h,width-.394,0x45582b,.8+noise()*.29)
  }
  if(!leaves)continue
  for(let u=a+.28;u<b-.19;u+=.247){
   const top=.483+.036*Math.sin(u*1.23)+noise()*.057
   for(let j=-2;j<=2;j++){
    if(width<1&&j===0)continue
    const [x,z]=pt(u+noise()*.105,v+j*(width-.42)*.25+(noise()-.5)*.104)
    const y=top-(Math.abs(j)===2?.106:.019)+noise()*.063
    tips.push([x,y,z,.785+noise()*.378,.624+noise()*.474])
   }
  }
 }
 if(tips.length){
  // This material already responds to the common winter uniform.
  const shrub=new T.InstancedMesh(leaves.geometry,leaves.material,tips.length)
  const m=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color(0xb1c996)
  for(let j=0;j<tips.length;j++){
   const [x,y,z,w,t]=tips[j]
   shrub.setMatrixAt(j,m.makeRotationY(noise()*6.283).scale(scale.set(w,1.07*w,w)).setPosition(x,y,z))
   shrub.setColorAt(j,color.setRGB(t*.651,t*.792,t*.458))
  }
  shrub.name='和兴路 · 科创大厦前场绿篱'
  shrub.receiveShadow=true;shrub.computeBoundingSphere();model.add(shrub)
 }
 if(!nav)return
 const prior=nav.level
 nav.level=(x,z)=>{
  const X=x-405.212,Z=z+297.738
  if(X> -22&&X<4&&Z>23&&Z<60){
   const u=X*c+Z*s,v=Z*c-X*s
   for(const [a,b,w,d] of beds)if(Math.abs(u-a)<w&&Math.abs(v-b)<d)return 0
  }
  return prior(x,z)
 }
}

// Shader coordinates remain in campus metres when the districts are linked.
// The joint grid follows the mapped 6 m plaza grid. No separate ground mesh.
export const parkPaving51=`
 if(!water && place.x>327. && place.x<431. && place.z> -290. && place.z< -79.){
  vec2 q51=mat2(-.22495105,.97437006,-.97437006,-.22495105)*(place.xz-vec2(365.,-153.));
  vec2 radial51=q51-vec2(57.664,34.54);
  float r51=length(radial51);
  float apex51=rect30(q51-vec2(-37.25,17.135),vec2(24.25,34.135),.24);
  float court51=rect30(q51-vec2(-13.04,3.89),vec2(6.94,20.86),.12);
  float turn51=rect30(q51-vec2(66.8,40.61),vec2(17.38,23.5),.25)*(1.-smoothstep(25.72,26.08,r51));
  float extent51=max(turn51,max(apex51,court51));
  if(extent51>0.){
   vec2 p51=q51+vec2(59.,15.);
   float grid51=min(abs(mod(p51.x+3.,6.)-3.),abs(mod(p51.y+3.,6.)-3.));
   if(turn51>0.){
    float angle51=atan(radial51.y,radial51.x);
    grid51=min(abs(mod(angle51+.776,.316)-.158)*r51,abs(r51-22.41));
    p51=vec2(angle51*21.,r51);
   }
   float stain51;
   float seam51=joint30(p51,vec2(.664,.5),.0,.0046,px30,stain51);
   float band51=band30(grid51,.103,aa30);
   float trim51=band30(grid51-.121,.012,aa30)*min(1.,.015/aa30);
   float shade51=.903+.127*stain51+.145*broad27+.195*sharp27*dust27-.267*seam51-.295*trim51;
   vec3 slab51=mix(vec3(.422,.412,.389),vec3(.287,.291,.298),band51)*shade51;
   diffuseColor.rgb=mix(diffuseColor.rgb,slab51,extent51);
   rd30*=1.-extent51;sod30*=1.-extent51;
   roughnessFactor=mix(roughnessFactor,.678+.112*stain51+.062*seam51,extent51);
   bump=mix(bump,(grit27.rg-.5)*.312,extent51);
   microAO=mix(microAO,.962+.067*dust27,extent51);
  }
  // Inner access road behind the red wing and its adjacent brick walk.
  if(U27>12. && U27<62. && V27>8.5 && V27<47.6){
   vec2 near51=vec2(1.e8,0.);
   segment31(area27,vec2(10.31,13.972),vec2(25.574,20.286),0.,near51);
   segment31(area27,vec2(25.574,20.286),vec2(52.271,19.461),16.519,near51);
   segment31(area27,vec2(52.271,19.461),vec2(57.098,25.345),43.229,near51);
   segment31(area27,vec2(57.098,25.345),vec2(54.79,36.481),50.84,near51);
   segment31(area27,vec2(54.79,36.481),vec2(51.83,47.91),62.213,near51);
   float d51=sqrt(near51.x),along51=near51.y;
   // The side lane meets the inside curve near the crown of the lawn.
   // Keep this mouth open through the paving to the mapped asphalt.
   float spur51=length(vec2((U27-53.14)*.75,max(V27-19.86,0.)));
   d51=min(d51,spur51);
   float length51=smoothstep(2.,7.,along51)*(1.-smoothstep(66.,73.,along51));
   float visible51=(1.-smoothstep(4.61,4.92,d51))*length51*smoothstep(8.6,13.,V27);
   float channel51=1.-smoothstep(.04,.392,abs(d51-2.687));
   float tyre51=band30(d51-1.48,.293,.272);
   float kerb51=band30(d51-2.79,.085,aa30);
   float road51=1.-smoothstep(2.699-aa30,2.699+aa30,d51);
   float tint51;
   float joint51=joint30(vec2(along51,d51),vec2(.396,.198),.5,.0036,px30,tint51);
   vec3 walkway51=vec3(.352,.323,.29)*(.964+.17*tint51+.145*broad27+.213*dust27*sharp27-.352*joint51);
   vec3 inn51=finished30(vec3(.112,.119,.127),sharp27,broad27,dust27,channel51,tyre51);
   vec3 edging51=vec3(.474,.458,.428)*(.98+.162*dust27-.29*band30(mod(along51,.93)-.465,.009,aa30)*min(1.,.01/aa30));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(walkway51,inn51,road51),edging51,kerb51),visible51);
   rd30=mix(rd30,road51,visible51);sod30*=1.-visible51;
   microAO=mix(microAO,.957+.064*dust27,visible51);
   bump=mix(bump,(grit27.rg-.5)*.53,visible51);
   roughnessFactor=mix(roughnessFactor,.768+.101*dust27-.077*tyre51,visible51);
  }
 }
`
