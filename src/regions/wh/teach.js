import * as T from 'three'

// The campus guide is oblique to true north. Keep the four plots in its
// reference frame so the stair landings and paths meet the adjacent streets.
const pi = Math.PI, sides = [-1, 1]
const plaster = '#efe8d6', white = '#f6f5ee', stone = '#b7b3a9', sandstone = '#d7c19a'
const roof = '#797f83', metal = '#626d70', glass = '#34545c', jade = '#14574f'
const red = '#8e322d', dark = '#344246'

function plot(k, u, v, angle = 0) {
  const x = (u - 652)*1.5, z = (v - 887)*1.5, y = k.h(x,z)
  function local(a,b,yaw) {
    const s = Math.sin(yaw), c = Math.cos(yaw)
    const X = (i,j) => a + c*i + s*j, Z = (i,j) => b - s*i + c*j
    const point = ([i,h,j]) => [X(i,j), y+h, Z(i,j)]
    function box(i,h,j,w,t,d,color,r=0) {
      k.box(X(i,j), y+h, Z(i,j), w,t,d,color,yaw+r)
    }
    function block(i,j,w,d,top,base=-1.5,r=0) {
      k.block(X(i,j), Z(i,j), w,d, y+base,y+top,yaw+r)
    }
    function solid(i,h,j,w,t,d,color) {
      box(i,h,j,w,t,d,color)
      block(i,j,w,d,h+t/2,h-t/2)
    }
    function deck(i,level,j,w,t,d,color) {
      box(i,level-t/2,j,w,t,d,color)
      k.floor(X(i,j), Z(i,j), w,d, y+level,yaw)
      // A low collision volume stops a side approach from passing through
      // the plinth while allowing the player to step onto its upper edge.
      if(level>.46) block(i,j,w,d,level-.14,level-t-.12)
    }
    function cyl(i,h,j,rt,rb,t,color,n=16) {
      k.cyl(X(i,j), y+h, Z(i,j), rt,rb,t,color,n)
    }
    function beam(p,q,r,color,n=8) {
      k.beam(point(p),point(q),r,color,n)
    }
    // A single closed copper skin avoids a separate instance batch for
    // every taper, and omits the hidden horizontal faces between rings.
    function dome(i,j,profile) {
      const curve = profile.map(([h,r])=>new T.Vector2(r,h))
      const geo = new T.LatheGeometry(curve,16)
      const material = new T.MeshStandardMaterial({color:red,flatShading:true,roughness:.75})
      const mesh = new T.Mesh(geo,material)
      mesh.position.set(X(i,j),y,Z(i,j))
      mesh.castShadow = mesh.receiveShadow = true
      mesh.name='教学楼 · 棱瓣穹顶'
      k.mesh(mesh)
    }
    function windows(i,h,j,w,t,n,m,r=0,color=glass,wr=.64,hr=.64) {
      k.windows(X(i,j), y+h, Z(i,j), w,t,n,m,yaw+r,color,wr,hr)
    }
    function sign(text,i,h,j,w,t,ink,bg,r=0) {
      k.sign(text,X(i,j),y+h,Z(i,j),w,t,yaw+r,ink,bg)
    }
    function stop(title,from,to,text) { k.stop(title,point(from),point(to),text) }
    function frontPath(start,end,width) {
      k.road([[X(0,start),Z(0,start)],[X(0,end),Z(0,end)]],width,'#c8bcaa',.048)
    }
    return {box, block, solid, deck, cyl, beam, dome, windows, sign, stop, frontPath,
      frame:(i,j,r)=>local(X(i,j),Z(i,j),yaw+r)}
  }
  return local(x,z,angle)
}

