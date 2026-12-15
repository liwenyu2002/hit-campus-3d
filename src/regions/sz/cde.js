// Graduate campus. Local x follows the long side of each wing.
// Local +z faces out from each of the four courtyard wings.
const stone = '#7a8080', stucco = '#d2d2c8', shade = '#48565a', silver = '#bec4bf'
const granite = '#adb0a8', ivory = '#e5e3d8', glass = '#466677', teak = '#ab7852'
const sides = [-1,1], unit = 1.84

function frame(k, ox, oz, y, angle) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const pt = (x,h,z) => [ox+c*x+s*z, y+h, oz-s*x+c*z]
  function box(x,h,z,w,t,d,color,solid=false) {
    const [X,Y,Z] = pt(x,h,z)
    k.box(X,Y,Z,w,t,d,color,angle)
    if (solid) k.block(X,Z,w,d,Y-t/2,Y+t/2,angle)
  }
  function slab(x,h,z,w,d,color,t=.18) {
    box(x,h-t/2,z,w,t,d,color)
    const [X,Y,Z] = pt(x,h,z)
    k.floor(X,Z,w,d,Y,angle)
  }
  const sign = (label,x,h,z,w,t,dir,ink,bg='transparent') =>
    k.sign(label,...pt(x,h,z),w,t,angle+dir,ink,bg)
  return {k,pt,box,slab,sign,angle}
}

