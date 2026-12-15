// The management building has one broad curved corner and two long white
// canopies. The open lobby is a purpose-built gallery for this walking tour.
const pi = Math.PI
const panel = '#e0e3e3', joint = '#b7c0c3', lip = '#eef1ef', zinc = '#a4b0b6'
const frame = '#36414a', grille = '#505e66', dark = '#27333e', glass = '#526b80'
const porch = '#b9b9b4', basalt = '#7b888e'
const roof = 18.45
const level = .15, ceiling = 4.35
const halfRoom = 10, roomDepth = 13, halfDoor = 2

// Positions along one wall, with positive offsets measured outwards.
function face(k, x, z, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const point = (u, n) => [x + c*u + s*n, z - s*u + c*n]
  function box(u, y, n, w, h, d, color) {
    const [X, Z] = point(u,n)
    k.box(X, y, Z, w, h, d, color, yaw)
  }
  function window(u, y, n, w, h, rows=1, pitch=h, tint=glass) {
    const [X, Z] = point(u,n)
    k.windows(X, y, Z, w*1.35, rows*pitch, 1, rows, yaw, tint, 1/1.35, h/pitch)
  }
  return {box, window, point, yaw}
}

function cladding(f, from, to, front, entrance, portWidth, slit) {
  const {box, window} = f
  const length = to-from, mid = (from+to)/2
  // The parapet projects beyond the panel face. Its inside edge borders
  // the recessed flat roof, so the outline also reads from above.
  box(mid,roof+.24,-.086,length,.49,.204,panel)
  box(mid,roof+.5,-.086,length+.04,.07,.29,lip)
  box(mid,roof-.08,.018,length,.055,.05,zinc)
  const rows = 12, cols = Math.round(length*rows/roof)
  function strip(u,w) {
    if (w <= 0) return
    box(u,.24,.025,w,.48,.06,basalt)
    for (let j=1; j<=3; ++j) box(u,j*roof/rows,.007,w,.021,.022,joint)
  }
  const span = portWidth/2
  strip((from+entrance-span)/2,entrance-span-from)
  strip((to+entrance+span)/2,to-entrance-span)
  for (let j=4; j<rows; ++j) box(mid,j*roof/rows,.007,length,.021,.022,joint)
  for (let i=1; i<cols; ++i) {
    const u = from+length*i/cols
    const base = Math.abs(u-entrance)<span ? ceiling : .48
    box(u,(base+roof)/2,.01,.021,roof-base,.018,joint)
  }

  // Paired storeys separated by a continuous white spandrel. Dark grilles
  // project below the glazing on the two faces visible from the bend.
  const bays = front ? 11 : 12, step = (length-2.6)/bays
  const start = from+1.3+step/2
  for (let i=0; i<bays; ++i) {
    const u = start+i*step
    const w = step*.52
    const short = Math.abs(u-entrance) < span+w*.5
    for (let row=0; row<2; ++row) {
      const base = row ? 9.65 : .68
      const skip = !row && short
      const lower = base+(skip ? 4.21 : 0), top = base+7.71
      box(u,(lower+top)/2,.048,w,top-lower,.074,frame)
      window(u,base+(skip ? 6.47 : 4.365),.144,w-.095,2.39,skip ? 1 : 2,4.21)
      if (!front) continue
      for (let j=(skip ? 1 : 0); j<2; ++j) {
        const y = base+j*4.21+.48
        box(u,y,.17,w-.06,.82,.22,grille)
        box(u,y+.39,.228,w+.005,.066,.30,zinc)
        for (let q=-1; q<=1; ++q) box(u,y+q*.196,.286,w-.16,.075,.028,dark)
      }
    }
  }
  if (slit) {
    const u = slit<0 ? from+.45 : to-.45
    for (const y of [4.535,13.505]) {
      box(u,y,.05,.42,7.71,.1,frame)
      window(u,y,.144,.33,7.53,1,7.53,dark)
    }
  }
}