// G. The two closed wings radiate from a walk-through entrance vestibule.
// Each wing has its own axes, including its rotated collision envelope.
function lectureWing(p) {
  const {box,solid,windows} = p
  solid(0,5.25,20,14,13.3,22,plaster)
  box(0,.1,20,14.22,1.75,22.17,stone)
  box(0,11.73,20,14.45,.31,22.45,white)
  box(0,11.93,20,13.9,.12,21.92,roof)
  for(const s of sides) {
    windows(s*7.07,6.18,20,20.8,10.48,6,2,s*pi/2,jade,.65,.69)
    box(7*s,6.03,20,.36,.78,22.1,white)
    box(7*s,12.25,20,.34,.65,22.16,white)
    for(let i=0;i<7;i++) {
      const z=9.6+i*20.8/6
      box(7.08*s,6.66,z,.38,12.37,.78,sandstone)
      box(7.08*s,12.92,z,.54,.18,.99,white)
    }
  }
  windows(0,3.55,31.065,12.4,4.4,4,1,0,jade,.63,.79)
  windows(0,8.65,31.065,11.45,4.7,5,1,0,jade,.72,.74)
  for(const s of sides) box(6.23*s,8.97,31.71,.56,6.29,1.68,white)
  box(0,12.18,31.26,13.83,.56,2.38,white)
  box(0,6.03,31.7,13.25,.44,1.8,white)
  box(0,6.85,32.46,12.55,.12,.17,white)
  for(let i=-9;i<=9;i++) box(.625*i,6.55,32.46,.11,.63,.12,white)
}

function centralTower(p) {
  const {box,cyl,beam,block,dome} = p
  cyl(0,14.93,0,3.88,3.88,6.45,plaster,32)
  cyl(0,18.98,0,3.55,3.55,2.49,white,32)
  for (const [h,r,t] of [[12.65,4.12,.54],[13,4.26,.15],[17.71,4.08,.24],[18,4.2,.19],[20.15,3.91,.25]]) {
    cyl(0,h,0,r,r,t,white,32)
  }
  // Arched emerald openings under a second, smaller band of oculi.
  for(let i=0;i<12;i++){
    const f=p.frame(0,0,i*pi/6)
    f.beam([0,16.05,3.73],[0,16.05,3.95],.58,jade,16)
    f.box(0,14.94,3.84,1.16,2.3,.22,jade)
    f.box(0,15.2,3.97,.077,2.81,.06,white)
    f.box(0,16.05,3.97,1.18,.08,.07,white)
    f.beam([0,19.01,3.47],[0,19.01,3.62],.55,sandstone,16)
    f.beam([0,19.01,3.59],[0,19.01,3.67],.456,jade,16)
  }
  dome(0,0,[[20.24,0],[20.24,3.88],[20.57,3.68],[21.03,3.79],[21.72,3.7],[22.36,3.39],
    [23.07,2.62],[23.74,1.43],[24.41,.57],[25.13,.14],[25.14,0]])
  beam([0,25.05,0],[0,28.28,0],.065,metal)
  cyl(0,25.22,0,.24,.24,.28,'#b19150')
  block(0,0,7.36,7.36,24.7,11.5)

  for(const s of sides){
    const x=4.83*s
    cyl(x,5.72,9.3,1.34,1.34,13.3,white)
    block(x,9.3,2.56,2.56,15.82)
    for(const h of [1.32,5.82,11.82,14.78]) cyl(x,h,9.3,1.51,1.51,.26,plaster)
    cyl(x,13.55,9.3,1.15,1.15,2.47,dark)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      box(x+1.23*Math.sin(a),13.56,9.3+1.23*Math.cos(a),.31,2.5,.32,white,a)
    }
    cyl(x,15.9,9.3,.04,1.57,2.15,red)
    beam([x,16.91,9.3],[x,17.74,9.3],.043,metal)
  }
}

