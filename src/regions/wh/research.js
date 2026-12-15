import * as T from 'three'
import { point } from './terrain.js'

// Public exteriors, admissions foyer and ocean science exhibition.
// The plan, sources and inferred details are listed in docs/威海校区.md.
const pi = Math.PI, sides = [-1, 1]
const ivory = '#efede1', trim = '#faf9f2', stone = '#b3b3ab', glass = '#375769'
const ash = '#8a9295', blue = '#244967', frame = '#d1d7d4', paving = '#d1c6b2'

function site(k, u, v, angle = 0) {
  const [X,Z] = point([u,v]), Y = k.h(X,Z)
  const s = Math.sin(angle), c = Math.cos(angle)
  const p = (x,y,z) => [X+c*x+s*z, Y+y, Z+c*z-s*x]
  const xz = (x,z) => [X+c*x+s*z, Z+c*z-s*x]
  const box = (x,y,z,w,h,d,color,a=0) => k.box(...p(x,y,z), w,h,d,color,a+angle)
  const block = (x,z,w,d,top,lo=-1,a=0) => k.block(...xz(x,z),w,d,Y+lo,Y+top,a+angle)
  const floor = (x,z,w,d,y) => k.floor(...xz(x,z),w,d,Y+y,angle)
  const solid = (x,z,w,d,top,col,lo=-1,a=0) => {
    box(x,(top+lo)*.5,z,w,top-lo,d,col,a)
    block(x,z,w,d,top,lo,a)
  }
  const cyl = (x,y,z,r,h,col,n=32,r0=r) => k.cyl(...p(x,y,z),r,r0,h,col,n)
  const beam = (a,b,r,col) => k.beam(p(...a),p(...b),r,col,6)
  const label = (name,x,y,z,w,h,col=blue,bg='transparent',a=0) =>
    k.sign(name,...p(x,y,z),w,h,angle+a,col,bg)
  const panes = (x,y,z,w,h,cols,rows,a=0,r=.58,t=.63,col=glass) =>
    k.windows(...p(x,y,z),w,h,cols,rows,a+angle,col,r,t)
  const path = (points,w) => k.road(points.map(q=>xz(...q)),w,'#bdb5a8',.054)
  function terrace(x,z,w,d,h,col) {
    box(x,h-.16,z,w,.32,d,col)
    floor(x,z,w,d,h)
  }

  // Group the secondary windows, arched heads and fine ornament by site.
  const xyz = [], rgb = [], idx = [], ink = new T.Color()
  function quad(a,b,c,d,col,shade=1) {
    const n = xyz.length/3
    xyz.push(...p(...a),...p(...b),...p(...c),...p(...d))
    ink.set(col)
    for (const f of [shade,shade,1,1]) rgb.push(ink.r*f,ink.g*f,ink.b*f)
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish() {
    if (!xyz.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    mesh.receiveShadow = true
    mesh.name = '科研楼群 · 窗扇与线脚'
    k.mesh(mesh)
  }
  // Flat double lights for the repetitive outer and courtyard elevations.
  function lights(x,y,z,w,h,cols,rows,a=0,r=.58,t=.62) {
    const step = w/cols, rise=h/rows, da=Math.cos(a),db=Math.sin(a)
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
      const px = step*(i+.5-cols/2), py = y+rise*(j+.5-rows/2)
      const q = (m,n,d) => [x+da*(m+px)+db*d,py+n,z-db*(m+px)+da*d]
      const b=step*r/2, f=rise*t/2
      const color = ['#688392','#557787','#50707f','#486172','#738e98'][(i*3+j*i+j*4)%5]
      quad(q(-b,-f,0),q(b,-f,0),q(b,f,0),q(-b,f,0),color,.48)
      quad(q(-.045,-f,.035),q(.045,-f,.035),q(.045,f,.035),q(-.045,f,.035),frame)
      quad(q(-b,-f,.04),q(b,-f,.04),q(b,.04-f,.15),q(-b,.04-f,.15),trim)
    }
  }
  function arch(x,y,z,r,thickness,col,fill) {
    const pt=(i,R,d)=>[x+R*Math.cos(pi*i/12),y+R*Math.sin(pi*i/12),z+d]
    for(let i=0;i<12;i++){
      quad(pt(i,r,0),pt(i,r+thickness,0),pt(i+1,r+thickness,0),pt(i+1,r,0),col)
      quad(pt(i,r,0),pt(i+1,r,0),pt(i+1,r,-.12),pt(i,r,-.12),stone)
      if(fill)quad(pt(i,r,-.09),pt(i+1,r,-.09),[x,y,z-.09],[x,y,z-.09],fill)
    }
  }
  return {p,xz,box,block,solid,terrace,cyl,beam,label,panes,lights,path,quad,arch,finish}
}

function institute(k) {
  // The court faces the avenue west of the dome. Local +Z points towards it.
  const {p,xz,box,block,solid,terrace,cyl,beam,label,panes,lights,path,quad,arch,finish} =
    site(k,747,1090,-pi/2)
  const H = 23.8
  function range(x,z,w,d,top=H,a=0,lo=-1) {
    solid(x,z,w,d,top,ivory,lo,a)
    if(lo<0)box(x,.5,z,w+.14,1.5,d+.14,stone,a)
    box(x,top-.86,z,w+.44,.32,d+.44,trim,a)
    box(x,top+.07,z,w+.67,.36,d+.67,frame,a)
    box(x,top+.32,z,w-.6,.18,d-.6,ash,a)
  }
  // Enclosed rear court, recessed ground floor foyer and six-storey wings.
  range(0,-62,88,21,H,0,4.62)
  lights(0,14.48,-72.6,84,17.92,26,5,pi)
  lights(0,14.48,-51.4,46,17.92,14,5)
  // Open the court to the back lane beneath the link building.
  for(const m of sides) {
    solid(m*23.75,-62,40.5,21,4.62,ivory)
    box(m*23.75,.5,-62,40.65,1.5,21.13,stone)
    lights(m*23,3.61,-72.6,38,3.56,12,1,pi)
    lights(m*13.4,3.61,-51.4,18,3.56,5,1)
  }
  for(const z of [-71,-66,-61,-56,-52])box(0,4.53,z,4.44,.15,.41,'#fffada')
  terrace(0,-62,7.04,21.18,.13,'#bdbab1')
  path([[0,-99],[0,-41]],4.82)
  range(0,4.5,88,25,H,0,6.4)
  lights(0,15.2,-8.12,46,16.3,14,4,pi)
  solid(0,-7.55,32,.9,6.4,ivory)
  for(const m of sides) {
    range(m*33.5,-29.75,21,43.5,H-.22)
    lights(m*44.12,12.5,-32,45,21.5,13,6,m*pi/2)
    lights(m*22.9,12.5,-29,40,21.5,12,6,-m*pi/2)
    lights(m*44.12,12.5,-62,19,21.5,5,6,m*pi/2)
    lights(m*44.12,12.5,4,23,21.5,6,6,m*pi/2)
    solid(m*30,4.5,28,25,6.42,ivory)
    const a=m*.083, x=m*35, z=39.9, w=19.5, d=47.8
    const off=(l,n)=>[x+Math.cos(a)*l+Math.sin(a)*n,z-Math.sin(a)*l+Math.cos(a)*n]
    range(x,z,w,d,H+.38,a)
    for(const sign of sides) {
      const [cx,cz]=off(sign*w*.505,0)
      if(sign===m) lights(cx,12.15,cz,44,22,13,6,a+sign*pi/2,.56,.67)
      else panes(cx,12.15,cz,44,22,13,6,a+sign*pi/2,.56,.67)
    }
    const [ex,ez]=off(m*1.7,d/2+.1)
    panes(ex,12.1,ez,12.5,22,3,6,a,.6,.67)
    const [tx,tz]=off(-m*6.4,d/2+.08)
    box(tx,12.15,tz,3.8,21.7,.22,glass,a)
    for(let j=0;j<6;j++)box(tx,3.05+j*3.58,tz,4,.13,.45,frame,a)
    for(const n of [-1,1]) {
      const [fx,fz]=off(8.67*n,d/2+.13)
      box(fx,12,fz,.81,23.8,.52,trim,a)
    }
    for (const n of [-1,0,1]) {
      const [rx,rz]=off(m*1.2,12*n)
      box(rx,24.99,rz,6,1.1,4,stone,a)
      box(rx,25.61,rz,6.5,.18,4.4,frame,a)
    }
    panes(m*20.8,12.2,17.1,8.5,21.8,2,6)
    box(m*14,14.4,17.14,4.2,16,.22,glass)
    // Divide the rear court with a raised glazed bridge.
    box(m*16,3.2,-30,1.2,6.5,2.4,stone)
    block(m*16,-30,1.2,2.4,6.5)
  }
  box(0,8.2,-30,46.1,3.8,5.1,glass)
  block(0,-30,46,5.1,10.1,6.3)
  for(const z of [-32.66,-27.34]) {
    for(let x=-22;x<23;x+=4) box(x,8.2,z,.2,3.8,.22,trim)
    for(const y of [6.36,10.1])box(0,y,z,46,.37,.45,trim)
  }
  path([[-23,-41],[0,-41],[0,-20],[23,-20]],3)
  for(const m of sides)for(const z of [-41,-19])k.tree(...xz(m*12,z),6.6,'pine')

  // Drum with two clerestories, rolled cornices and a ribbed hemispheric cap.
  for(const [y,r,h,col] of [
    [24.55,12,.54,trim],[25.85,11.4,2.2,glass],[27.2,11.8,.6,ivory],
    [27.7,11.38,.46,stone],[28.82,10.35,1.9,glass],[29.98,10.85,.54,trim]
  ])cyl(0,y,5,r,h,col,56)
  for(let i=0;i<28;i++){
    const a=i*pi/14
    for(const [r,y,h] of [[11.36,25.85,2.27],[10.34,28.8,2.04]])
      box(r*Math.sin(a),y,5+r*Math.cos(a),1.08,h,.4,ivory,a)
  }
  const cap=(a,t,r)=>[r*Math.cos(t)*Math.sin(a),30.25+9.3*Math.sin(t),5+r*Math.cos(t)*Math.cos(a)]
  for(let i=0;i<64;i++) for(let j=0;j<14;j++){
    const a=i*pi/32,b=(i+1)*pi/32,t=j*pi/28,t2=(j+1)*pi/28
    quad(cap(a,t,10.28),cap(b,t,10.28),cap(b,t2,10.28),cap(a,t2,10.28),i%4?'#dce9e7':'#cededc')
    if(i%4===0)quad(cap(a,t,10.36),cap(a+.013,t,10.36),cap(a+.013,t2,10.36),cap(a,t2,10.36),'#acc6c7')
  }
  cyl(0,39.6,5,.36,.25,stone)
  for(const x of [-7,0,7]) {
    box(x,13.2,17.15,5.6,13.6,.26,glass)
    for(const y of [9.4,13.1,16.8])box(x,y,17.35,5.65,.16,.15,frame)
    arch(x,20,17.35,2.8,.34,trim,glass)
    box(x,14.42,17.47,.15,15.64,.15,frame)
  }
  for(const x of [-10.5,-3.5,3.5,10.5]){
    solid(x,17.87,1.28,1.65,23.3,trim)
    box(x,22.26,17.87,1.77,.57,2,ivory)
    box(x,1,17.87,1.69,1.25,2.02,stone)
  }
  cyl(0,5.64,17.18,13.62,.76,stone,48)
  cyl(0,6.05,17.18,13.8,.22,ivory,48)
  for(const i of [-4,-3,-2,-1,1,2,3,4]){
    const a=i*pi/9,x=12.8*Math.sin(a),z=17.18+12.8*Math.cos(a)
    cyl(x,2.8,z,.31,5.25,trim,14,.36)
    cyl(x,.56,z,.51,.5,stone,14)
    block(x,z,.8,.8,5.4)
  }
  label('研 学 楼',0,7.23,18.86,6.8,1.48,'#eed598','#294352')

  // The public walk ends at the display in the foyer.
  terrace(0,7,32,28,.32,'#dcd7ca')
  terrace(0,25.35,32,9,.31,'#c7c2b9')
  terrace(0,48.1,48,36.5,.15,paving)
  for(const m of sides) {
    solid(m*9.15,16.66,13.68,.37,4.1,glass)
    for(let x=2.36;x<16;x+=2.2)box(m*x,2.24,16.9,.13,3.85,.15,frame)
    for(const z of [1.4,10.6]) {
      solid(m*8.15,z,.76,.76,6.46,ivory)
      box(m*8.15,.85,z,.89,1.04,.89,stone)
    }
    solid(m*12.3,2,1.18,6,.86,'#907357',.32)
    box(m*12.3,1.1,2,.72,.54,5.88,'#b69067')
    box(m*7.9,.36,7,.21,.03,27,'#879499')
    for(let j=0;j<6;j++)box(m*9.2,6.25,-4+3.45*j,10,.16,.34,'#fff5ce')
    for(let j=0;j<5;j++)box(m*(9.5+3*j),.173,47,.16,.04,33,'#aea191')
    for(const z of [35,45,55,64]) {
      k.tree(...xz(m*20.8,z),6.2,'pine')
      cyl(m*20.8,.33,z,1.26,.42,stone,14)
      block(m*20.8,z,1.9,1.9,.61)
    }
  }
  solid(0,16.66,32,.39,6.4,glass,4.08)
  box(0,3.06,-6.98,28,4,.23,'#264e63')
  label('海洋工程学院    汽车工程学院    计算机科学与技术学院',0,3.52,-6.8,21.4,.95,'#f1dfab')
  for(let j=0;j<42;j++){
    const y=1.44+.54*(1+Math.sin(j*.39)+.55*Math.cos(j*.71))
    box((j-20.5)*.57,1.25+y*.31,-6.8,.22,y*.62,.05,'#6298ab')
  }
  for(const m of sides)beam([m*2.1,1.34,17.03],[m*2.1,2.33,17.03],.035,trim)
  box(0,.27,48,17,.23,22,'#a69b89')
  block(0,48,17,22,.45)
  box(0,.43,48,16.3,.15,21.3,'#62874e')
  for(const x of [-12,12])path([[x,66],[x,78],[0,84]],5)
  path([[0,84],[0,111]],5)
  k.stop('研学楼',p(-7,17,105),p(0,14.7,19),'从校门一侧看研学楼，两翼围合着门前花坛。白穹顶和柱廊参照航拍，入口大厅按报到用途布置。')
  finish()
}

function ocean(k) {
  const {p,box,block,solid,terrace,cyl,beam,label,path,quad,finish} = site(k,427,422)
  const navy='#102e4c', deep='#193d5e', ice='#70d2ec', gold='#efaf39', steel='#566c80'
  solid(0,0,61,37,18,ivory,6.45)
  solid(0,-14.5,61,8,6.46,stone)
  terrace(0,4,50,29.3,.16,navy)
  terrace(0,23,39,9.3,.15,'#bbbcbc')
  path([[0,27],[0,35]],6)
  box(0,6.34,4,50,.22,29.6,deep)
  for(const m of sides) {
    solid(m*27.5,4,6,29,6.46,stone)
    solid(m*13.9,18.16,21.26,.66,6.46,glass)
    solid(m*5.08,18.17,4.52,.42,4.15,steel)
    box(m*24.42,3.2,3.87,.23,6.18,28.6,deep)
    for(const y of [2.4,8.52,12.38,16.08]) {
      box(m*30.6,y,0,.2,2.52,34.8,glass)
      if(m>0)box(0,y,-18.62,58.4,2.55,.18,glass)
      if(y>4)box(m*19.13,y,18.62,19.92,2.55,.18,glass)
    }
    for(let i=-5;i<=5;i++)box(m*30.79,9,i*3.19,.28,17.92,.17,frame)
    for(let i=0;i<7;i++)box(m*(10+i*3.1),9,18.76,.17,17.95,.28,frame)
    for(const y of [1.32,5.22]) box(m*24.2,y,4,.25,.08,27,ice)
    solid(m*6.92,21.85,.56,.56,4.93,stone)
    for(const y of [.66,4.28])box(m*6.92,y,21.85,.72,.15,.72,trim)
    for(const z of [-8,-1,6,12,16])box(m*14,6.16,z,18,.07,.17,'#e1faff')
  }
  for(let i=-9;i<=9;i++)box(i*3.13,9,-18.8,.18,17.92,.26,frame)
  for(const m of sides) {
    box(0,5.82,18.91*m,62.12,.42,.55,trim)
    box(30.76*m,5.82,0,.61,.42,37.28,trim)
  }
  for(const y of [10.38,14.18,18.3])box(0,y,0,62.12,.42,38.39,trim)
  box(0,18.52,0,58.5,.18,34.3,ash)
  box(0,19.33,-6,16,1.58,11,ivory)
  box(0,20.18,-6,16.64,.24,11.67,ash)
  box(0,11.86,19,17.8,12.4,.46,'#31536f')
  for(let i=-4;i<=4;i++)box(i*2,11.85,19.3,.13,12.39,.2,frame)
  for(const y of [8.52,11.78,15.1])box(0,y,19.37,17.85,.13,.16,frame)
  solid(0,18.16,14.62,.72,6.45,navy,4.1)
  box(0,5.12,21,17,.61,6.04,steel)
  label('探 海 楼',0,10.39,19.54,6.64,1.56,trim)
  label('海洋探测技术博物馆',0,5.09,24.09,9.5,.66,'#daeffc',navy)

  // Dark-blue gallery and circular star ceiling from the city's museum listing.
  // Exhibits are original, simplified models for the virtual visit.
  box(0,3.22,-10.42,49,6.35,.2,navy)
  cyl(0,6.06,2,8.6,.24,ice,64)
  cyl(0,5.94,2,8.36,.08,'#10203e',64)
  for(let i=1;i<=164;i++) {
    const r=8.24*Math.sqrt(i/165),a=2.39996*i,x=r*Math.sin(a),z=2+r*Math.cos(a),e=.032+.067*(i%9)/8
    quad([x-e,5.883,z],[x,5.883,z+e*1.7],[x+e,5.883,z],[x,5.883,z-e*1.7],i%4?trim:ice)
  }
  label('从舟楫到卫星   ·   人类如何认识海洋',0,4.23,-10.24,17,1.04,'#d7f0ff')
  for(let j=0;j<90;j++) {
    const x=(j-44.5)*.51,y=1.7+.66*Math.cos(j*.46)+.41*Math.sin(j*.22)
    quad([x-.25,.23,-10.26],[x+.25,.23,-10.26],[x+.25,y,-10.26],[x-.25,y,-10.26],ice,.16)
  }
  for(const x of [-18,-9,0,9,18]) {
    const z=x===0?2:-2, r=x===0?3.5:2.56
    cyl(x,.43,z,r,.55,deep)
    cyl(x,.71,z,r,.09,ice)
    cyl(x,.79,z,r-.14,.13,steel)
    block(x,z,r*1.85,r*1.85,x===0?5.4:3.58)
  }
  // Hull with a raised bow. The sail is curved in three dimensions.
  for(const m of sides) {
    quad([-19.98,1.14,-2],[-16.21,1.14,-2],[-15.72,1.66,-2+.37*m],[-20.38,1.78,-2+.37*m],'#b57542')
    quad([-18,3.91,-2],[-18,2,-2],[-16.37,2,-2+.44*m],[-16.6,3.52,-2+.44*m],'#fbf2da')
  }
  cyl(-18,2.56,-2,.05,3.39,'#b57642',8)
  for(const m of sides)cyl(-18+m*1.25,1,-2,.14,.3,stone)
  // Oceanographic buoy, hanging globe, water column and an observation satellite.
  cyl(-9,1.31,-2,1.3,.63,gold,24,.87)
  cyl(-9,1.7,-2,1.32,.19,trim)
  for(const m of sides)beam([-9+m*.87,1.72,-2],[-9+m*.36,3.4,-2],.1,gold)
  cyl(-9,3.4,-2,.59,.19,gold)
  cyl(-9,3.71,-2,.17,.48,ice)
  k.ball(...p(0,3.21,2),1.87,1.87,1.87,'#3076a5')
  const latlon=(t,a,r)=>[r*Math.cos(t)*Math.sin(a),3.21+r*Math.sin(t),2+r*Math.cos(t)*Math.cos(a)]
  for(let i=0;i<48;i++) {
    const a=pi*i/24,b=a+pi/24
    for(let j=-6;j<=6;j++){
      const t=pi*j/14
      if(Math.sin(3*a+1.6*t)+Math.cos(6*t-a)+.65*Math.sin(7*a-4*t)>.76)
        quad(latlon(t,a,1.906),latlon(t,b,1.906),latlon(t+.22,b,1.906),latlon(t+.22,a,1.906),'#8dbca7')
      quad(latlon(t,a,1.925),latlon(t,b,1.925),latlon(t+.006,b,1.925),latlon(t+.006,a,1.925),ice)
    }
  }
  cyl(0,5.45,2,.032,.88,stone,6)
  for(let j=0;j<9;j++){
    const a=2*pi*j/9
    cyl(9+.91*Math.sin(a),2.01,-2+.91*Math.cos(a),.21,2.17,j%3?frame:'#66acc2',12)
  }
  for(const y of [1.04,3.12])cyl(9,y,-2,1.23,.13,steel)
  box(18,2.55,-2,1.22,1.17,1.01,gold)
  cyl(18,1.74,-2,.45,.5,steel,16,.31)
  cyl(18,1.15,-2,.07,.6,frame)
  for(const m of sides) {
    box(18+m*1.5,2.55,-2,1.59,1.18,.13,frame)
    for(let j=0;j<4;j++)box(18+m*(.94+.37*j),2.55,-1.92,.334,1.09,.04,'#334e80')
    box(18+m*1.5,2.56,-1.88,1.5,.03,.04,frame)
  }
  k.stop('海洋探测技术博物馆',p(5.5,1.96,12.7),p(0,3.03,1.3),'探海楼内的博物馆以海洋探测为主题。星空顶和深蓝展厅参考市科技局介绍，展品与参观路线为示意。')
  finish()
}

function park(k) {
  const {box,solid,panes,lights,label,arch,path,finish} = site(k,302,654)
  // Two limestone ranges with giant two-storey arches along the base.
  for(const z of [-14,16]) {
    const x=-32,w=56,d=18,front=z+d/2,high=31.65
    solid(x,z,w,d,high,ivory)
    box(x,3.74,z,w+.14,7.58,d+.14,'#858983')
    box(x,7.67,z,56.68,.37,d+.68,trim)
    box(x,high,z,57,.49,18.95,trim)
    box(x,high+.3,z,55,.22,17,ash)
    for(const m of sides) {
      lights(x+m*28.12,19.57,z,16,23,5,7,m*pi/2,.61,.68)
      lights(x+m*28.17,3.92,z,16,6,4,1,m*pi/2,.66,.8)
      box(x+m*13,high+1.33,z,7,2.25,6,stone)
    }
    if(z>0)panes(x,19.52,front+.12,53.35,23.21,23,7,0,.59,.67)
    else lights(x,19.52,front+.12,53.35,23.21,23,7,0,.59,.67)
    lights(x,19.52,z-9.11,53.35,23.21,23,7,pi,.59,.67)
    lights(x,3.84,z-9.15,52,6,15,1,pi,.73,.77)
    for(let i=-11;i<13;i++)box(x+(i-.5)*53.35/23,19.63,front+.22,i%4?.17:.51,23.5,.35,trim)
    for(let j=-3;j<=3;j++) {
      const px=x+j*7.63
      box(px,2.5,front+.14,4.8,4.24,.15,glass)
      arch(px,4.62,front+.31,2.4,.36,frame,glass)
      box(px,3.7,front+.37,.11,6.59,.16,frame)
      box(px,4.62,front+.37,4.8,.15,.16,frame)
      for(const m of sides)box(px+m*2.56,2.32,front+.18,.36,4.64,.25,frame)
    }
    box(x,4.34,front+1.8,7.33,.5,3.67,stone)
    if(z>0)label('哈工大威海创新创业园',x,4.36,front+3.69,7.2,.56,trim,blue)
    for(const m of sides)solid(x+m*3.44,front+3.12,.38,.38,4.33,stone)
  }
  for(const [x,z,w,d] of [[31,-26,24,12],[39,-9,13,11],[11,17,16,24]]) {
    solid(x,z,w,d,21.3,'#a96250')
    for(let i=0;i<=6;i++)box(x,.44+3.48*i,z,w+.43,.26,d+.42,trim)
    for(const m of sides) {
      lights(x,10.9,z+m*(d/2+.11),w-4,20.7,Math.floor(w/2.5),6,m<0?pi:0,.74,.66)
      lights(x+m*(w/2+.11),10.9,z,d-3,20.7,Math.floor(d/2.7),6,m*pi/2,.57,.67)
    }
    box(x,1.75,z+d/2+.22,3.7,3.2,.41,blue)
    box(x,3.47,z+d/2+1.02,4.66,.25,2.2,trim)
    box(x,21.54,z,w-.78,.13,d-.68,ash)
  }
  path([[-32,-4],[-32,1],[0,1],[26,1]],4.8)
  path([[-32,25],[-32,34],[44,34]],5.8)
  path([[-1,-40],[-1,34]],3.8)
  finish()
}

function firstSchool(k) {
  const {box,solid,panes,lights,label,terrace,path,finish} = site(k,691,842)
  solid(0,0,53,13,17.91,'#eadcc4')
  box(0,.52,0,53.2,1.27,13.2,stone)
  for(const y of [3.9,7.3,10.7,14.1,17.7])box(0,y,0,53.48,.21,13.43,trim)
  box(0,18,0,53.72,.24,13.58,trim)
  box(0,18.2,0,52.4,.24,12.5,'#8e9496')
  box(0,18.98,-1,7.2,1.7,4.4,ivory)
  lights(0,9.18,-6.59,51.2,16.83,15,5,pi,.6,.61)
  for(const m of sides) {
    panes(m*14.77,9.18,6.61,21.8,16.83,6,5)
    lights(m*26.6,9.18,0,10,16.83,2,5,m*pi/2,.47,.59)
    for(const x of [3.55,25.69])box(m*x,9,6.7,.58,17.66,.4,trim)
    solid(m*2.81,8,.35,.36,3.48,stone)
  }
  box(0,10.76,6.73,5.36,13.62,.43,glass)
  for(let i=-1;i<=1;i++)box(1.33*i,10.76,6.98,.12,13.71,.12,frame)
  for(let i=0;i<4;i++)box(0,4.18+i*3.43,7,5.54,.35,.32,trim)
  box(0,1.89,6.65,4.76,3.45,.29,glass)
  box(0,3.57,7.61,6.6,.56,2.5,stone)
  label('安学楼  A',0,3.58,8.93,4.53,.62,trim,blue)
  terrace(0,8,6.7,3,.18,'#c7c1af')
  path([[0,9],[0,11],[30,11],[30,-11]],3.3)
  finish()
}

export function build(k) {
  institute(k)
  firstSchool(k)
  park(k)
  ocean(k)
}
