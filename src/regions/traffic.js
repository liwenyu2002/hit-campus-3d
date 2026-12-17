export function sedan(k,p,s,dir,d,paint){
  const [x,z]=p(s,dir*d), [xx,zz]=p(s+1,dir*d), yaw=Math.atan2(xx-x,zz-z)+(dir>0?Math.PI:0)
  const y=k.h(x,z)+.055, cos=Math.cos(yaw), sin=Math.sin(yaw)
  const at=(u,h,v)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u]
  const part=(u,h,v,w,t,l,c)=>k.box(...at(u,h,v),w,t,l,c,yaw)
  part(0,.54,0,1.81,.59,4.52,paint)
  part(0,.84,0,1.76,.14,4.28,paint)
  part(0,1.08,-.14,1.65,.43,2.77,'#394d59')
  part(0,1.31,-.13,1.6,.09,2.44,paint)
  part(0,1.09,-.24,1.675,.43,.115,paint)
  part(0,.44,2.27,.85,.23,.04,'#27353e')
  for(const i of [-1,1]){
    k.beam(at(-.96,.31,i*1.43),at(.96,.31,i*1.43),.31,'#282d34',10)
    k.beam(at(-.97,.31,i*1.43),at(.97,.31,i*1.43),.17,'#bcbebf',10)
    part(i*.64,.65,2.27,.43,.16,.03,'#e8e8d9')
    part(i*.64,.65,-2.27,.44,.17,.03,'#af4639')
    part(i*.93,1,.77,.24,.1,.14,paint)
  }
  k.block(x,z,1.94,4.56,y-.2,y+1.4,yaw)
}
