import {sedan} from '../traffic.js'
import * as T from 'three'

// Light steel frames, fenders and simple cut-out spokes form one static
// mesh for all parking bays. Bike locations are illustrative.
function racks(k){
  const pos=[],rgb=[],tint=new T.Color(),tau=2*Math.PI
  function triangle(a,b,c,paint){
    pos.push(...a,...b,...c)
    tint.set(paint)
    for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b)
  }
  function quad(a,b,c,d,paint){
    triangle(a,b,c,paint)
    triangle(a,c,d,paint)
  }
  const rubber='#283238',steel='#bbc1c4'
  for(const [x,z,count] of [[-194,-340,7],[-226,-595,9],[-185,-288,6],[-71,-121,5],
    [-119,-144,7],[-289,-409,8],[-187,-90,8],[33,-126,5],[-131,-473,8],[-299,232,5]]) {
    const base=k.h(x,z), width=count*.82+.6
    k.road([[x-width/2,z],[x+width/2,z]],2.56,'#b3b0a5',.045)
    k.block(x,z,width-.7,1.93,base-.05,base+1.04)
    for(const s of [-1,1])k.box(x+width*s*.49,base+.073,z,.074,.05,2.4,'#eee8c2')
    k.beam([x-width/2,base+.33,z-.5],[x+width/2,base+.33,z-.5],.036,'#90979e')
    for(let i=0;i<count;i++){
      const u=x+(i-(count-1)*.5)*.82, y=k.h(u,z)+.046
      k.beam([u+.315,y,z-.5],[u+.315,y+.345,z-.5],.029,'#848e93')
      if(i===2 && count>6) continue
      const color=['#4184aa','#d9af32','#438780','#bcbabc','#b85b4b'][(i+count)%5]
      const a=.132*Math.sin(i+z),c=Math.cos(a),s=Math.sin(a)
      const p=(d,h,v=0)=>[u+d*s+v*c,y+h,z+d*c-v*s]
      for(const d of [-.54,.53]) {
        const wheel=(t,r,v=0)=>p(d+r*Math.sin(t),.322+r*Math.cos(t),v)
        for(let j=0;j<16;j++) {
          const t=j*tau/16,b=(j+1)*tau/16
          quad(wheel(t,.322),wheel(b,.322),wheel(b,.275),wheel(t,.275),rubber)
          if(!(j%2)) triangle(p(d,.322),wheel(t,.279),wheel(t+.045,.279),steel)
          if(j<3 || j>12)quad(wheel(t,.345,-.035),wheel(b,.345,-.035),wheel(b,.345,.035),wheel(t,.345,.035),color)
        }
      }
      const tube=(d,h,u,v,width,paint=color)=>{
        const nx=h-v,nz=u-d, t=width*.5/Math.hypot(nx,nz)
        quad(p(d+t*nx,h+t*nz),p(u+t*nx,v+t*nz),p(u-t*nx,v-t*nz),p(d-t*nx,h-t*nz),paint)
        quad(p(d,h,-width*.4),p(u,v,-width*.4),p(u,v,width*.4),p(d,h,width*.4),paint)
      }
      tube(-.54,.32,-.36,1.04,.04)
      tube(-.39,.75,.03,.32,.062)
      tube(.17,.95,.03,.32,.043)
      tube(.15,.83,.53,.32,.033)
      tube(.03,.32,.53,.32,.034)
      tube(-.38,.79,.124,.734,.039)
      tube(-.035,.328,.085,.328,.1,rubber)
      quad(p(.08,.94,-.075),p(.08,.94,.075),p(.286,.94,.11),p(.286,.94,-.11),rubber)
      tube(.09,.92,.28,.92,.08,rubber)
      quad(p(-.386,1.04,-.29),p(-.386,1.04,.29),p(-.338,1.047,.29),p(-.338,1.047,-.29),rubber)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  m.name='校内自行车停放点'
  m.castShadow=true
  k.mesh(m)
}

export function build(k) {
  racks(k)
  // Side streets to the west and north of the lake. Leave the university's
  // central pedestrian axis clear, including the approaches to the steps.
  const traffic=['#e0e2e0','#465a75','#9d645c','#596370','#c6d0cc']
  for(const [i,z] of [-684,-552,-408,-297,-168,-54,23].entries())
    sedan(k,(v,q)=>[-265.5+q,v],z,i%2?1:-1,1.76,traffic[i%5])
  for(const [i,x] of [-264,-231,-188,-152,-82,87,135,174].entries())
    sedan(k,(u,q)=>[u,52.5+q],x,i%2?-1:1,2.24,traffic[(i+2)%5])
  for(const [x,z,s] of [[-198,-345,-1],[-241,-595,1],[-74,-119,-1],
    [-62,-119,-1],[23,-125,1],[-304,232,1],[-62,209,1],[29,268,-1],[-50,267,-1]]) {
    const y=k.h(x,z)
    for(const f of [-1,1])k.box(x+f*.79,y+.24,z,.095,.46,.54,'#424d51')
    for(let j=-1;j<2;j++) {
      k.box(x,y+.462,z+.175*j,2.05,.062,.157,'#9b6245')
      k.box(x,y+.765+j*.13,z-s*.255,2.05,.113,.066,'#9b6245')
    }
    for(const f of [-1,1])k.box(x+f*.79,y+.58,z-s*.305,.054,.78,.062,'#445056')
    k.block(x,z,2.05,.65,y,y+.94)
  }
  for(const x of [-10.12,10.12])for(const z of [181,220,272,310,349]) k.lamp(x,z,5.7)
  for(const z of [-715,-675,-635,-574,-530,-495,-449,-408,-368,-313,-260,-198,-147,-107,-63,-7,31])k.lamp(-270.25,z,6)
  for(const x of [-287,-220,-179,-91,-54,54,94,149,193])k.lamp(x,58.4,5.3)
}
