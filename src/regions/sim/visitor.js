import {plots, lanes, walks} from './plan.js'

// Original public exhibition. The furniture and interior are specific to the tour.
const navy = '#193950', slate = '#345770', gold = '#e0b479', ivory = '#f6f1e7'
const oak = '#ba8657', ink = '#253b48', aqua = '#90d6d7', frost = '#e4f0ef'
const pi = Math.PI

function reception(v, x, z) {
  const {box, block, sign} = v
  // The working counter sits behind a taller fluted screen.
  box(x, .07, z, 3.94, .14, .78, ink)
  box(x, .425, z, 4.07, .59, .87, ivory)
  box(x, .75, z, 4.16, .07, .94, '#b3b0a7')
  box(x + .47, .57, z + .44, 3.15, .95, .18, oak)
  for (let i=0; i<35; i++) box(x - 1.046 + i*.089, .57, z + .548, .049, .95, .04, '#d7ad79')
  box(x + .47, 1.055, z + .35, 3.23, .065, .51, ivory)
  box(x + .47, .637, z + .588, 1.55, .4, .037, navy)
  sign('访客服务', x + .47, .64, z + .62, 1.18, .234, 0, ivory)
  // Two workstations and a rack of folded visitor guides.
  for (const dx of [-.38,1.05]) {
    box(x+dx, .806, z, .29, .042, .16, ink)
    box(x+dx, .99, z, .055, .38, .05, '#657781')
    box(x+dx, 1.16, z+.035, .59, .33, .05, ink)
    box(x+dx, 1.16, z+.065, .17, .044, .014, '#a3b2b5')
    box(x+dx, .795, z-.275, .45, .022, .14, ink)
  }
  for (let i=0; i<3; i++) {
    box(x-1.845+i*.196,.917,z+.205,.166,.26,.061,[slate,oak,'#6a998b'][i])
    box(x-1.845+i*.196,.971,z+.239,.127,.039,.008,ivory)
  }
  block(x, z+.065, 4.19, 1.105, 1.34)
}

function lounge(v, x, z) {
  const {box, block, cyl, beam, ball} = v
  for (const dz of [-1.57, 0, 1.57]) {
    box(x, .17, z+dz, .48, .34, .095, ink)
    box(x, .046, z+dz, .62, .05, .18, slate)
  }
  box(x, .297, z, .77, .135, 3.72, oak)
  for (let i=0; i<5; i++) {
    const zz = z + (i-2)*.723
    box(x+.027, .433, zz, .653, .148, .683, i%2 ? '#829ba8' : '#879fa9')
    box(x-.297, .68, zz, .14, .51, .688, '#63808e')
  }
  for (const dz of [-1.825, 1.825]) box(x, .493, z+dz, .725, .36, .088, '#b98352')
  block(x, z, .777, 3.76, .95)
  // Pair of large planters, each crown made of individual arching stems.
  for (const dz of [-2.49, 2.49]) {
    const zz = z+dz
    cyl(x,.328,zz,.31,.234,.65,'#d7cabe')
    cyl(x,.637,zz,.33,.33,.066,ivory)
    cyl(x,.67,zz,.294,.294,.018,'#544937')
    for (let i=0; i<9; i++) {
      const t = 2.4*i, r = .127 + .128*Math.cos(i*.47)
      const dx = Math.cos(t)*r, dy = Math.sin(t)*r, h = 1.12 + .085*(i%5)
      beam([x,.66,zz],[x+dx,h,zz+dy],.0125,'#546844',5)
      ball(x+dx,h,zz+dy,.104,.235,.093,['#445f42','#588157','#64875c'][i%3])
    }
    block(x, zz, .715, .715, 1.69)
  }
}

function lightRing(v, z, top) {
  const y = top - .465, r = 1.59, count = 36
  // The narrow luminous edge is exposed below the dark outer frame.
  for (let i=0; i<count; i++) {
    const t = 2*pi*i/count, x = r*Math.sin(t), zz = z + r*Math.cos(t)
    v.box(x,y,zz,.282,.113,.091,ink,t)
    v.box(x,y-.07,zz,.282,.031,.072,'#fffada',t)
    if (i%9 === 0) v.beam([x,y,zz],[x,top,zz],.013,slate,5)
  }
}