// Recess the first storey for the sheltered inner walk. The two half-wings
// leave an uninterrupted 7.2 m cross-passage beneath each block.
function wing(f, face, label, name, outer, inner, width, insideWidth, length) {
  const {box,sign,k,pt,angle} = f
  const side = face%2 === 1
  const half = width/2, inHalf = insideWidth/2
  const thickness = outer-inner, mid = (outer+inner)/2
  const out = outer+.07, rear = inner+2.6
  const pane = face===0 || face===3 ? '#597383' : '#455f6e'
  const span = (length-7.2)/2
  box(0,6.3,mid,length,4.2,thickness,stone,true)
  box(0,12.6,mid,length,8.4,thickness,stucco,true)
  for(const s of sides) {
    const x = s*(3.6+span/2)
    box(x,2.1,(outer+rear)/2,span,4.2,outer-rear,stone,true)
    box(x,.34,(outer+rear)/2,span+.06,.54,outer-rear+.08,shade)
    // Paired recessed door panels and transom along the cross-passage.
    const z=mid+.7
    box(s*3.54,1.53,z,.13,2.86,2.61,'#354547')
    box(s*3.45,1.71,z,.07,2.27,2.32,glass)
    box(s*3.4,1.64,z,.06,2.66,.08,silver)
    box(s*3.4,2.48,z,.06,.08,2.44,silver)
    box(s*3.35,1.31,z+.19,.07,.63,.04,ivory)
    box(s*3.35,1.31,z-.19,.07,.63,.04,ivory)
    box(s*3.57,3.8,mid,.13,.8,thickness,'#616d71')
    // Stone pilasters, full-height at the corners. The roof edge and
    // shadow lines continue round the short return.
    box(s*(half-.86),8.43,out,1.42,16.76,.34,'#a8aca7')
    const n=side?4:5
    k.windows(...pt(s*(half/2+1.35),2.05,out),half-6.1,3.62,n,1,angle,glass,.6,.54)
    // Pillars and soffits of the internal gallery.
    for(const u of [4.1,inHalf-1.6]) {
      box(s*u,2.12,inner+.55,.52,4.16,.52,granite,true)
      box(s*u,3.94,inner+.55,.91,.52,.9,stone)
    }
    box(s*(inHalf+3.45),9.2,out+.12,.22,14.4,.28,'#adb1ac')
  }
  k.windows(...pt(0,10.5,out),width-4,12.6,side?10:12,3,angle,pane,.59,.56)
  box(0,4.16,out,width,.45,.5,'#9b9e97')
  box(0,8.4,out,width,.4,.47,granite)
  box(0,8.13,out,width,.15,.29,shade)
  box(0,16.64,out,width,.35,.72,ivory)
  box(0,17.13,outer-.16,width,.67,.34,stucco)
  box(0,17.52,outer-.16,width+.07,.11,.5,silver)
  // Inner faces are articulated by continuous sills, deep reveals and
  // broad white concrete mullions. Keep the high-density frames outside.
  for(const s of sides) {
    box(s*(inHalf+3.6)/2,2.15,rear-.06,inHalf-4.1,2.24,.1,glass)
    if(!side) {
      // The short returns close the corners of the open ground-floor arcade.
      const w = half-inHalf-2.6
      box(s*(half-w/2),2.1,inner+1.3,w,4.2,2.6,stone,true)
    }
  }
  for(let i=0;i<3;i++){
    const y=6.3+i*4.2
    box(0,y,inner-.06,insideWidth-.65,2.27,.13,i===0?glass:pane)
    box(0,y-1.17,inner-.15,insideWidth,.19,.4,silver)
    box(0,y+.61,inner-.14,insideWidth,.075,.09,'#93a2a3')
  }
  const bays = side?5:8
  for(let i=1;i<bays;i++) {
    const x=(i/bays-.5)*insideWidth
    box(x,10.48,inner-.16,i%2 ? .15 : .85,12.52,.25,i%2?silver:granite)
    if(Math.abs(x)>3.92) box(x,2.18,rear-.17,.24,2.45,.21,granite)
  }
  box(0,4.1,inner+.22,insideWidth,.46,.56,ivory)
  box(0,17.06,inner+.17,insideWidth,.55,.35,stucco)
  // Narrow shadow reveals just below the projecting concrete ledges.
  for(const z of [mid-2.12,mid+1.86]) {
    box(0,4.09,z,7.18,.22,.21,'#b2b4a9')
    for(const s of sides) box(s*3.47,2,z,.24,4,.21,granite)
  }
  // Roof and undercroft.
  box(0,16.82,mid,length-.36,.09,thickness-.45,'#9ea29d')
  if(!side) {
    const u=face===0?-14:15
    box(u,17.95,mid,8.2,2.15,5.5,granite)
    box(u,19.1,mid,8.7,.22,5.9,ivory)
    for(let i=0;i<4;i++) box(u,17.58+i*.25,mid+2.79,6.5,.15,.1,shade)
    box(-u,17.21,mid,8.6,.67,2.52,'#818987')
    for(let i=0;i<3;i++) box(-u-3+3*i,17.68,mid,2.44,.45,2.17,silver)
    box(0,3.88,outer+.74,9.23,.52,2.43,'#425762')
    box(0,4.18,outer+.74,9.45,.13,2.49,silver)
    sign(label+' 栋   '+name,0,3.86,outer+1.99,4,.45,0,'#f8f2de')
    sign(label,half-3.85,10.4,out+.29,2.59,2.96,0,ivory,'#384e62')
    box(half-3.85,10.4,out+.12,2.7,3.1,.29,'#3b5057')
  }
  for(const z of [mid-3.5,mid+3.55]) box(0,4.15,z,2.21,.11,.36,'#fff5d5')
  if(face===0) {
    const x=-3.48, z=mid+4.62
    box(x,1.89,z,.17,1.93,3.73,'#394e5d')
    box(x+.11,1.89,z,.09,1.77,3.59,'#dddcd0')
    const lines = label==='D' ? ['学术讲座   D439','非线性输运与磁化中的量子几何','2026.12.22    16:00'] :
      ['哈尔滨工业大学（深圳）',label+' 栋     '+name,'原研究生院园区']
    for(let j=0;j<3;j++)
      sign(lines[j],x+.175,2.36-j*.47,z,j===0?2.45:j===1&&label==='D'?3.2:1.88,
        j===0 ? .34 : .24,Math.PI/2,'#284456')
  }
}

