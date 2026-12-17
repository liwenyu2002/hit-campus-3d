// Street elevations from the six photographs in the construction office
// gallery. These are movable objects. Their exact number and spacing vary.
import {BoxGeometry,Mesh,MeshStandardMaterial} from 'three'

const zinc='#88969a', shell='#d4d9d6', ink='#344349', white='#eceee8'
const both=[-1,1]

function condenser(k,x,z){
  const box=(a,y,v,w,h,d,col)=>k.box(x+a,y,z+v,w,h,d,col)
  for(const a of [-.35,.35]){
    box(a,.12,.38,.15,.23,.56,'#979c99')
    box(a,.232,.38,.08,.064,.43,ink)
  }
  box(0,.61,.36,1.08,.72,.42,shell)
  box(0,.971,.36,1.107,.045,.45,white)
  box(.336,.68,.577,.231,.094,.023,'#557c90')
  box(.21,.608,.576,.012,.654,.019,zinc)
  const fan=(a,b,r,col)=>k.beam([x-.145,.61,z+a],[x-.145,.61,z+b],r,col,24)
  fan(.551,.584,.309,zinc)
  fan(.582,.595,.282,ink)
  fan(.592,.606,.09,'#6a7576')
  for(let i=-6;i<=6;i++){
    const a=i*.043
    box(-.145+a,.61,.615,.013,2*Math.sqrt(.28**2-a*a),.016,'#bcc6c8')
  }
  for(const h of [.54,.69]){
    const p=[x+.676,h,z+.34]
    k.beam([x+.52,h,z+.34],p,.024,'#acaba1')
    k.beam(p,[x+.676,h+.21,z+.02],.024,white)
  }
  k.block(x,z+.363,1.14,.62,.05,1)
}

function sideRamp(k){
  // The ramp meets the landing on the right side of the B entrance.
  const left=9.8+(49*.101+2.02)/2, right=left+8.1
  const run=right-left
  const ramp=new Mesh(new BoxGeometry(Math.hypot(run,.57),.14,1.48),new MeshStandardMaterial({color:'#b6b6af',roughness:.88}))
  ramp.rotation.z=-Math.atan2(.57,run)
  ramp.position.set((left+right)/2,.255,16.79)
  ramp.castShadow=ramp.receiveShadow=true
  k.mesh(ramp)
  const h=t=>.61-.57*t
  for(let i=0;i<36;i++){
    const t=(i+.5)/36,x=left+run*t
    k.floor(x,16.79,run/36,1.49,h(t))
    k.box(x,h(t)/2-.09,16.79,run/36,Math.max(.02,h(t)-.1),1.32,'#808787')
  }
  for(const z of [16.16,17.49]){
    for(const d of [.41,.88]) k.beam([left,.61+d,z],[right,.04+d,z],.027,zinc)
    for(let j=0;j<=6;j++){
      const x=left+j*run/6,y=h(j/6)
      k.beam([x,y-.04,z],[x,y+.88,z],.025,zinc)
    }
    k.block((left+right)/2,z,run,.09,0,1.52)
  }
}

function lamp(k,x,z){
  k.cyl(x,.16,z,.135,.19,.29,ink)
  k.cyl(x,1.75,z,.039,.063,3.3,'#323e43')
  k.cyl(x,3.53,z,.144,.076,.39,'#d8e1d8')
  k.cyl(x,3.77,z,.064,.208,.131,ink)
  k.block(x,z,.17,.17,0,3.84)
}

function services(k){
  // The fenced pipe yard stops short of the main visitor approach.
  const left=-109.7,right=-101.3,near=-270.9,far=-275.2
  k.road([[left-.34,-273],[right+.34,-273]],5.05,'#b58d7b',.065)
  for(const x of [-107.7,-105.2,-102.9]){
    k.box(x,.24,-273,1.78,.4,2.44,'#a1a5a2')
    k.box(x,1.18,-273,1.55,1.55,2.11,'#9caeb2')
    for(let j=0;j<7;j++)k.box(x,.81+j*.15,-271.918,1.23,.075,.075,'#57676c')
    for(const d of [-.37,.38]){
      k.cyl(x+d,2.29,-273,.109,.109,.81,zinc)
      k.beam([x+d,2.62,-273],[x+d,2.62,-274.1],.117,shell)
    }
  }
  for(const [x,z,u,v] of [[left,near,right,near],[right,near,right,far],[right,far,left,far],[left,far,left,near]]){
    const count=Math.ceil(Math.hypot(x-u,z-v)/.157)
    for(let j=0;j<count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      k.cyl(a,.862,b,.016,.016,1.59,ink,6)
    }
    for(const y of [.193,1.46])k.beam([x,y,z],[u,y,v],.035,ink)
  }
  k.block((left+right)/2,(near+far)/2,right-left,near-far,.03,2.72)
  lamp(k,-108.3,-266.35)
}

export function streetLevel(site,plasma,center){
  for(const x of [-19.2,-16.8,-13.1,-10.7,-6.78,-4.49,-.84,1.5])condenser(plasma,x,16)
  for(const x of [-19.23,-16.96,13.98,17.34,21.13,26.08])condenser(center,x,27.5)
  sideRamp(plasma)
  for(const x of [-154,-122])lamp(site,x,-156.75)
  services(site)
  for(const x of [-8.4,-7.12,-5.84,18.1,19.4,20.7,22]){
    site.cyl(x,.46,-139.72,.076,.081,.87,zinc)
    site.cyl(x,.784,-139.72,.081,.081,.088,'#e4e6d9')
    site.cyl(x,.912,-139.72,.074,.084,.039,ink)
    site.block(x,-139.72,.18,.18,0,.94)
  }
  for(const a of both){
    const x=163+a*.21
    site.beam([x,.165,-149.52],[x,.165,-149.41],.114,'#333c40',12)
  }
  site.box(163,.553,-149.3,.615,.887,.67,'#36668c')
  site.box(163,1.019,-149.3,.69,.096,.728,'#274f71')
  site.box(163,1.066,-148.98,.252,.043,.075,zinc)
  site.block(163,-149.3,.68,.7,0,1.11)
  site.stop('B 座 · 南侧步道',[-145.1,1.75,-153.7],[-137,2.73,-162.53],
    '从左侧外机和管线看向玻璃门。入口右侧的扶手沿坡道延伸至步道，设备间距和坡长为估算。')
}

export function supports(k,x,z){
  for(let i=0;i<3;i++){
    const a=x*.38+i*2*Math.PI/3
    k.beam([x+.67*Math.cos(a),.066,z+.67*Math.sin(a)],[x+.069*Math.cos(a),1.54,z+.069*Math.sin(a)],.04,'#816443')
  }
  k.cyl(x,1.448,z,.163,.167,.087,'#424937')
}
