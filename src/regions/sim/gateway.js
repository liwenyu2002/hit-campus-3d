// The visitor forecourt is an interpretation. Its lettering follows HIT's
// public address and project name. The central 11 m street is laid by index.
const blue = '#164678'
const stone = '#e0e0d9'
const bronze = '#a77746'
const slate = '#47545b'
const tau = 2 * Math.PI

function forecourt(k, side) {
  // A brick shoulder and a level, jointed apron on either side of the street.
  const pad = (x,z,w,d,y,c) => k.poly([
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]
  ], y, c)
  const x = 14.25 * side
  pad(x,5.5,17.5,29,.079,'#c7c3bb')
  k.floor(x,5.5,17.5,29,.08)
  pad(side*7.1,5.5,2.9,29,.086,'#a27162')
  for (const edge of [5.65,8.58,22.58]) pad(side*edge,5.5,.23,29,.096,'#858884')
  for (const z of [-8.75,19.75]) pad(side*15.65,z,13.66,.25,.092,'#8e918c')
  for (let j=0;j<14;j++) {
    pad(x,2*j-7.5,17.5,.029,.103,'#a19990')
    pad(side*7.15,2*j-8.5,2.62,.023,.099,'#936454')
  }
  for (let j=0;j<9;j++) pad(side*(9.5+1.5*j),5.5,.024,29,.093,'#a59f99')
  // Simple, flush guides lead past the raised beds.
  for (const edge of [6.9,7,7.1]) pad(side*edge,5.5,.04,29,.109,'#d7ad72')
  for (const z of [-6.4,16.3]) {
    const tx = side*21
    k.box(tx,.148,z,2.8,.15,2.8,'#92948b')
    k.box(tx,.219,z,2.56,.045,2.56,'#66513b')
    k.tree(tx,z, z>0 ? 6.2 : 7.7, z>0 ? 'leaf' : 'pine')
    k.block(tx,z,.47,.47,-.1,4.2)
    for (let i=0;i<10;i++){
      const a=i*tau/10
      k.ball(tx+Math.cos(a)*.94,.37,z+Math.sin(a)*.94,
        .4,.24+.09*Math.sin(1.7*i),.43,i%2 ? '#6d8749':'#506a3e')
    }
    const lx = side*9.42
    k.lamp(lx,z,4.8)
    k.block(lx,z,.2,.2,0,4.8)
  }
}

function nameWall(k) {
  const x=-15.6, z=2.2
  // Different setbacks for the stone plinth, facing and top course.
  k.box(x,.25,z,12.76,.39,1.58,slate)
  k.box(x,.46,z,12.55,.09,1.47,'#89969b')
  k.box(x,1.48,z,12.33,1.98,.97,'#8a9499')
  k.box(x,2.52,z,12.53,.1,1.15,stone)
  k.block(x,z,12.76,1.58,0,2.57)
  const facing=['#dbdedb','#e3e3df','#dbdedc','#dedfdc']
  for (const side of [-1,1]) {
    for(let i=0;i<10;i++) for(let j=0;j<2;j++) {
      k.box(x+(i-4.5)*1.234,.986+j*.988,z+side*.519,1.222,.973,.082,
        facing[(5*i+2*j)%4])
    }
    k.box(x,.63,z+side*.564,12.32,.031,.023,bronze)
  }

  // A relief medallion. The orbit and disc are newly drawn for this scene.
  const mx=x-4.94
  for (const [front,r,c] of [[.633,.822,slate],[.667,.79,blue],[.687,.704,stone],[.714,.67,blue]]) {
    k.beam([mx,1.51,z+.556],[mx,1.51,z+front],r,c,36)
  }
  k.beam([mx-.045,1.61,z+.711],[mx-.045,1.61,z+.742],.255,'#86b3d2',24)
  function oval(t) {
    return [mx+.516*Math.cos(t)-.049*Math.sin(t),
      1.615+.207*Math.cos(t)+.12*Math.sin(t),z+.759]
  }
  for (let i=0;i<24;i++) k.beam(oval(i*tau/24),oval((i+1)*tau/24),.023,stone,6)
  k.ball(mx+.432,1.878,z+.765,.044,.044,.034,'#f3c779')
  k.sign('SESRI',mx,1.16,z+.739,.64,.19,0,'#ffffff')
  k.box(x-3.78,1.5,z+.577,.026,1.28,.032,'#95a1a7')
  k.sign('哈尔滨工业大学',x+1.17,1.98,z+.596,4.54,.48,0,blue)
  k.sign('空间环境地面模拟装置',x+1.17,1.29,z+.602,8.78,.825,0,'#123b62')
  k.sign('智谷大街 3971 号',x+1.2,.785,z+.59,2.08,.22,0,'#41596a')
  k.sign('哈尔滨工业大学',x,1.5,z-.596,6.6,.83,Math.PI,blue)

  // A low two-colour border keeps the lettering clear at eye level.
  k.box(x,.173,z+1.56,12.66,.19,1.53,'#959791')
  k.box(x,.256,z+1.56,12.45,.05,1.29,'#5e4d35')
  k.block(x,z+1.56,12.66,1.53,0,.61)
  for (let i=0;i<34;i++) {
    const xx=x+(i-16.5)*.359
    const zz=z+1.65+.127*Math.sin(i*.68)
    k.ball(xx,.39,z+1.24,.32,.184+.033*Math.sin(i),.38,i%2 ? '#4b653c':'#557343')
    k.ball(xx,.365,zz+.11,.29,.163,.32,i%3 ? '#6e8d44':'#7c934f')
    for(let j=0;j<3;j++){
      const col = Math.sin(i*.48+j*.21)>.25 ? '#f5cb70':j===1?'#bd534c':'#dc7a65'
      k.ball(xx+.125*(j-1),.519+.034*Math.sin(i*2+j),zz+.076*j,.091,.081,.082,col)
    }
  }
}