// A stepped room with two banks of shared desks and three continuous aisles.
// The back landing (1.20 m) is level with the vestibule and uppermost stair.
function classroom(p) {
  const {box,deck,solid,windows,beam,sign,block,stop} = p
  const oak='#b27244', maple='#c99155', legs='#575f61', walnut='#805037'
  const pale='#dfdcd0', step='#b3a390'
  // Base, shell, second storey and raised decorative piers.
  box(0,-.8,-17.4,14,1.89,25.2,stone)
  solid(0,8.98,-17.4,14,5.96,25.2,plaster)
  solid(0,3,-29.77,14,6.05,.46,pale)
  box(0,5.93,-17.4,13.6,.18,25,pale)
  box(0,11.9,-17.4,14.6,.25,25.8,white)
  box(0,12.04,-17.4,13.8,.12,25.1,roof)
  box(0,12.32,-29.96,14.3,.64,.38,white)
  windows(0,6.3,-30.07,11.9,10.2,4,2,pi,jade,.59,.65)
  for(const s of sides){
    solid(6.8*s,3,-17.4,.4,6.1,25.2,pale)
    windows(7.07*s,6.3,-17.5,24,10.4,7,2,s*pi/2,jade,.65,.67)
    box(7.09*s,6.04,-17.45,.29,.62,25.25,white)
    box(7*s,12.32,-17.42,.34,.64,25.2,white)
    for(let i=0;i<8;i++) {
      const z=-29.5+i*24/7
      box(7.06*s,6.53,z,.37,12.62,.76,sandstone)
      box(7.06*s,12.91,z,.54,.18,.98,white)
    }
    // Acoustic wall panels, inner stepped sills and curtain drops.
    box(6.53*s,1.03,-17.45,.14,1.72,24.4,'#a97b54')
    box(6.49*s,1.92,-17.45,.22,.1,24.4,walnut)
    for(let i=0;i<7;i++){
      const z=-29.5+(i+.5)*24/7
      box(6.56*s,3.59,z,.13,3.07,2.35,'#c9dddf')
      box(6.45*s,3.59,z,.105,3.07,.066,white)
      box(6.45*s,4.61,z,.1,.077,2.35,white)
      box(6.42*s,3.57,z+1.17,.23,3.28,.49,'#859799')
    }
    solid(4.12*s,3,-5,5.76,6.02,.4,pale)
  }
  deck(0,.36,-26.91,13.4,.31,5.87,'#d7cbb7')
  deck(0,.52,-28.21,11.5,.16,2.61,maple)
  for(let i=0;i<8;i++) {
    const level=.36+.105*(i+1), z=-23.35+i*1.3
    deck(0,level,z,13.4,level-.1,1.30,i%2 ? step : '#b9aa98')
    box(0,level+.003,z-.6,1.8,.01,.056,'#f3d9a8')
    for(const s of sides){
      const x=3.3*s
      box(x,level+.764,z-.33,4.56,.075,.435,maple)
      box(x,level+.535,z-.52,4.51,.395,.055,oak)
      box(x,level+.396,z+.235,4.46,.08,.39,oak)
      for(let j=0;j<7;j++){
        box((1.38+j*.64)*s,level+.663,z+.428,.605,.485,.057,j%3?oak:'#ab663a')
      }
      for(const end of sides){
        box(x+end*2.08,level+.38,z-.33,.087,.76,.14,legs)
        box(x+end*2.08,level+.207,z+.205,.087,.42,.14,legs)
      }
      block(x,z-.021,4.56,1.045,level+.91,level-.04)
    }
  }
  deck(0,1.2,-9.4,13.4,1.09,8.4,'#c5b9ab')
  deck(0,1.2,1.69,8.5,1.64,13.78,'#d5cbbd')
  for(const s of sides){
    // Leave a 2.4 m opening between the foyer and the hall.
    box(1.31*s,2.62,-5,.195,2.91,.56,walnut)
    block(1.31*s,-5,.195,.56,4.1)
    box(2.04*s,2.55,-4.76,1.21,2.65,.115,oak)
    box(2.04*s,2.99,-4.69,.67,1.17,.052,glass)
  }
  solid(0,5,-5,3.31,2,.48,pale)
  sign('阶 梯 教 室',0,4.39,-4.714,2.16,.5,white,'#22576a')

  // Chalkboard, retractable screen with a wave diagram and multimedia desk.
  box(0,2.54,-29.42,11.75,2.97,.18,metal)
  box(0,2.54,-29.29,11.6,2.82,.094,'#184b40')
  box(0,1.08,-29.206,11.8,.091,.265,white)
  box(0,4.45,-29.21,4.5,.15,.25,white)
  box(0,3.22,-29.11,4.23,2.37,.06,'#f3f5f0')
  box(0,2.05,-29.106,4.28,.055,.081,dark)
  sign('大学物理 · 简谐波',0,3.92,-29.065,3.06,.342,'#215170')
  sign('v = λ f',-3.95,2.78,-29.22,2.11,.41,'#eee8c8')
  sign('y = A cos(ωt − kx)',3.93,2.81,-29.22,3.06,.328,'#eee8c8')
  const wave = i => [-1.77+i*3.54/44,2.95+.47*Math.sin(i*pi/11),-29.045]
  box(0,2.95,-29.059,3.81,.011,.013,'#7299a5')
  for(let i=0;i<44;i++) beam(wave(i),wave(i+1),.019,'#14749d',5)
  solid(-2.51,1,-27.58,1.57,.96,.78,walnut)
  box(-2.51,1.53,-27.58,1.78,.11,.92,maple)
  box(-2.47,1.883,-27.6,.78,.46,.085,dark)
  box(-2.47,1.883,-27.545,.703,.39,.042,'#285375')
  box(-2.47,1.637,-27.6,.077,.235,.085,metal)
  for(const s of sides) box(5.83*s,4.65,-29.31,.53,.98,.44,dark)
  box(0,5.49,-21,.056,.75,.054,metal)
  box(0,5.073,-21,.59,.218,.44,white)
  beam([.161,5.1,-21.2],[.161,5.1,-21.29],.083,glass,16)
  for(let j=0;j<6;j++){
    const z=-27+j*3.8
    box(0,5.74,z,13.32,.22,.22,'#c6c3b9')
    for(const x of [-4,0,4]){
      box(x,5.61,z,.51,.088,1.84,metal)
      box(x,5.553,z,.475,.044,1.8,'#fffef0')
    }
  }
  stop('功学楼 · 阶梯教室',[-.27,2.88,-12.7],[0,2.1,-26.3],
    '从后排沿中央过道可以走到讲台。功学楼常用于教学和报告，这间教室的排座与物理课板书为示意。')
}

