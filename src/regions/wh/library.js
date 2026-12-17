import * as T from 'three'

// 圆形馆舍。局部 +Z 为门前广场。所有尺寸为依据馆方照片及面积的估算。
const CX = -190.5, CZ = -648
const TAU = Math.PI * 2
const levels = [4.1, 8.85, 13.6, 18.35, 22.95]
const deck = levels[0]
const bay = TAU / 72
const white = 0xedece5, steel = 0x8e9da2, pearl = 0xd4d8d6, slate = 0x384e5c
const blue = 0x157da1, aqua = 0x5daac0, oak = 0xc4996d

export function build(k) {
  const H = k.h(CX, CZ)
  const at = (x,y,z) => [CX+x,H+y,CZ+z]
  const polar = (a,r,y) => at(r*Math.sin(a),y,r*Math.cos(a))
  const box = (x,y,z,w,h,d,c,a=0) => k.box(...at(x,y,z),w,h,d,c,a)
  const cyl = (x,y,z,r,h,c,n=16) => k.cyl(...at(x,y,z),r,r,h,c,n)
  const block = (x,z,w,d,b,t,a=0) => k.block(CX+x,CZ+z,w,d,H+b,H+t,a)
  const floor = (x,z,w,d,h,a=0) => k.floor(CX+x,CZ+z,w,d,H+h,a)

  // The bands, soffits and curved reveals share vertices along each ring.
  const positions=[], colors=[], indices=[], tint=new T.Color()
  function vertex(p,color) {
    positions.push(...p)
    tint.set(color)
    colors.push(tint.r,tint.g,tint.b)
  }
  function quad(a,b,c,d,finish) {
    const j=positions.length/3
    for (const p of [a,b,c,d]) vertex(p,finish)
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  function strip(r,y,R,Y,c,start=0,end=TAU,n=72,C=c) {
    const j = positions.length/3
    for (let i=0; i<=n; ++i) {
      const a = start+(end-start)*i/n
      vertex(polar(a,r,y),c)
      vertex(polar(a,R,Y),C)
      if (i) {
        const u=j+2*i
        indices.push(u-2,u,u+1,u-2,u+1,u-1)
      }
    }
  }
  const ring = (ri,ro,y,c) => strip(ri,y,ro,y,c)
  function trim(r,y,h,c) {
    strip(r,y-h/2,r,y+h/2,c)
  }
  // Alternate broad lightly shaded structural fins with narrow mullions.
  // The aperture in the second floor is three bays wide on each side.
  for (let i=0; i<72; ++i) {
    const a=bay*(i+.5), side=i>=3 && i<69
    function pane(radius,y,height,color) {
      const r=radius*Math.cos(bay/2)+.052
      k.windows(...polar(a,r,y),2*radius*Math.sin(bay/2),height,2,1,a,color,.954,.921)
      // A central pressure cap and a shadow gap beneath each sunshade.
      if(height>3.1){
        k.box(...polar(a,r+.103,y),.073,height-.062,.122,0xaab7be,a,9)
        k.box(...polar(a,r+.12,y+height*.31),2*radius*Math.sin(bay/2)-.08,.063,.151,0x354f60,a,9)
      }
    }
    pane(35.4,1.94,2.77,0x335264)
    if (side) pane(35.9,6.42,4.2,i%4===0?0x3e6579:0x49778b)
    pane(36.75,11.22,4.35,i%3===0?0x507987:0x3d6478)
    pane(37.6,15.92,4.35,i%5===0?0x4f7587:0x426b80)
    const b=bay*i
    if (i>=3 && i<=69) {
      k.beam(polar(b,36.16,4.08),polar(b,38.94,18.57),i%3===0?.285:.145,white,6)
    } else {
      k.beam(polar(b,37.18,9.3),polar(b,38.94,18.57),.15,white,6)
    }
    if (i%2===0) {
      const [x,y,z]=polar(b,35.42,1.76)
      k.box(x,y,z,.54,4.08,.44,pearl,b)
    }
    // A continuous plinth plus the wall beyond the walkable reading floor.
    const r=35.55
    block(r*Math.sin(a),r*Math.cos(a),3.22,.72,-2,side?23:deck-.08,a)
  }
  trim(35.4,1.15,5.55,0xb5b7b2)
  trim(35.64,.35,.76,0x929996)
  trim(35.83,3.8,.58,pearl)
  ring(35.37,36.11,3.52,0xaab5b6)
  ring(35.8,36.11,deck,pearl)

  // The floor is a disc. Overlapping narrow rectangles keep the walking
  // surface inside the wall even at the four diagonal corners.
  cyl(0,deck-.075,0,35.89,.15,0xe6e5dc,72)
  for (let j=0;j<20;j++) floor(0,0,70.6,5.6,deck,j*Math.PI/20)
  for (let j=0;j<3;j++) {
    const y=levels[j], r=35.9+j*.85
    const cut=j===0?3*bay:0
    const arc=(r0,y0,r1,y1,color,other=color) =>
      strip(r0,y0,r1,y1,color,cut,TAU-cut,cut?66:72,other)
    arc(r,y,r,y+4.75,0x588295,0xbad7d8)
    arc(r-.05,y,r-.05,y+.62,pearl)
    arc(r-.075,y+3.99,r-.075,y+4.72,white)
    for (let l=1;l<6;l++) {
      const h=y+l*.783, edge=r+.47+.139*l
      arc(r-.018,h,edge,h,0xbecacb)
      arc(edge,h-.066,edge,h+.066,white)
    }
    const edge=r+1.57
    ring(r-.03,edge,y+4.43,0xc0caca)
    trim(edge,y+4.66,.47,white)
    ring(r-.03,edge,y+4.895,pearl)
  }
  // The fifth floor retreats behind a broad terrace. Two opposing shallow
  // courts interrupt its glass band, visible from the coast in aerial views.
  const recess=a=>28.3-5.8*Math.max(0,1-(Math.cos(a)/.37)**2)**1.4
  for (let j=0;j<72;j++) {
    const a=bay*j,b=bay*(j+1),r=recess(a),R=recess(b)
    const p=(y,d=0)=>polar(a,r+d,y), q=(y,d=0)=>polar(b,R+d,y)
    quad(p(18.35),q(18.35),q(23.3),p(23.3),0x526576)
    quad(p(22.53,.39),q(22.53,.39),q(23.62,.39),p(23.62,.39),white)
    quad(p(23.62,.39),q(23.62,.39),q(23.32),p(23.32),pearl)
    quad(p(23.32),q(23.32),polar(b,7.85,23.32),polar(a,7.85,23.32),0xc5c8c0)
    const [x,y,z]=p(20.64), [X,,Z]=q(20.64), angle=Math.atan2(z-Z,X-x)
    k.windows((x+X)/2+.05*Math.sin(angle),y,(z+Z)/2+.05*Math.cos(angle),
      Math.hypot(X-x,Z-z),4.13,1,1,angle,0x345769,.962,.96)
    k.box(...polar(a,38.85,19.18),.062,1.1,.07,steel,a)
    if (j%6===0) {
      k.box(...polar(a,34.26,18.93),4.15,.59,1.44,white,a)
      k.box(...polar(a,34.26,19.41),3.94,.54,1.18,0x68804c,a)
    }
  }
  trim(38.85,19.71,.095,steel)
  trim(38.85,19.12,.062,steel)
  ring(22.38,39.17,18.67,0xd1d4ce)
  trim(39.17,18.58,.18,pearl)
  ring(7.86,8.52,23.38,white)
  box(0,23.39,-17.85,3.8,.14,19.62,0x6593a5)
  for (let j=0;j<11;j++) box(0,23.47,-8.19-1.92*j,3.85,.055,.083,pearl)

  // The broad granite stair has two runs, a resting landing and a level
  // threshold. Sample the apron separately from the flat base of the drum.
  for (const [radius,width,color] of [[36.55,2.77,0xcac6b9],[40.18,4.62,0x787c7e]]) {
    const loop=Array.from({length:49},(_,i)=>[CX+radius*Math.sin(i*TAU/48),CZ+radius*Math.cos(i*TAU/48)])
    k.road(loop,width,color,.056)
  }
  const foot = k.h(CX,CZ+50.8)-H+.08
  const rise=(deck-foot)/24, tread=.414, landing=1.064
  const stairFront=50.4, stairBack=stairFront-24*tread-landing
  k.road([[CX,CZ+37],[CX,CZ+55.1]],24.4,0xc6c5bd,.081)
  const slab=(z,d,h,top=h) => {
    box(0,(top-1.6)/2,z,19.5,top+1.6,d,0xc9c9c4)
    floor(0,z,19.5,d+.012,h)
  }
  for (let j=0;j<24;++j) {
    const h=foot+(j+1)*rise, front=stairFront-j*tread-(j>=12?landing:0)
    slab(front-tread/2,tread,h)
    box(0,h-.039,front+.009,19.52,.053,.04,0x9aa3a3)
  }
  slab(stairFront-12*tread-landing/2,landing,foot+12*rise)
  slab((stairBack+33.36)/2,stairBack-33.36,deck,deck-.014)
  floor(0,32.8,17.95,5.6,deck)
  for (const s of [-1,1]) {
    const x=s*9.71
    block(x,41.9,.45,17.22,-1.7,deck+1.05)
    box(x,1.4,36.4,.46,6.36,6.08,pearl)
    // Stepped cheeks retain the stair on both sides.
    for (let j=0;j<8;j++) {
      const z=stairFront-(j+1.5/3)*3*tread-(j>=4?landing:0)
      const h=foot+(j+1)*rise*3+.32
      box(x,(h-1.65)/2,z,.49,h+1.65,3*tread+.001,0xb3b6b1)
    }
    box(x,(foot+12*rise+.32-1.65)/2,44.9,.49,foot+12*rise+.32+1.65,landing+.024,0xb3b6b1)
    for (const a of [s*9.54,s*3.48]) {
      if (Math.abs(a)<5) block(a,44.91,.145,10.96,foot-.4,deck+1.02)
      for (let j=0;j<2;j++) {
        const z=stairFront-j*(12*tread+landing), h=foot+12*j*rise
        k.beam(at(a,h+.99,z),at(a,h+rise*12+.99,z-12*tread),.055,steel,8)
        for(let l=0;l<=12;l+=4)
          cyl(a,h+l*rise+.51,z-l*tread,.042,1.02,steel,7)
        if (!j) k.beam(at(a,h+rise*12+.99,z-12*tread),at(a,h+rise*12+.99,z-12*tread-landing),.055,steel,8)
      }
    }
    k.lamp(CX+s*12.7,CZ+49.8,5.4)
    block(s*12.7,49.8,.22,.22,-.1,5.4)
    k.tree(CX+s*18.6,CZ+42.55,6.9)
    k.tree(CX+s*24.7,CZ+36.45,7.7,'pine')

    const dx=s*9.34
    box(dx,6.3,36.3,.57,4.72,4.8,slate)
    block(dx,36.3,.59,4.8,deck,9.5)
    cyl(s*8.15,6.28,38.02,.43,4.36,white,20)
    cyl(s*8.15,4.24,38.02,.49,.285,steel)
    block(s*8.15,38.02,.92,.92,deck,8.5)
    box(s*5.87,6.27,34.66,6.5,4.34,.25,slate)
    k.windows(...at(s*5.87,6.22,34.829),6.49,4.14,4,1,0,0x3e687e,.978,.968)
    block(s*5.87,34.66,6.52,.32,deck,8.5)
    for (const x of [2.67,4.26,5.87,7.47,9.08])
      box(s*x,6.24,34.65,.115,4.25,.47,steel)
    box(s*2.69,5.39,34.97,.06,.86,.06,0xe2dfd2)
  }
  box(0,7.93,34.66,5.3,1,.29,slate)
  box(0,7.42,34.66,18.6,.15,.57,steel)
  box(0,8.53,36.65,20.12,.42,6.33,pearl)
  box(0,9.01,39.36,20.6,1.37,1.18,white)
  box(0,9.71,39.36,20.82,.095,1.29,steel)
  box(0,8.36,39.36,20.53,.1,1.21,0xc9ccc9)
  k.sign('图　书　馆',...at(0,9.04,40.01),7.15,1.15,0,0xac792f)
  k.sign('出 口',...at(0,7.91,34.48),1.75,.56,Math.PI,white)

  // Four-storey reading hall, ring galleries and the glazed roof lantern.
  for (let level=1;level<=4;level++) {
    const y=levels[level], r=12.14, R=level===4?22.5:35.94+(level-1)*.85
    ring(r,R,y-.45,white)
    trim(r,y-.235,.51,white)
    trim(r-.03,y-.094,.11,aqua)
    if (level===4) continue
    ring(r,R,y,0xe6e3db)
    trim(r+.1,y+.14,.26,0x689ba8)
    trim(r+.1,y+.96,.13,steel)
    trim(r+.1,y+.49,.07,0xaac7c9)
    trim(17.5,y+2.25,4.48,0x7d9bac)
    for (let j=0;j<32;j++) {
      const a=j*TAU/32
      k.cyl(...polar(a,r+.11,y+.52),.038,.038,1,steel,6)
      const [x,cy,z]=polar(a,17.41,y+1.64)
      k.box(x,cy,z,.13,3.29,.19,white,a)
    }
    trim(17.33,y+.35,.64,pearl)
    trim(17.33,y+3.51,1.4,white)
    trim(17.3,y+3.08,.085,blue)
  }
  strip(12.14,22.51,7.91,23.47,white)
  trim(7.94,23.22,.69,pearl)
  for (let j=0;j<4;j++) {
    const radius=7.94-1.81*j
    const height=23.51+1.86*(1-(radius/7.94)**2)
    const inner=radius-1.81
    const top=23.51+1.86*(1-(inner/7.94)**2)
    strip(radius,height,inner,top,0x94c2d5,0,TAU,48,0xe8f5f4)
    strip(radius,height-.12,radius,height+.12,white,0,TAU,48)
    for (let m=0;m<16;m++) {
      const a=m*TAU/16
      k.beam(polar(a,radius,height),polar(a,inner,top),m%3===0?.144:.078,white,6)
    }
  }
  cyl(0,25.39,0,.81,.21,pearl,24)
  for (let j=0;j<16;j++) {
    const a=(j+.5)*TAU/16, r=14.85, x=r*Math.sin(a), z=r*Math.cos(a)
    cyl(x,13.43,z,.39,18.66,white)
    cyl(x,deck+.14,z,.435,.28,steel)
    block(x,z,.83,.83,deck,22.95)
    for (const d of [16.4,24.45,31.42]) {
      k.box(...polar(a,d,8.36),.245,.09,3.37,0xfffae7,a)
    }
  }
  for (const [r,w,color] of [[1.8,.3,blue],[5.7,.11,steel],[9.2,.2,aqua],[11.3,.6,blue],[12.05,.11,steel],[17.6,.17,oak],[27.83,.1,steel]])
    ring(r,r+w,deck+.013,color)

  // Lift enclosure beside the open atrium. The modelled public route stays on 2F.
  const lx=-8.65, lz=-7.65
  cyl(lx,13.43,lz,1.58,18.66,0x53849a,24)
  for (let j=0;j<12;j++) {
    const a=TAU*j/12
    cyl(lx+1.58*Math.sin(a),13.43,lz+1.58*Math.cos(a),.068,18.66,pearl,6)
  }
  for (let j=0;j<4;j++) cyl(lx,levels[j]+.23,lz,1.72,.44,white,24)
  box(lx,deck+1.26,lz+1.49,1.78,2.52,.43,steel)
  box(lx,deck+1.19,lz+1.72,1.54,2.38,.05,pearl)
  box(lx,deck+1.19,lz+1.76,.033,2.38,.05,slate)
  block(lx,lz,3.21,3.57,deck,22.94)

  // Service desk and terminals facing the entrance.
  box(0,deck+.48,-8.32,7.4,.96,1.06,blue)
  box(0,deck+.99,-8.32,7.62,.1,1.26,white)
  box(0,deck+.14,-7.78,7.33,.12,.05,aqua)
  block(0,-8.32,7.62,1.26,deck,deck+1.5)
  for (const s of [-1,1]) {
    cyl(s*3.68,deck+.48,-8.32,.52,.96,blue)
    cyl(s*3.68,deck+.99,-8.32,.63,.1,white)
    block(s*3.68,-8.32,1.18,1.18,deck,deck+1.04)
    box(2.3*s,deck+1.2,-8.3,.09,.38,.09,steel)
    box(2.3*s,deck+1.44,-8.3,.72,.44,.085,slate)
    box(2.3*s,deck+1.44,-8.249,.62,.334,.023,blue)
    box(2.3*s,deck+1.48,-8.235,.515,.047,.009,aqua)
    for(let i=0;i<18;i++)box((1.34+i*.127)*s,deck+.55,-7.773,.062,.707,.053,oak)
    for(let i=0;i<5;i++){
      box(s*1.3,deck+1.061+.046*i,-8.16,.36,.042,.252,i%2?0xc39c61:0x435d6a)
      box(s*1.3,deck+1.061+.046*i,-8.028,.34,.031,.018,white)
    }
    for(let j=0;j<3;j++){
      const x=s*(.92+j*1.372)
      cyl(x,deck+3.593,-8.24,.012,2.094,slate)
      cyl(x,deck+2.47,-8.24,.237,.18,blue)
      cyl(x,deck+2.369,-8.24,.221,.028,0xfff3d8)
    }
  }
  k.sign('总服务台',...at(0,deck+.58,-7.752),2.08,.46,0,white)
  for (const [x,z,title] of [[6.5,-10.65,'自助借还'],[2.62,-15.8,'馆藏检索']]) {
    box(x,deck+.54,z,1.37,1.08,.87,pearl)
    box(x,deck+.94,z,1.42,.09,1.05,blue)
    box(x,deck+1.36,z,1.25,1.07,.35,slate)
    box(x,deck+1.43,z+.19,.98,.58,.055,aqua)
    box(x,deck+1.39,z+.226,.77,.1,.015,white)
    block(x,z,1.44,1.07,deck,deck+1.88)
    k.sign(title,...at(x,deck+.62,z+.45),1.11,.26,0,slate)
  }

  // Group adjacent book spines on the two faces of each real shelf. Flat
  // coloured quads keep the close-up detail out of the campus instance list.
  const binding=[0x826055,0xc89068,0xebb97f,0x82464a,0x496278,0x8caba1,0x476761,0xa9a498,0x775448,0xe6d6bd]
  function cases(angle,radius,seed) {
    const x=radius*Math.sin(angle), z=radius*Math.cos(angle), a=angle+Math.PI
    const cs=Math.cos(a), sn=Math.sin(a)
    const p=(u,v,d)=>at(x+u*cs+d*sn,deck+v,z-u*sn+d*cs)
    k.box(...p(0,1.08,0),4.34,2.16,.52,0x5e5247,a)
    block(x,z,4.46,.65,deck,deck+2.18,a)
    for (const u of [-2.18,0,2.18]) k.box(...p(u,1.1,0),.077,2.2,.64,white,a)
    for (let j=0;j<=5;j++) k.box(...p(0,.15+j*.405,0),4.39,.052,.654,white,a)
    for (let j=0;j<5;j++) {
      const bottom=.176+j*.405
      for (let m=0;m<36;m++) {
        const u=(m-18)*.118, v=u+.108
        const n=(j*31+m*7+seed*3+23)%23
        const t=bottom+.244+n*.0046
        const c=binding[(n+m+j*3)%binding.length]
        for (const d of [-.272,.272]) quad(p(u,bottom,d),p(v,bottom,d),p(v,t,d),p(u,t,d),c)
      }
    }
  }
  for (const s of [-1,1]) {
    for (let i=0;i<6;i++) cases(s*(.55+i*.42),24.8,7*i+s)
    const a=s*1.39
    k.box(...polar(a,24.8,deck+2.52),4.09,.61,.18,blue,a)
    k.sign(s===1?'B2   工具书区':'D2   中华文化书区',...polar(a,24.675,deck+2.52),3.7,.438,a+Math.PI,white)
    for (const angle of [.69,1.28,1.95,2.58]) {
      const a=s*angle, x=Math.sin(a)*19.5,z=Math.cos(a)*19.5
      const part=(u,y,v,w,h,d,c)=>box(x+u*Math.cos(a)+v*Math.sin(a),deck+y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,c,a)
      part(0,.76,0,3.64,.09,1.29,oak)
      part(0,.96,0,3.51,.35,.052,0xe5d6b7)
      part(0,1.16,0,3.61,.062,.1,white)
      for (const q of [-1,1]) {
        part(q*1.51,.38,0,.1,.76,1.16,0xb7b9b1)
        for (const t of [-1,1]) {
          part(q*.87,.236,t*.93,.37,.45,.39,0x4b5659)
          part(q*.87,.475,t*.93,.49,.09,.5,slate)
          part(q*.87,.763,t*1.151,.49,.46,.075,0x3e4547)
        }
      }
      block(x,z,3.68,2.39,deck,deck+1.19,a)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  const shell=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  shell.name='图书馆 · 弧形遮阳、回廊与采光顶'
  shell.receiveShadow=true
  k.mesh(shell)

  k.stop('图书馆正门',at(12,foot+5.25,66),at(0,9.3,34),
    '图书馆新馆于2018年6月开放，共五层。沿宽阶走上二层，正中的玻璃门通向阅览大厅。')
  k.stop('图书馆圆形中庭',at(1.03,deck+1.71,9.3),at(-1.35,12.4,-5.7),
    '抬头可看采光顶和环形回廊。二层设总服务台、工具书区和中华文化书区，桌椅与书架位置为示意。')
}