function timeline(v, x, z, w, top) {
  const {box, beam, sign} = v
  v.block(x,z+.09,w,.18,top)
  box(x,top/2,z+.045,w,top-.036,.09,navy)
  box(x,.31,z+.1,w,.62,.06,'#122f45')
  box(x,.621,z+.133,w,.014,.024,gold)
  box(x,1.635,z+.116,w-.45,.026,.045,'#94bfca')
  sign('空间环境地面模拟装置',x,2.77,z+.16,5.04,.502,0,ivory)
  const milestones = ['2015   立项','2017   开工','2019   研究院成立','2024   正式运行']
  milestones.forEach((text,i)=>{
    const dx = x + w*(i-1.5)/4
    beam([dx,1.635,z+.124],[dx,1.635,z+.169],.099,gold,16)
    beam([dx,1.635,z+.169],[dx,1.635,z+.18],.055,navy,16)
    sign(text,dx,1.221,z+.148,Math.min(w/4-.18, text.length*.177),.216,0,frost)
  })
  // A low relief rising horizon beneath the lettering, with brass stars.
  let a
  for (let i=0; i<=28; i++) {
    const t = i/28-.5, b = [x+t*w,2.006+.55*t*t,z+.108]
    if (i>0) beam(a,b,.021,aqua,5)
    a = b
    if (i%2===0) {
      const px = x+t*(w-.63), py = 2.163+.68*t*t+.115*Math.sin(i*1.6)
      beam([px,py,z+.098],[px,py,z+.115],i%6 ? .019 : .041,ivory,6)
    }
  }
}

function finishes(v, top) {
  const {box, cyl, sign} = v
  // Large pale stone modules, brass strips and a ribbed insert by the entrance.
  box(0,.01,-6.5,19.98,.02,12.98,'#d7d6cf')
  for (let i=-7; i<=7; i++) box(i*1.25,.022,-6.5,.009,.005,12.94,'#bbbbb6')
  for (let i=1; i<=10; i++) box(0,.022,-i*1.25,19.92,.005,.009,'#bbbbb6')
  for (const s of [-1,1]) {
    box(s*2.39,.025,-6.5,.04,.008,12.96,'#b4956f')
    box(s*9.926,.098,-6.5,.115,.18,12.94,'#586974')
    box(s*9.89,top-.22,-6.5,.195,.38,12.94,ivory)
    box(s*9.88,top-.408,-6.5,.148,.023,12.92,'#fffae7')
  }
  box(0,.027,-.98,3.98,.011,1.71,'#556673')
  for (let i=0; i<19; i++) box(0,.034,-.215-i*.085,3.91,.005,.036,'#445765')

  // Acoustic oak on the reception backdrop and the reading alcove.
  box(-6.48,top/2,-12.933,6.99,top-.02,.11,'#795a40')
  for (let i=0; i<48; i++) box(-9.91+.145*i,top/2,-12.832,.103,top-.04,.088,i%4===0 ? '#cb9e71' : '#c6996d')
  v.block(-6.48,-12.814,6.99,.366,top)
  box(-6.48,2.38,-12.72,5.75,1.41,.148,ivory)
  sign('哈尔滨工业大学',-6.48,2.4,-12.628,3.88,.534,0,navy)
  box(-6.48,1.868,-12.636,2.65,.029,.026,gold)
  v.block(-9.89,-5.56,.211,6.42,3.10)
  box(-9.927,1.603,-5.56,.102,2.79,6.38,'#957458')
  for (let i=0; i<31; i++) box(-9.856,1.604,-8.56+.2*i,.09,2.78,.154,'#d1ac7f')
  box(-9.797,3.041,-5.56,.27,.112,6.48,ivory)
  box(-9.766,2.978,-5.56,.141,.029,6.24,'#fffada')

  // Recessed linear lights and downlights flank the ring over the model.
  box(0,top-.06,-6.5,19.9,.11,12.92,'#ecebe7')
  for (const x of [-7.58,-4.18,4.18,7.58]) {
    box(x,top-.147,-6.51,.222,.09,11.86,'#5e6f77')
    for (let j=0; j<4; j++) box(x,top-.196,-2.085-2.95*j,.152,.036,2.776,'#fffbdf')
  }
  for (const x of [-8.71,-5.83,-2.53,0,2.53,5.83,8.71]) {
    for (const z of [-11.69,-1.27]) {
      cyl(x,top-.16,z,.151,.151,.088,'#859097',12)
      cyl(x,top-.202,z,.11,.11,.025,'#fffbe6',12)
    }
  }
  for (const x of [-7.34,-5.93,-4.52]) {
    v.beam([x,top-.11,-10.18],[x,2.68,-10.18],.014,ink,6)
    cyl(x,2.63,-10.18,.083,.237,.199,'#c89459')
    cyl(x,2.53,-10.18,.213,.213,.018,'#fffbe6')
  }
}