function gong(p) {
  const {box,block,beam,solid,deck,windows,sign,cyl,frontPath,stop}=p
  classroom(p)
  for(const s of sides) {
    lectureWing(p.frame(0,0,s*pi/3))
    solid(6.6*s,2.44,1.84,4.7,7.12,13.28,plaster)
    box(4.193*s,1.78,1.83,.12,1.16,12.92,'#a89277')
    box(4.15*s,2.38,1.83,.17,.082,12.92,'#805037')
    box(4.16*s,3.54,1.83,.21,1.63,5.6,'#486473')
    for(let i=-2;i<=2;i++) box(4.03*s,3.51,1.83+i*1.04,.055,1.21,.85,i%2?'#bbcfce':'#f6edd1')
    windows(8.99*s,6.45,-3.15,3.08,9.52,1,2,s*pi/2,jade)
    solid(3.17*s,2.57,8.265,2.18,6.86,.52,white)
    box(2.07*s,2.3,8.56,.31,2.33,.27,sandstone)
    box(2.07*s,1.35,8.56,.48,.41,.38,stone)
  }
  solid(0,8.96,1.88,17.92,5.92,13.36,plaster)
  box(0,11.86,1.93,18.3,.28,13.63,white)
  box(0,12.07,1.88,17.83,.14,13.28,roof)
  windows(0,8.32,8.64,7.5,4.19,3,1,0,jade,.72,.84)
  box(0,5.92,9.28,8.7,.34,1.95,white)
  box(0,6.5,10.18,8.7,.89,.24,plaster)
  box(0,6.99,10.202,8.74,.11,.305,white)
  sign('功学楼',0,6.52,10.325,3.47,.656,'#97342a')
  centralTower(p)
  // Recessed archway, courser stone fascia and vestibule ceiling lights.
  const arch=t=>[2.07*Math.cos(t),3.42+1.98*Math.sin(t),8.56]
  for(let i=0;i<18;i++){
    const a=arch(i*pi/18), b=arch((i+1)*pi/18)
    const low=Math.max(a[1],b[1])
    box((a[0]+b[0])/2,(6+low)/2,8.27,a[0]-b[0]+.005,6-low,.5,white)
    beam(a,b,.161,i===8||i===9?white:sandstone)
  }
  block(0,8.27,4.22,.52,6,5.23)
  box(0,5.94,1.94,8.62,.13,13.24,'#ede6d9')
  for(const z of [-2.7,1.7,6.1]) box(0,5.81,z,2.45,.15,.65,'#fff8dd')
  deck(0,1.2,9.88,7.06,1.4,2.6,stone)
  for(let i=1;i<=7;i++){
    const z=11.18+(7.5-i)*.43
    deck(0,.15*i,z,7.1+.08*(7-i),.15*i+.12,.43,i%2 ? '#c1bbb1' : '#bcb6af')
  }
  for(const s of sides){
    for(let i=0;i<4;i++) {
      const z=11.18+i*.9
      beam([3.43*s,1.16-i*.31,z],[3.43*s,2.08-i*.31,z],.05,metal)
    }
    beam([3.43*s,2.08,11.18],[3.43*s,1.15,13.88],.06,metal)
    block(3.43*s,12.53,.14,2.82,2.1)
  }
  frontPath(14.03,45.4,8.1)
  cyl(0,.008,24,11.25,11.25,.11,'#aba8a0',48)
  cyl(0,.072,24,7.8,7.8,.028,'#d7b674',48)
  cyl(0,.091,24,7.21,7.21,.016,'#bab5a4',48)
  cyl(0,.104,24,4.15,4.15,.016,'#d4b377',32)
  cyl(0,.115,24,3.61,3.61,.012,'#b3ada4',32)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    box(5.7*Math.sin(a),.105,24+5.7*Math.cos(a),.21,.013,2.54,'#d7b674',a)
  }
  stop('功学楼 · 三翼与穹顶',[4,6.45,42],[0,9.3,4],
    '两翼之间的拱门通向阶梯教室。三翼、红色穹顶和圆形铺地依据校区航拍，尺寸为估算。')
}

