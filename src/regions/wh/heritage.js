import * as T from 'three'
import {point} from './terrain.js'

function flowers(k) {
  const [x,z]=point([597,674]), h=k.h(x,z), n=72
  // Build a sloping flower clock with a tapered stone retaining wall.
  const xyz=[],rgb=[], c=new T.Color()
  function place(t,r,lift=0) {
    const d=-r*Math.cos(t)
    return [x+r*Math.sin(t),h+2.42-.335*d+lift,z+d]
  }
  function triangle(a,b,d,color) {
    xyz.push(...a,...b,...d)
    c.set(color)
    for(let i=0;i<3;i++)rgb.push(c.r,c.g,c.b)
  }
  for(let i=0;i<n;i++) {
    const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n
    const l=place(a,6.35),r=place(b,6.35)
    const p=[l[0],h,l[2]],q=[r[0],h,r[2]]
    triangle(l,r,place(0,0),'#486037')
    triangle(l,r,p,i%3?'#ac9882':'#9e8873')
    triangle(r,p,q,i%3?'#ac9882':'#9e8873')
    k.beam(l,r,.132,'#dac49e')
    if(i%6===0)k.beam(place(a,4.1,.24),place(a,5.08,.24),.135,'#f8eabd')
    else if(i%3===0)k.beam(place(a,4.7,.24),place(a,5.02,.24),.064,'#f8eabd')
    for(let j=0;j<3;j++) {
      const [u,y,v]=place(a+j*.043,5.4+j*.297,.095)
      k.ball(u,y,v,.33,.23,.33,['#ffc034','#c84a45','#ea7950'][j])
    }
    const a2=place(a,3+.6*Math.sin(a*6),.072)
    k.ball(...a2,.22,.16,.22,i%2?'#eea1a1':'#fff0c1')
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  k.mesh(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
  k.beam(place(0,0,.33),place(1.047,4.24,.33),.116,'#e1c59c')
  k.beam(place(0,0,.33),place(-1.047,3.35,.33),.17,'#fffff0')
  k.ball(...place(0,0,.35),.39,.28,.39,'#c38b3b')
  k.block(x,z,11.8,11.8,h,h+4.4)
  k.sign('工 大 时 刻',x,h+.85,z+6.6,4.06,.78,0,'#ffecbd','#604635')
  k.road([point([585,689]),[x,z+11],point([614,687])],3,'#c7bea9',.045)
}

function history(k) {
  const [x,z]=point([623,789]),h=k.h(x,z)
  const stone='#e3d6c1',plinth='#978678',red='#994f40',bronze='#60483e'
  function box(u,v,w,a,b,d,color,solid=false) {
    k.box(x+u,h+v,z+w,a,b,d,color)
    if(solid)k.block(x+u,z+w,a,d,h+v-b/2,h+v+b/2)
  }
  box(0,.01,0,42,.22,24,plinth)
  box(0,.068,0,40,.11,21,'#c8bcb0')
  k.floor(x,z,42,24,h+.123)
  box(0,5,-10,40,10,.6,stone,true)
  box(0,5.18,0,40,.4,20,stone,true)
  box(0,7.7,0,40,5,20,red,true)
  box(0,10.22,0,41,.37,21,stone)
  box(0,10.48,0,40.5,.18,20.5,bronze)
  box(0,10.75,0,23,.5,16,'#a69b90')
  box(0,4.49,11.7,14,.32,5.2,stone)
  box(0,5.96,10.6,13,2.52,1.3,bronze)
  k.sign('哈 尔 滨 工 业 大 学 （ 威 海 ） 校 史 馆',x,h+5.98,z+11.31,11.6,1.14,0,'#ffe5ab')
  for(const s of [-1,1]) {
    box(s*19.7,5,0,.6,10,20,stone,true)
    box(s*11.4,2.57,9.7,17.2,5,.6,red,true)
    box(s*4.43,2.44,10,3.09,4.62,.1,'#476370')
    box(s*2.85,2.5,10,.12,4.74,.19,'#ebd3a7')
    k.windows(x+s*13.4,h+5.2,z+10.08,11.8,8.5,5,2)
    k.windows(x+s*20.08,h+7.61,z,16.9,3.95,6,1,Math.PI*s/2)
    for(let j=0;j<4;j++) {
      const u=s*(5.83+4.41*j)
      box(u,5.03,10.36,.67,9.96,.79,stone)
      box(u,.53,10.36,.87,.94,.98,plinth)
      box(u,9.54,10.36,.87,.55,.98,stone)
    }
    box(s*5.8,2.25,13.43,.57,4.35,.57,stone,true)
    box(s*5.8,.57,13.43,.88,.92,.88,plinth,true)
    // Paired vitrines leave a wide central aisle.
    for(const d of [-4,3.9]){
      box(s*10,.62,d,9,1,2.8,bronze,true)
      box(s*10,1.15,d,9.1,.085,2.92,stone)
      for(let j=0;j<6;j++){
        box(s*10+j*1.35-3.375,1.23,d,.98,.088,.7,j%2?'#8f3442':'#235565')
        box(s*10+j*1.35-3.375,1.28,d,.66,.013,.41,'#f2e6c6')
      }
    }
  }
  for(const [i,label] of ['1920   哈尔滨建校','1985   威海办学','一校三区   山海相连'].entries()){
    const u=(i-1)*12
    box(u,2.52,-9.41,11.74,4.42,.4,i===1?'#944737':'#315367')
    k.sign(label,x+u,h+3.36,z-9.16,7.98,1.03,0,'#ffe9b6')
    for(let j=-4;j<=4;j++){
      const high=.41+1.35*Math.abs(Math.cos(i+j*.38))
      box(u+j*1.07,.69+high/2,-9.15,1.01,high,.09,j%2?'#be9e72':'#e0c895')
      box(u+j*1.07,.71+high,-9.15,1.066,.084,.144,'#ffebc1')
    }
    box(u,4.91,-8.84,8,.095,.35,'#fff6d2')
  }
  k.road([[x,z+11.8],[x,z+29.7]],12,'#c8bcaf',.067)
  k.stop('校史馆展厅',[x,h+1.8,z+7.8],[x+.6,h+2.6,z-8.6],
    '校史馆回顾学校在哈尔滨创办和在威海办学的历程。展板、展柜和馆内动线为参观示意。')
}
export function build(k) {
  flowers(k)
  history(k)
}
