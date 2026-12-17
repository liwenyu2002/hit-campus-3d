import {circle} from './animal.js'

// Exterior A. The door opens onto an original gallery, separate from the closed
// masses behind it. Distances are relative to the centre of the public footprint.
export function hall(k) {
  const w = 145, half = w / 2, front = 56.5, split = 2
  const wall = '#d7dcde', trim = '#e9ebe9', joint = '#acb5bb'
  const plinth = '#8d999f', rail = '#88979f', basalt = '#384750', steel = '#23343e'
  const blue = '#194b80', glass = ['#486374', '#537184', '#405a6b', '#607f90']
  const pi = Math.PI
  // Box with explicit limits so the arrival hall never intersects the envelope.
  function volume(x1,x2,y1,y2,z1,z2,color,solid=true) {
    const x=(x1+x2)/2, z=(z1+z2)/2
    k.box(x,(y1+y2)/2,z,x2-x1,y2-y1,z2-z1,color)
    if (solid) k.block(x,z,x2-x1,z2-z1,y1,y2)
  }
  function face(x,z,yaw=0) {
    const c=Math.cos(yaw), s=Math.sin(yaw)
    const panel=(u,y,offset,width,height,depth,color) =>
      k.box(x+c*u+s*offset,y,z-s*u+c*offset,width,height,depth,color,yaw)
    panel.glass=(u,y,width,height,count,tint)=>
      k.windows(x+c*u+s*.132,y,z-s*u+c*.132,width,height,count,1,yaw,tint,.97,.95)
    return panel
  }
  // Square metal cladding joints, with the wider bands and coping modelled in relief.
  function joints(f, span, low, top, pitch=1.83) {
    const cols=Math.round(span/pitch), rows=Math.round((top-low)/pitch)
    for (let n=1;n<cols;n++) f((n/cols-.5)*span,(low+top)/2,.003,.022,top-low,.016,joint)
    for (let i=1;i<rows;i++) f(0,low+(top-low)*i/rows,.012,span,.026,.014,joint)
  }
  function terrace(x1,x2,z1,z2,y,color) {
    const cx=(x1+x2)/2, cz=(z1+z2)/2, a=x2-x1, b=z2-z1
    k.box(cx,y+.045,cz,a-.48,.09,b-.48,color)
    for (let i=1;i<Math.round(a/6);i++) {
      k.box(x1+a*i/Math.round(a/6),y+.105,cz,.078,.032,b-.62,'#95a1a7')
    }
    for (const t of [-1,1]) {
      const fx=cx+t*(a/2-.13), fz=cz+t*(b/2-.13)
      k.box(cx,y+.36,fz,a,.72,.26,wall)
      k.box(fx,y+.36,cz,.26,.72,b-.52,wall)
      k.box(cx,y+.71,fz,a+.14,.12,.4,trim)
      k.box(fx,y+.71,cz,.4,.12,b-.4,trim)
    }
  }
  // Front stage. The skin is pulled forward 20 cm from the glass.
  const back=front-26, facade=front-.2
  volume(-half,half,-.15,19.5,split,back,wall)
  for (const d of [-1,1]) {
    const l=d<0?-half:16, r=d<0?-16:half
    volume(l,r,-.15,19.5,back,facade,wall)
    volume(l,r,-.15,.62,facade,front+.075,plinth)
    volume(l,r,.62,1.08,facade,front,wall)
  }
  volume(-16,16,7.65,19.5,back,facade,'#e3e7e8')
  volume(-half,half,14.9,19.5,facade,front,wall)
  terrace(-half,half,split,front,19.5,'#b4bec2')

  // Two stepped wings and a recessed, glazed strip form the opposite elevation.
  const left=16, right=23, upper=35.6
  volume(-half,-7,-.15,left,-front,split,'#dbe2e6')
  volume(7,half,-.15,right,-front,split,'#e3e8eb')
  volume(-7,7,-.15,15.2,-front+4,split,basalt)
  terrace(-half,-7,-front,split,left,'#8e9ba2')
  terrace(7,half,-front,split,right,'#a4aeb5')
  terrace(-7,7,-front+4,split,15.2,'#839198')
  const link=face(0,-front+4,pi)
  link(0,7.6,.04,13.95,15.2,.06,'#40586a')
  for (let i=-4;i<=4;i++) link(i*1.52,7.6,.15,.13,15.2,.22,rail)
  for (const y of [.23,3.8,7.6,11.4,14.98]) link(0,y,.27,14,.18,.12,basalt)
  for (let i=-6;i<=6;i++) k.box(i,16.3,-front+5,.19,.32,10.15,trim)
  for (const z of [-55.9,-51,-46.2]) k.box(0,16.01,z,14,.27,.25,rail)
  // High white block spans the front and rear roof levels.
  volume(-55,-1,left,upper,-15,split,wall)
  volume(-55,-1,19.5,upper,split,24,wall)
  volume(-7,-1,15.2,left,-15,split,wall)
  terrace(-55,-1,-15,24,upper,'#b3bec3')
  // Recessed service screens and rooftop vent caps, behind the coping.
  for(const [x,z,y] of [[-42,3,upper],[33,-26,right],[-30,-33,left]]){
    k.box(x,y+.92,z,14,1.6,6.3,'#9fa9ae',0,9)
    k.box(x,y+1.79,z,14.4,.15,6.55,'#c7cdd0',0,9)
    for(const dir of [-1,1])for(let i=0;i<5;i++)
      k.box(x,y+.47+i*.22,z+dir*3.23,13.2,.094,.17,'#5d6c77',0,9)
    for(let i=-1;i<=1;i++){
      k.cyl(x+3.46*i,y+2,z,1.18,1.18,.34,'#5c6872',16)
      k.cyl(x+3.46*i,y+2.21,z,.57,.99,.14,'#939fa5',16)
    }
  }

  function band(f,x,y,width,height,count,thick=0) {
    f(x,y,.049,width,height,.068,steel)
    f.glass(x,y,width-.14,height-.19,count,glass[(count+1)%4])
    for (let i=1;i<count;i++) {
      const heavy = thick && i%thick===0
      f(x+width*(i/count-.5),y,.138,heavy ? .47 : .09,height,.098,heavy?wall:basalt)
    }
    f(x,y-height/2,.18,width+.1,.128,.39,rail)
    f(x,y+height/2,.19,width+.14,.105,.48,trim)
  }
  for (const dir of [-1,1]) {
    const f=face(-28,dir===1?24:-15,dir===1?0:pi)
    joints(f,54,dir===1?19.5:16,upper)
    band(f,0,29.3,49.5,1.67,28)
    band(f,0,25.9,49.5,1.87,28,4)
    band(f,0,22.4,49.5,1.87,28,4)
    joints(face(dir===1?-1:-55,4.5,dir*pi/2),39,19.5,upper,2.25)
  }
  circle(k,-23.9,33.05,24.045,2.48)
  k.sign('空间综合环境实验楼  A',-12.31,33.03,24.145,19.26,1.84,0,blue)
  for (const dir of [-1,1]) {
    const h=dir===1?right:left
    const f=face(dir*39.75,-front,pi)
    joints(f,65.5,.57,h)
    f(0,.27,.04,65.5,.62,.12,plinth)
    const side=face(dir*half,(-front+split)/2,dir*pi/2)
    joints(side,front+split,.57,h,2.1)
    side(0,.27,.04,front+split,.62,.12,plinth)
    band(side,0,5.25,48,1.75,22,4)
    band(side,0,h-2.95,48,1.34,22,4)
    if (dir===1) {
      f(-9,10.2,.052,2.15,18.55,.08,steel)
      for (let i=0;i<5;i++) f(-9,2.82+i*3.71,.105,1.91,2.83,.061,glass[i%4])
      circle(k,28.6,20.55,-front-.045,2.16,pi)
      k.sign('空间综合环境实验楼',17.95,20.54,-front-.145,17.3,1.8,pi,blue)
      const shoulder=face(39.75,split)
      joints(shoulder,65.5,19.5,right)
      band(shoulder,0,20.85,59,1.1,29,6)
    } else {
      band(f,0,4.7,57,1.29,30,5)
      band(f,0,10.9,57,1.29,30,5)
    }
    const flank=face(dir*half,(split+facade)/2,dir*pi/2)
    joints(flank,facade-split,.62,19.5)
    flank(0,.27,.04,facade-split,.62,.12,plinth)
    k.windows(dir*(half+.07),17.57,(split+facade)/2,50,2.25,20,1,dir*pi/2,glass[2],.64,.72)
    for (const x of [-21,-13,-5,9,17,21]) {
      flank(x,7.88,.059,1.99,13.85,.098,basalt)
      for (let j=0;j<3;j++){
        const y=3.06+j*4.74
        flank.glass(x,y,1.81,3.17,1,glass[j])
        flank(x,y-1.6,.193,1.97,.115,.39,rail)
      }
    }
  }
  // Deep paired slots, a continuous clerestory and the small secondary canopy.
  const f=face(0,front)
  joints(f,w,14.9,19.5)
  k.windows(0,17.57,front+.07,141,2.28,56,1,0,glass[2],.65,.73)
  function pier(a,b) {
    volume(a,b,1.08,14.9,facade,front,wall,false)
    joints(face((a+b)/2,front),b-a,1.08,14.9)
  }
  for (const d of [-1,1]) {
    const slots=[]
    for (const center of [21.35,30.15,38.95,47.75,56.55,65.35]) {
      if (d<0 && center===47.75) slots.push([d*center,7.66])
      else for(const delta of [-1.76,1.76]) slots.push([d*center+delta,2.073])
    }
    let cursor=d<0?-half:16
    for (const [x,span] of slots.sort((a,b)=>a[0]-b[0])) {
      pier(cursor,x-span/2)
      cursor=x+span/2
      f(x,7.99,-.163,span,13.82,.072,basalt)
      for (let i=0;i<3;i++) {
        const y=3.12+i*4.78
        k.windows(x,y,front-.071,span-.09,3.19,span>4?4:1,1,0,glass[(i+(x>0?1:0))%4],.966,.971)
        f(x,y+.78,-.026,span-.08,.078,.056,steel)
        f(x,y-1.6,-.031,span,.113,.237,rail)
        if(span>4) for (let j=-1;j<=1;j++) f(x+j*1.91,y,-.06,.104,3.14,.07,steel)
      }
    }
    pier(cursor,d<0?-16:half)
    k.block(d*(half+16)/2,front-.05,half-16,.34,-.15,14.9)
  }
  f(-47.75,2.1,.102,7.86,3.9,.18,steel)
  for(let i=0;i<6;i++) f(-50.975+i*1.29,2.19,.212,1.215,3.63,.081,glass[i%4])
  f(-47.75,4.35,1.22,9.7,.36,2.62,trim)
  f(-47.75,4.48,1.22,9.33,.18,2.42,rail)
  f(-47.75,.102,1.22,9.64,.204,2.48,plinth)
  k.floor(-47.75,front+1.22,9.64,2.48,.204)
  k.block(-47.75,front+.13,7.86,.29,.12,4.05)

  // Recessed gallery window above the broad rain canopy.
  volume(-16,16,7.65,14.9,facade,front,wall,false)
  joints(f,32,7.65,14.9)
  band(f,0,11.77,27,3.36,16,4)
  f(0,12.41,.2,27,.089,.092,rail)
  f(0,4.97,1.3,33.5,.43,3.38,trim)
  f(0,5.18,1.31,33.08,.112,3.11,rail)
  f(0,4.735,1.4,32.87,.08,2.86,basalt)
  for (let i=-7;i<=7;i++) {
    f(i*2.08,4.68,1.37,.082,.054,2.75,rail)
    f(i*2.08,4.633,1.67,.106,.06,1.08,'#fff2d6')
  }
  // The head and jambs leave a clear 6.4 m by 4.2 m opening.
  volume(-16,16,4.35,7.65,front-.23,front,basalt)
  band(f,0,6.45,31.9,2.12,20)
  for (const d of [-1,1]) {
    const x=d*9.6
    volume(x-6.4,x+6.4,.15,4.35,front-.23,front,steel)
    for (let i=0;i<8;i++) {
      const fx=d*(4+i*1.6)
      f(fx,2.28,.031,1.52,3.88,.058,glass[(i+2)%4])
      f(fx,2.28,-.262,1.52,3.88,.055,'#455c6a')
      f(fx,1.37,.07,1.52,.083,.045,'#b6d2d7')
      f(fx,3.49,.07,1.52,.081,.05,basalt)
    }
    f(d*3.32,2.26,-.086,.24,4.22,.55,rail)
    f(d*3.65,1.4,.157,.068,1.33,.093,trim)
    for(const y of [.86,1.95]) f(d*3.65,y,.099,.085,.084,.173,rail)
    f(d*6.4,.23,.058,6.4,.16,.12,rail)
  }
  f(0,4.45,-.08,6.4,.2,.53,rail)
  f(0,4.98,3.012,8.35,.49,.077,blue)
  k.sign('空间科普展厅',0,4.98,front+3.073,3.53,.39,0,trim)
  // Continuous threshold, level from the forecourt to the exhibition.
  volume(-16,16,-.02,.15,back,front+2.92,'#b8c2c7',false)
  k.floor(0,front-11.54,32,28.92,.15)
  k.stop('A 座 · 空间综合环境实验楼',[-64,33,151],[0,14,24],
    '综合楼是园区最大单体。成对竖窗和左侧退台参考校方照片，楼高与窗距为估算。')
  k.stop('综合楼雨篷',[4.8,1.72,front+12],[0,2.48,front-1],
    '从白色雨篷下走进数字科普展厅。展厅陈设与入口尺度为漫游创作。')
}