// M. Two four-storey ranges around a recessed, domed central bay.
function ming(p) {
  const {box,solid,windows,sign,cyl,dome,frontPath}=p
  for(const s of sides){
    const x=19*s
    solid(x,7.88,0,24,18.16,39,white)
    box(x,.016,0,24.3,1.52,39.3,stone)
    box(x,16.96,0,24.8,.4,39.82,plaster)
    box(x,17.19,0,24.38,.13,39.38,roof)
    for(const dir of sides) {
      windows(x,8.52,dir*19.56,22.26,15.77,4,4,dir===1?0:pi,'#36515b',.82,.63)
      box(x,4.6,dir*19.61,24,.24,.31,plaster)
      box(x,16.04,dir*19.62,24,.21,.33,stone)
      for(const i of [-11.4,0,11.4]) box(x+i,8.45,dir*19.68,.64,16.68,.38,plaster)
      box(x+dir*11.91,17.45,0,.25,.55,39.43,white)
    }
    windows(31.06*s,8.52,0,37.52,15.77,7,4,s*pi/2,glass,.82,.63)
    for(const z of [-18.71,-10.32,10.32,18.71]){
      box(31.14*s,8.42,z,.39,16.59,.66,plaster)
    }
    for(let i=0;i<5;i++){
      const z=6.9*i-13.8
      box(x,17.51,z,19.5,.51,4.93,'#485c69')
      box(x,17.79,z,19.05,.08,4.61,'#304b60')
      box(x,17.84,z,19.05,.047,.09,'#abb8bf')
    }
    for(const i of [-1,0,1]) solid((5+i*1.41)*s,1.98,18.73,.42,4.25,.64,white)
  }
  solid(0,7.52,0,14,17.44,33.2,plaster)
  windows(0,8.52,-16.68,13.04,15.77,4,4,pi,glass,.71,.67)
  windows(0,10.55,16.67,12.65,11.71,4,3,0,glass,.93,.87)
  windows(0,2.13,16.69,11.62,3.8,5,1,0,jade,.91,.94)
  box(0,4.31,18.06,14.2,.51,3.4,white)
  box(0,4.44,19.81,10.88,1.2,.13,plaster)
  sign('明学楼',0,4.45,19.9,3.55,.81,red)
  box(0,16.32,0,14.34,.4,33.7,white)
  cyl(0,17.23,11,4.43,4.43,1.49,sandstone)
  cyl(0,18.03,11,4.61,4.61,.25,white)
  dome(0,11,[[18.13,0],[18.13,4.51],[18.78,4.22],[19.17,3.78],[19.83,2.82],
    [20.29,1.81],[20.72,.17],[20.73,0]])
  frontPath(17.16,42,12.04)
}