// A pervious cross layout allows the two axes to pass between the beds.
function courtyard(k, px, label, name, depth) {
  const X=px*unit,Z=445*unit, y=k.h(X,Z)+.12
  const hw=17.5*unit,hd=depth*unit/2,ax=8.5*unit,az=5*unit
  const local=frame(k,X,Z,y,0), {box,slab,pt} = local
  slab(0,0,0,2*hw+.84,2*hd+.84,'#c9c6bb',.29)
  for(const s of sides) {
    box(s*(hw+2.8)/2,.01,0,hw-2.8,.02,5.6,'#acb0a7')
    box(0,.015,2.7*s,hw*2,.022,.069,'#e3ddd1')
    box(s*2.7,.015,0,.069,.021,hd*2,'#e3ddd1')
  }
  box(0,.008,0,5.6,.016,2*hd,'#b1b2ac')
  for(let i=0;i<4;i++){
    const short=i%2===1, f=frame(k,X,Z,y,i*Math.PI/2)
    wing(f,i,label,name,short?hw:hd,short?ax:az,
      2*(short?hd:hw),2*(short?az:ax),2*(short?az:hw))
  }
  for(const s of sides) for(const t of sides) {
    const x=8.81*s,z=5.55*t
    box(x,.22,z,11.02,.43,4.26,granite,true)
    box(x,.47,z,11.19,.1,4.42,ivory)
    box(x,.54,z,10.57,.07,3.82,'#65814c')
    const [tx,,tz]=pt(11.45*s,0,z)
    k.tree(tx,tz,7.3+((px+s+t)%4)*.83,label==='D'?'palm':'leaf')
    for(let i=0;i<4;i++) k.ball(...pt((4.5+1.44*i)*s,.78,z),1.01,.57,1.47,i%2?'#759450':'#59834e')
    for(let i=0;i<3;i++) box(x,.55,z-t*(1.71+i*.17),4.62,.08,.15,teak)
  }
  if(label==='D') k.stop('材料楼 · 内庭',pt(-2.26,1.62,13.89),pt(4.5,3.43,-7.3),
    '穿过材料楼，沿连廊可往水木楼和学术楼。院落位置按校图还原，廊柱、树池与开窗按比例估算。')
}

// Leave the roadway on 一号路 clear under the high central canopy.
function link(k, from, to, crossing) {
  const x = (from+to)*unit/2, z=445*unit, y=k.h(x,z)+.12
  const {box,slab,pt} = frame(k,x,z,y,0)
  const half=(to-from)*unit/2, height=crossing?6.06:4.03
  const stations = crossing?[-8.75,8.75]:[-7.85,0,7.85]
  if(crossing) {
    for(const s of sides) {
      const w=half-7.45
      slab(s*(half-w/2-.21),0,0,w-.42,4.82,'#bdbeb5')
    }
  } else slab(.21,0,0,2*half-.42,4.82,'#bdbeb5')
  box(0,height,0,2*half,.2,4.8,ivory,true)
  for(const s of sides) {
    const z0=s*2.08
    box(0,height-.25,z0,2*half,.49,.21,shade)
    box(0,height+.1,s*2.39,2*half,.19,.15,silver)
    for(const u of stations) {
      box(u,height/2,z0,.38,height,.38,stone,true)
      box(u,.46,z0,.65,1.08,.64,granite)
      for(const d of sides)
        k.beam(pt(u,height-1.6,z0),pt(u+2.42*d,height-.37,z0),.1,silver)
    }
  }
  for(let u=-half+1;u<half;u+=2.2)
    box(u,height-.17,0,.1,.19,4.59,granite)
}

export function build(k) {
  courtyard(k,210,'E','水木楼',29)
  courtyard(k,259,'D','材料楼',29)
  courtyard(k,341,'C','机电楼',27)
  link(k,227.5,241.5,true)
  link(k,276.5,288.5,false)
}