function bench(k, x, z, side) {
  for (const dx of [-.84,.84]){
    k.box(x+dx,.307,z,.14,.46,.54,slate)
    k.box(x+dx,.71,z-side*.263,.072,.6,.078,slate)
  }
  for(let i=0;i<5;i++) k.box(x,.555,z+(i-2)*.11,2.34,.067,.102,i%2?'#9d6742':'#ac754e')
  for(let i=0;i<3;i++) k.box(x,.713+i*.126,z-side*.213,2.34,.104,.05,'#af7954')
  k.block(x,z,2.34,.6,0,1.02)
}

function orbitGarden(k) {
  const x=15.71,z=3.1
  // Flat concentric inlays in the paving and a low circular planting bed.
  for (const [r,y,c] of [[4.92,.116,'#727b7d'],[4.72,.123,'#d4d1c8'],
    [3.62,.13,'#a49e8c'],[3.54,.137,'#c6c3b9']]) {
    k.cyl(x,(y+.07)/2,z,r,r,y-.07,c,56)
  }
  k.cyl(x,.269,z,2.53,2.53,.28,slate,40)
  k.cyl(x,.43,z,2.58,2.58,.075,'#bec1bd',40)
  k.cyl(x,.473,z,2.35,2.35,.043,'#514630',40)
  k.cyl(x,.58,z,1.15,1.31,.27,stone,36)
  // Overlapping boxes follow the rounded outline for the walking camera.
  k.block(x,z,4.76,2.54,0,.75)
  k.block(x,z,2.54,4.76,0,.75)
  k.block(x,z,3.8,3.8,0,.75)
  k.block(x,z,2.16,2.16,.65,2.49)
  for(let i=0;i<29;i++){
    const a=i*tau/29
    k.ball(x+Math.cos(a)*1.83,.57,z+Math.sin(a)*1.83,
      .43,.21+.037*Math.cos(2.4*i),.42,i%3?'#798e52':'#496a4c')
  }
  // An original, small public-art piece, not an engineering model.
  k.cyl(x,.958,z,.052,.09,.55,'#727c7e',12)
  k.ball(x,1.59,z,.468,.468,.468,'#41728f')
  for (let i=0;i<3;i++) {
    const a=i*2.09+.28
    function point(t) {
      return [x+1.28*Math.cos(t)*Math.cos(a)-.22*Math.sin(t)*Math.sin(a),
        1.59+.87*Math.sin(t),z+1.28*Math.cos(t)*Math.sin(a)+.22*Math.sin(t)*Math.cos(a)]
    }
    for (let j=0;j<30;j++) k.beam(point(j*tau/30),point((j+1)*tau/30),.032,i===1?bronze:'#aeb9be',6)
    k.ball(...point(i*.4+.24),.091,.091,.091,'#d3a454')
  }
  bench(k,x-2,-3.3,1)
  bench(k,x+2,-3.3,1)
  bench(k,x,9.54,-1)
}

export function gateway(k) {
  forecourt(k,-1)
  forecourt(k,1)
  nameWall(k)
  orbitGarden(k)
  k.stop('智谷大街 · 园区题名',[-9.25,1.94,15.1],[-15,1.57,2.2],
    '园区位于松北区智谷大街3971号，题名墙、花境与星轨小品为漫游创作。')
}