// B. The comparatively narrow humanities building is on the block north of G.
function bo(p) {
  const {box,solid,windows,sign}=p
  solid(0,7,0,54,16.24,17.5,plaster)
  box(0,.15,0,54.44,1.24,17.94,stone)
  box(0,14.77,0,54.74,.35,18.22,white)
  box(0,15.17,0,54.41,.2,17.9,roof)
  for(const s of sides) {
    windows(s*15.3,7.81,8.814,21.5,14.27,6,4,0,'#466072',.69,.58)
    windows(s*27.06,7.81,0,15.81,14.27,3,4,s*pi/2,glass,.6,.58)
    for(const j of [4.27,25.86]) box(j*s,7.6,8.82,.82,14.83,.43,sandstone)
    for(const h of [4.2,11.25]) box(0,h,8.82*s,54.28,.21,.32,white)
    box(s*3.59,7.66,9.11,.7,15.96,1.19,white)
  }
  windows(0,7.81,-8.815,51.57,14.27,12,4,pi,'#3f596b',.65,.58)
  solid(0,7.64,9.12,6.6,15.82,.97,sandstone)
  windows(0,9.5,9.67,5.46,10.56,2,3,0,glass,.88,.86)
  windows(0,1.86,9.67,5.5,3.35,3,1,0,glass,.91,.94)
  box(0,3.67,10.53,7.38,.68,2.79,white)
  sign('博学楼',0,3.7,11.949,2.96,.565,red)
}