// Both the model and the relief map use the same positions as the walkable site.
// Raised building heights help visitors see the silhouette at eye level.
function scaleModel(v, z, buildings, streets) {
  const {box, block, sign} = v
  const scale = .0052, base = .819
  box(0,.084,z,2.38,.14,3.55,ink)
  box(0,.385,z,2.49,.47,3.68,navy)
  box(0,.633,z,2.49,.026,3.68,gold)
  box(0,.672,z,2.41,.054,3.58,'#325462')
  box(0,.74,z,2.65,.093,3.85,ivory)
  box(0,.795,z,2.57,.048,3.775,'#91ae8d')
  for (const [x0,z0,x1,z1,walk] of streets) {
    const dx = x1-x0, dz = z1-z0
    box(((x0+x1)/2-18)*scale,base+(walk ? .003 : .005),z+(z0+z1)/2*scale,
      Math.hypot(dx,dz)*scale+.02,.012,walk ? .019 : .044,walk?'#bed0ac':'#e1ddc8',Math.atan2(-dz,dx))
  }
  for (const {id,x,z:siteZ,w,d,h} of buildings) {
    const cx=(x-18)*scale, cz=z+siteZ*scale, width=w*scale, depth=d*scale, height=h*scale*1.35
    const stripe = id==='center' ? '#b78146' : '#688496'
    box(cx,base+.012,cz,width+.051,.024,depth+.051,'#c7c4b4')
    if (id==='center') {
      // The public lobby's curved corner faces the top right of the model.
      const r = 9*scale, cornerX=cx+width/2-r, cornerZ=cz-depth/2+r
      const mid = base+.024+height*.5
      box(cx-r/2,mid,cz,width-r,height,depth,ivory)
      box(cx+(width-r)/2,mid,cz+r/2,r,height,depth-r,ivory)
      v.cyl(cornerX,mid,cornerZ,r,r,height-.001,ivory,20)
      box(cx-.024,mid,cz+depth/2,.207,.022,.031,stripe)
      box(cx+.034,mid,cz-depth/2,.107,.022,.031,stripe)
      box(cx-.01,mid+height/2,cz,.103,.015,.082,frost)
      continue
    }
    box(cx,base+.024+height*.5,cz,width,height,depth,ivory)
    box(cx,base+.024+height*.59,cz,width+.006,.021,depth+.006,stripe)
    box(cx,base+.027+height,cz,width-.024,.008,depth-.024,'#d7e0df')
    const levels=Math.max(1,Math.round(h/6))
    const bays=Math.max(2,Math.round(w/9))
    for(let j=0;j<levels;j++){
      const y=base+.024+height*(j+.45)/levels
      for(let b=0;b<bays;b++){
        const dx=width*((b+.5)/bays-.5)
        for(const s of [-1,1])box(cx+dx,y,cz+s*(depth/2+.003),width*.72/bays,height*.46/levels,.008,navy)
      }
    }
    for(const s of [-1,1]){
      box(cx+s*width*.456,base+.039+height,cz,.012,.023,depth,ivory)
      box(cx,base+.041+height,cz+s*depth*.473,width,.021,.013,frost)
    }
    if (id==='hall') {
      box(cx-.22*width,base+.062+height,cz-.13*depth,width*.47,.071,depth*.64,frost)
      box(cx+.24*width,base+.053+height,cz-.16*depth,width*.42,.049,depth*.57,'#e9f2ee')
      box(cx-.22*width,base+.085+height,cz-.13*depth,width*.472,.013,depth*.647,stripe)
    }
    if (id==='power' || id==='plasma') {
      box(cx+.17*width,base+.05+height,cz-.08*depth,width*.5,.045,depth*.7,frost)
    }
  }
  for (const x of [-195,190]) for (let j=0; j<22; j++) {
    const y = .02 + (j*5%7)*.0019
    v.cyl((x-18)*scale,base+y,z+(-292+j*27)*scale,.012,.028,2*y,'#567d58',6)
  }
  for (const s of [-1,1]) {
    box(1.279*s,.838,z,.025,.071,3.78,oak)
    box(0,.838,z+1.88*s,2.54,.071,.025,oak)
  }
  for(const s of [-1,1]){
    for(const z1 of [-1.82,0,1.82])v.cyl(s*1.325,.922,z+z1,.015,.015,.309,gold,10)
    box(s*1.325,1.073,z,.034,.032,3.732,gold)
    box(s*1.289,.884,z,.016,.013,3.66,'#fce3a2')
  }
  for(const j of [-1,0,1])box(j*.8,.174,z+1.853,.685,.019,.016,aqua)
  sign('园区建筑沙盘',0,.403,z+1.862,1.17,.198,0,ivory)
  block(0,z,2.65,3.85,1.16)
}