function canopy(k, f, u, width, open) {
  const {box, window, point, yaw} = f
  const h = Math.round(width/2)
  box(u,3.67,1.34,width+.9,.32,2.84,lip)
  box(u,3.85,1.35,width+.59,.05,2.56,'#acb8bb')
  box(u,3.48,1.35,width+.51,.066,2.62,zinc)
  box(u,3.424,2.58,width+.51,.068,.07,frame)
  for (let i=0; i<h; ++i) {
    const x = u+width*((i+.5)/h-.5)
    box(x,3.44,1.35,.034,.024,2.51,basalt)
    box(x,3.41,1.57,.46,.05,.158,'#fff2d6')
  }
  box(u,level/2-.04,1.42,width+.96,level+.08,2.84,porch)
  k.floor(...point(u,1.42),width+.96,2.84,level,yaw)
  for (let i=1; i<=3; ++i) box(u,level+.006,2.8-i*.076,width+.73,.012,.029,basalt)
  for (let i=1; i<h; ++i) box(u+width*(i/h-.5),level+.004,1.31,.015,.008,2.62,basalt)
  // The side canopy shelters closed glazing. The front entrance is kept
  // clear through the depth of the facade and faces the tour gallery.
  const half = width/2, gap = open ? halfDoor : 0
  for (const side of [-1,1]) {
    const w = half-gap, x = u+side*(half+gap)/2
    box(x,1.78,-.079,w,3.28,.222,frame)
    window(x,1.82,.095,w-.11,3.1)
    box(x,.31,.059,w,.23,.086,basalt)
    box(x,1.23,.116,w,.079,.04,'#a4ced8')
    box(x,2.88,.12,w,.088,.07,frame)
    if (open) {
      k.block(...point(x,-.055),w,.41,-.1,ceiling,yaw)
      box(x,1.76,-.205,w-.12,3.06,.042,'#60798a')
      box(x,1.23,-.241,w,.084,.036,'#c2d7d9')
      for (let i=0; i<=5; ++i) box(x+w*(i/5-.5),1.79,-.245,.065,3.18,.082,frame)
    }
  }
  box(u,3.885,-.086,width,.93,.256,frame)
  window(u,3.915,.11,width-.1,.77)
  if (open) {
    box(u,3.18,-.086,gap*2,.52,.256,dark)
    k.block(...point(u,-.086),gap*2,.3,2.92,ceiling,yaw)
    for (const sign of [-1,1]) {
      const x = sign*(gap+.045)
      box(x,1.53,-.077,.09,2.79,.366,zinc)
      box(x+sign*.17,1.36,.19,.04,.94,.045,'#c9d3d4')
      for (const y of [.94,1.78]) box(x+sign*.17,y,.141,.04,.047,.107,zinc)
    }
    const [x,z] = point(u,.065)
    k.sign('访客展厅',x,3.165,z,1.65,.331,yaw,'#e3eff2')
    const [px,pz] = point(u,2.79)
    k.sign('管理中心',px,3.683,pz,2.03,.256,yaw,'#28435a')
  }
}

function corner(k, x, z, radius) {
  const count = 10, step = pi/2/count
  k.cyl(x,roof/2-.078,z,radius,radius,roof+.1,panel,count*4)
  // Narrow tangent strips wrap the stone joints around the quadrant.
  const length = 2*radius*Math.sin(step/2), d = radius*Math.cos(step/2)
  const outline = []
  for (let i=0; i<=count; ++i) {
    const a = -step*i
    outline.push([x+radius*Math.sin(a),z+radius*Math.cos(a)])
    if (i===count) break
    const theta = a-step/2
    const {box, point} = face(k,x,z,theta)
    box(0,.24,d+.014,length+.025,.48,.06,basalt)
    box(0,roof+.22,d-.086,length+.025,.54,.204,panel)
    box(0,roof+.5,d-.086,length+.045,.07,.29,lip)
    box(-length/2,roof/2,d+.01,.022,roof,.024,joint)
    for (let j=1; j<12; ++j) box(0,j*roof/12,d+.007,length+.01,.021,.022,joint)
    k.block(...point(0,d-.45),length+.2,1,-.1,roof+.5,theta)
  }
  return outline
}

export function center(k) {
  const hx = 32, hz = 27.5, radius = 9
  const cx = -hx+radius, cz = hz-radius, back = hz-roomDepth
  function mass(left,right,bottom,top,far,near,color=panel) {
    const x=(left+right)/2, z=(far+near)/2
    k.box(x,(top+bottom)/2,z,right-left,top-bottom,near-far,color)
    k.block(x,z,right-left,near-far,bottom,top)
  }
  mass(-hx,cx,-.12,roof,-hz,cz)
  mass(cx,-halfRoom,-.12,roof,-hz,hz)
  mass(halfRoom,hx,-.12,roof,-hz,hz)
  mass(-halfRoom,halfRoom,-.12,roof,-hz,back)
  mass(-halfRoom,halfRoom,ceiling,roof,back,hz)
  k.box(0,level/2-.04,hz-roomDepth/2,2*halfRoom,level+.08,roomDepth,porch)
  k.floor(0,hz-roomDepth/2,2*halfRoom,roomDepth,level)
  const arc = corner(k,cx,cz,radius)
  k.poly([[-hx,-hz],[hx,-hz],[hx,hz],...arc],roof+.012,'#acb8bd')

  const front = face(k,0,hz,0), side = face(k,-hx,0,-pi/2)
  cladding(front,cx,hx,true,0,2*halfRoom,-1)
  cladding(side,-hz,cz,true,2,20,1)
  cladding(face(k,0,-hz,pi),-hx,hx,false,0,0,0)
  cladding(face(k,hx,0,pi/2),-hz,hz,false,0,0,0)
  canopy(k,front,0,2*halfRoom,true)
  canopy(k,side,2,20,false)
  for (const [x,z,w,d] of [[-5,6,12,10],[4,4,6,5]]) {
    const h = w===12 ? 2.8 : 1.15
    mass(x-w/2,x+w/2,roof,roof+h,z-d/2,z+d/2)
    k.box(x,roof+h+.05,z,w+.22,.11,d+.22,zinc)
    k.box(x,roof+h+.13,z,w-.3,.06,d-.3,'#b3bfc1')
    k.box(x,roof+.24,z,w+.2,.4,d+.2,basalt)
  }
  k.stop('管理中心 · 圆角门廊',[-42,9,46],[-6,7,10],
    '圆角外墙和两翼的白色雨篷参考校方照片，楼高和开间按窗列估算。沿右侧雨篷可进入为漫游设计的访客展厅。')
}