// N faces inland. Two open courts are separated by an elevated central link.
// Positive local x points towards the north, negative local z towards the sea.
function ning(p) {
  const {box,block,solid,windows,sign,cyl,frontPath,frame}=p
  const ash='#d6d5cf', clay='#937e6d', blue='#5f879a'
  for(const s of sides) {
    const x=22.5*s
    solid(x,7.85,0,15,18.74,86,white)
    box(x,.2,0,15.32,1.53,86.32,stone)
    box(x,17.18,0,15.91,.54,86.8,ash)
    box(x,17.49,0,15.43,.17,86.44,clay)
    for(const d of sides){
      windows(x,8.67,43.07*d,13.84,16.45,3,4,d===1?0:pi,glass,.76,.62)
      box(x,17.71,42.84*d,15.41,.46,.39,white)
      box(x+7.35*d,17.71,0,.37,.46,85.32,white)
    }
    windows(30.06*s,8.7,0,83.5,16.2,9,4,s*pi/2,glass,.84,.62)
    for(const z of [-17,17]) windows(14.94*s,8.7,z,23,16.2,3,4,-s*pi/2,glass,.83,.6)
    for(let j=-4.5;j<=4.5;j++) box(30.12*s,8.42,9.28*j,.49,17,.64,ash)
    for(const h of [4.64,12.67]) box(30.17*s,h,0,.38,.27,85.76,ash)
    solid(0,8.02,36*s,30,18.26,14,ash)
    windows(0,8.69,28.93*s,28.7,16.1,4,4,s===1?pi:0,glass,.85,.64)
    box(0,17.28,36*s,30.2,.35,14.3,clay)
  }
  solid(0,10.81,0,30,12.12,8.32,ash)
  for (const s of sides) windows(0,10.82,4.24*s,29.24,11.46,3,3,s===1?0:pi,glass,.93,.79)
  box(0,17.01,0,30.58,.44,8.76,white)
  for(const x of [-10.66,10.66]) solid(x,2.4,0,.81,4.95,6.1,stone)
  // Portal and skylight over the landward facade.
  windows(0,8.67,43.12,29.8,16.11,4,4,0,glass,.931,.84)
  solid(-12,8.59,45.55,4.11,17.63,5.51,white)
  windows(-12,8.7,48.38,3.25,15.2,1,4,0,'#1c3445',.85,.86)
  for(const x of [6.9,10.42,13.94]){
    cyl(x,8.33,47.26,.55,.55,17.8,white)
    block(x,47.26,1.14,1.14,17.44)
  }
  box(0,17.22,45.51,32.1,1.13,6.37,white)
  box(0,16.6,45.31,29.63,.19,5.75,metal)
  cyl(0,17.91,41,3.7,3.7,.91,white,24)
  cyl(0,18.61,41,.25,3.61,.55,blue,24)
  box(-1.6,4.3,45.68,14.2,.94,5.93,white)
  sign('宁学楼',-1.6,4.34,48.69,4.12,.756,red)
  frontPath(43.56,69.16,15.36)
  // Sea-facing classroom bays and a raised open viewing terrace.
  windows(0,8.71,-43.1,29.5,16.07,4,4,pi,'#346378',.906,.8)
  for(let i=0;i<=4;i++){
    const y=.42+i*4.18
    box(0,y,-45.14,29.75,.28,4.62,white)
    box(0,y+.61,-47.34,29.67,.96,.16,'#7c9a9e')
    box(0,y+1.14,-47.34,29.83,.1,.19,white)
  }
  for(const x of [-14.45,-7.21,0,7.21,14.45]) solid(x,8.66,-46.97,.65,17.66,.62,white)
  block(0,-45.24,29.78,4.53,18.38)
  // Round, lower volume beside the north-west corner, with red-brown pilasters.
  solid(33.49,3.93,-21,7,9.42,20,ash)
  cyl(40.21,4.12,-29,11.94,11.94,9.77,stone,32)
  cyl(40.21,4.61,-29,12,12,7.66,'#355363',32)
  cyl(40.21,8.8,-29,12.86,12.86,.8,'#93abae',32)
  cyl(40.21,9.24,-29,12.74,12.74,.21,roof,32)
  for(let i=0;i<24;i++) {
    const f=frame(40.21,-29,i*pi/12)
    f.box(0,4.61,12,.44,7.88,.59,'#925748')
    if(i<12) f.block(0,0,23.89,3.27,9.31)
  }
}

export function build(k) {
  gong(plot(k,560,890))
  ming(plot(k,505,892))
  bo(plot(k,558,852))
  k.road([[-141,-42.86],[-141,-37.5],[-99,-37.5]],4.29,'#c8bcaa',.048)
  ning(plot(k,427,528,pi/2))
}