function siteMap(v, buildings, streets) {
  const {box, sign} = v, left=-7.55, scale=.00324
  box(9.92,1.91,-6.47,.138,3.18,5.48,oak)
  box(9.816,1.91,-6.47,.081,3.074,5.37,navy)
  box(9.752,1.718,left,.051,2.243,1.694,'#4e736d')
  sign('园区导览',9.734,3.096,-6.47,1.24,.317,-pi/2,ivory)
  for (const [x0,z0,x1,z1,walk] of streets) {
    v.beam([9.716,1.718-z0*scale,left+(x0-18)*scale],
      [9.716,1.718-z1*scale,left+(x1-18)*scale],walk ? .004 : .009,walk?'#90b8a0':'#b6c8b3',5)
  }
  buildings.forEach(({x,z,w,d,color,label},i)=>{
    const y = 2.606-i*.354
    box(9.685,1.718-z*scale,left+(x-18)*scale,.078,d*scale,w*scale,color)
    if (!label) return
    box(9.728,y,-6.16,.101,.153,.153,color)
    sign(label,9.697,y,-5.921+label.length*.108,label.length*.213,.213,-pi/2,ivory)
    if (i<5) box(9.758,y-.177,-5.25,.04,.008,2.12,'#406071')
  })
  v.block(9.817,-6.47,.35,5.53,3.54)
}

export function visitor(k) {
  const floor = .15, top = 4.2
  // The door centre is (0,0) in plan. Furnishings are specified above the slab.
  const up = ([x,y,z]) => [x,y+floor,z]
  const v = {
    box: (x,y,z,...args) => k.box(x,y+floor,z,...args),
    cyl: (x,y,z,...args) => k.cyl(x,y+floor,z,...args),
    ball: (x,y,z,...args) => k.ball(x,y+floor,z,...args),
    beam: (a,b,...args) => k.beam(up(a),up(b),...args),
    sign: (text,x,y,z,...args) => k.sign(text,x,y+floor,z,...args),
    block: (x,z,w,d,h) => k.block(x,z,w,d,floor,floor+h)
  }
  const buildings = [
    ['hall', '综合环境实验楼', '#d2f3ff'], ['plasma', '等离子体实验楼', '#67b9de'],
    ['magnet', '磁环境实验楼', '#92dcc3'], ['animal', '动物培养室', '#df98a3'],
    ['power', '动力中心', '#b69bcb'], ['center', '管理中心', gold],
    ['east', '', '#9ca7ac'], ['south', '', '#9ca7ac']
  ].map(([id,label,color]) => {
    const {x,z,w,d,h,yaw} = plots[id]
    const [width,depth] = Math.abs(Math.sin(yaw))>.5 ? [d,w] : [w,d]
    return {id,label,color,x,z,w:width,d:depth,h}
  })
  const streets = [...lanes,...walks].flatMap(([w,p]) =>
    p.slice(1).map((b,i) => [...p[i],...b,w<5]))
  finishes(v,top)
  reception(v,-5.93,-10.25)
  timeline(v,3.5,-13,12.96,top)
  lounge(v,-9.202,-5.56)
  siteMap(v,buildings,streets)
  scaleModel(v,-5.93,buildings,streets)
  lightRing(v,-5.93,top)
  k.stop('管理中心 · 园区沙盘',up([.53,1.884,-1.57]),up([.19,.827,-5.9]),
    '访客厅和沙盘均为漫游原创。后墙时间线记录了从立项到正式运行的历程。')
}
