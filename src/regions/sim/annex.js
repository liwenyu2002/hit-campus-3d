// The map gives two outlines but no reliable names. Both elevations are
// interpretations of the rounded white corner and paired glazing on campus.
export function annex(k,w,d) {
  const long = w>d*2.6, a=w/2, b=d/2, pi=Math.PI
  const r=long?6.6:4.7, h=long?17.58:17.24, wing=long?22:9
  const shoulder=a-wing, end=long?b-1.6:b-21, low=long?13.35:14.1
  const pearl='#e2e6e7', edge='#f0f3f2', seam='#bdc8ce', slate='#3c4c57'
  const zinc='#909fa8', roof='#a5b0b6', blue=long?'#506e82':'#465f71'
  // Two rectangular runs meet on tangents of the curved facade. A short
  // return follows the notch of the southern building on the street map.
  function mass(l,u,back,front,height) {
    const x=(l+u)/2,z=(front+back)/2,width=u-l,depth=front-back
    k.box(x,height/2-.06,z,width,height+.12,depth,pearl)
    k.box(x,height+.051,z,width,.102,depth,roof)
    k.block(x,z,width,depth,-.12,height+.45)
  }
  mass(-a,shoulder,-b,b-r,h)
  mass(-a+r,shoulder,b-r,b,h)
  mass(shoulder,a,-b,end,low)
  const cx=-a+r,cz=b-r
  k.cyl(cx,h/2-.076,cz,r,r,h+.12,pearl,40)
  k.cyl(cx,h+.03,cz,r,r,.119,roof,40)
  const step=pi/20, chord=2*r*Math.sin(step/2)
  for(let i=0;i<10;i++){
    const angle=-(i+.5)*step, s=Math.sin(angle), c=Math.cos(angle)
    const at=(dist,y,w,t,d,color)=>k.box(cx+s*dist,y,cz+c*dist,w,t,d,color,angle)
    const mid=r*Math.cos(step/2)
    at(mid,.26,chord+.025,.59,.092,zinc)
    at(mid-.076,h+.22,chord+.014,.47,.194,pearl)
    at(mid-.064,h+.49,chord+.035,.083,.32,edge)
    at(mid,h*.5,chord+.018,.035,.034,seam)
    if(i%2===0) at(r+.008,h*.5,.029,h,.032,seam)
    k.block(cx+s*mid/2,cz+c*mid/2,chord,mid,-.1,h,angle)
  }

  // Local u follows each wall, n points outwards. A transverse metal
  // head and deep charcoal strips group windows in pairs of storeys.
  function elevation(x,z,yaw,span,top,floors,arrival=false) {
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const piece=(u,y,n,width,height,depth,color)=>
      k.box(x+c*u+s*n,y,z-s*u+c*n,width,height,depth,color,yaw)
    const count=Math.max(2,Math.round((span-3)/(long?3.7:3.3)))
    const pitch=(span-3)/count, level=(top-1.4)/floors
    const centre=Math.floor(count*(long ? .57 : .42))
    const entry=(centre+.5-count/2)*pitch
    piece(0,.26,.02,span,.59,.078,zinc)
    piece(0,top+.22,-.086,span,.48,.21,pearl)
    piece(0,top+.49,-.072,span,.078,.304,edge)
    piece(0,top-.11,.034,span,.064,.076,zinc)
    for (let j=1;j<floors*2;j++) {
      piece(0,.7+j*level/2,.006,span,.025,.02,seam)
    }
    for (let j=0;j<=count;j++) {
      piece((j-count/2)*pitch,(top+.57)/2,.012,.021,top-.57,.022,seam)
    }
    const ratio=long ? .49 : .54
    for (let j=0;j<count;j++) {
      const u=(j+.5-count/2)*pitch
      if (floors===4) {
        for(const half of [0,1]) {
          const y=.7+(2*half+1)*level
          piece(u,y,.061,pitch*ratio,level*1.83,.083,slate)
          if(arrival) {
            piece(u,y-level*.79,.135,pitch*ratio,.45,.17,'#485764')
            piece(u,y-level*.68,.18,pitch*ratio+.05,.064,.26,zinc)
          }
        }
      } else {
        piece(u,top*.5,.061,pitch*ratio,top-1.65,.083,slate)
      }
    }
    k.windows(x+.153*s,top*.5,z+.153*c,span-3,top-1.4,count,floors,yaw,blue,ratio-.04,.64)
    if (!arrival) return

    const width=pitch*3, canopy=width+2.6
    piece(entry,2.1,.242,width,4.2,.18,'#243646')
    for(let i=0;i<8;i++){
      const u=entry+(i-3.5)*width/8
      piece(u,2.04,.36,width/8-.083,3.54,.063,i===3||i===4?'#405562':'#587486')
      piece(u,1.31,.405,width/8-.083,.071,.036,'#c7dee5')
    }
    for(const dir of [-1,1]) {
      piece(entry+dir*.145,1.4,.455,.072,1.26,.105,edge)
      piece(entry+dir*width/2,2.08,.2,.29,4.16,.52,pearl)
    }
    piece(entry,4.23,1.43,canopy,.29,2.9,edge)
    piece(entry,4.398,1.4,canopy-.35,.052,2.61,zinc)
    piece(entry,4.05,1.43,canopy-.18,.092,2.8,slate)
    for(let j=-4;j<=4;j++) {
      piece(entry+j*canopy/10,3.99,1.64,.18,.05,.79,'#fff0ce')
    }
    piece(entry,.054,1.43,canopy,.178,2.89,'#bfc4c6')
    for (let j=0;j<3;j++) piece(entry,.15,2.58+.085*j,canopy-.12,.014,.026,zinc)
    k.floor(x+entry,b+1.43,canopy,2.89,.143)
    k.block(x+entry,b+.23,width+.31,.56,0,4)
  }
  elevation((cx+shoulder)/2,b,0,shoulder-cx,h,4,true)
  elevation((-a+shoulder)/2,-b,pi,shoulder+a,h,4)
  elevation(-a,-r/2,-pi/2,d-r,h,4)
  elevation((a+shoulder)/2,end,0,wing,low,3)
  elevation((a+shoulder)/2,-b,pi,wing,low,3)
  elevation(a,(end-b)/2,pi/2,end+b,low,3)
  if (b-end>4) elevation(shoulder,(end+b)/2,pi/2,b-end,h,4)
  else k.box(shoulder-.083,h+.24, (end+b)/2,.21,.49,b-end,pearl)
  // Exposed part of the end wall above the setback.
  k.box(shoulder-.093,h+.24,(end-b)/2,.21,.49,b+end,pearl)
  for(let i=1;i<6;i++) k.box(shoulder+.024,(h+low)/2,-b+(b+end)*i/6,.066,h-low,.037,seam)
  for(let i=0;i<8;i++){
    const x=cx+(shoulder-cx)*(i+.5)/8
    k.box(x,h+.119,0,.07,.043,d-.65,zinc)
  }
  const cap=long?-a*.4:11
  k.box(cap,h+.78,-b*.28,12.6,1.45,7.3,'#c3cdd2')
  k.box(cap,h+1.56,-b*.28,12.98,.16,7.71,edge)
  k.box(cap,h+.88,-b*.28+3.68,10,.64,.14,zinc)
}
