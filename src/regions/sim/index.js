import {skyline} from '../skyline.js'
import {Matrix4} from 'three'
import {plots,tilt} from './plan.js'
import {garden} from './garden.js'
import {gateway} from './gateway.js'
import {city} from './city.js'
import {magnet} from './magnet.js'
import {plasma} from './plasma.js'
import {hall} from './hall.js'
import {animal} from './animal.js'
import {power} from './power.js'
import {center} from './center.js'
import {outreach} from './outreach.js'
import {visitor} from './visitor.js'
import {annex} from './annex.js'
import {streetLevel} from './ground.js'
import {publicRealm} from './streets.js'

// The campus grid is rotated relative to true east and south. Use one affine
// transform for the solids, collision volumes, exhibition meshes and cameras.
function local(k, ox, oz, angle) {
  const c=Math.cos(angle), s=Math.sin(angle)
  const point=([x,z])=>[ox+x*c+z*s,oz+z*c-x*s]
  const at=(x,y,z)=>[ox+x*c+z*s,y,oz+z*c-x*s]
  const transform=new Matrix4().makeRotationY(angle).setPosition(ox,0,oz)
  return {
    h:(x,z)=>k.h(...point([x,z])),
    box:(x,y,z,w,h,d,col,a=0,finish)=>k.box(...at(x,y,z),w,h,d,col,a+angle,finish),
    cyl:(x,y,z,...args)=>k.cyl(...at(x,y,z),...args),
    ball:(x,y,z,rx,ry,rz,col)=>Math.abs(s)>.7
      ? k.ball(...at(x,y,z),rz,ry,rx,col) : k.ball(...at(x,y,z),rx,ry,rz,col),
    beam:(a,b,...args)=>k.beam(at(...a),at(...b),...args),
    mesh:obj=>{obj.applyMatrix4(transform);return k.mesh(obj)},
    poly:(pts,...args)=>k.poly(pts.map(point),...args),
    road:(pts,...args)=>k.road(pts.map(point),...args),
    tree:(x,z,...args)=>k.tree(...point([x,z]),...args),
    lamp:(x,z,...args)=>k.lamp(...point([x,z]),...args),
    sign:(label,x,y,z,w,h,a=0,...args)=>k.sign(label,...at(x,y,z),w,h,a+angle,...args),
    windows:(x,y,z,w,h,n,m,a=0,...args)=>k.windows(...at(x,y,z),w,h,n,m,a+angle,...args),
    block:(x,z,w,d,b,t,a=0)=>k.block(...point([x,z]),w,d,b,t,a+angle),
    floor:(x,z,w,d,y,a=0)=>k.floor(...point([x,z]),w,d,y,a+angle),
    stop:(name,eye,target,note)=>k.stop(name,at(...eye),at(...target),note)
  }
}

const c=Math.cos(tilt), s=Math.sin(tilt)
function bump(x,z,cx,cz,rx,rz){
  return Math.max(0,1-((x-cx)/rx)**2-((z-cz)/rz)**2)**3
}
function grade(X,Z) {
  const x=X*c-Z*s, z=X*s+Z*c
  // Songbei is an alluvial plain. Keep the building aprons flush, then
  // introduce gentle continuous swales through the lawns and distant land.
  const blend=Math.min(1,Math.max(0,(Math.max(Math.abs(x)-235,Math.abs(z)-345))/140))
  return .84*bump(x,z,-144,66,71,150) + 1.14*bump(x,z,93,196,136,127)
    -.43*bump(x,z,14,24,64,114)+.32*bump(x,z,-118,-49,48,57)
    +blend*blend*(3-2*blend)*(.66*Math.sin(x*.017+z*.014)+.39*Math.cos(z*.036-x*.008))
}

export function build(k) {
  k.terrain(grade,[-950,-950,950,950],'#839a58')
  const site=local(k,0,0,tilt)
  const frame=({x,z,yaw,d},door=false)=>{
    if(door){x+=Math.sin(yaw)*d/2;z+=Math.cos(yaw)*d/2}
    return local(k,c*x+s*z,c*z-s*x,tilt+yaw)
  }
  site.stop('地面空间站 · 松北园区',[107,56,-17],[0,11,-164],
    '松北科技创新城的白色建筑群。园区方位参照公开地图，单体外观比照哈工大基建处实景。')
  site.stop('橙泽路 · 北立面',[21,41,-408],[6,9,-237],
    '从北侧望向综合楼，两翼高低错落，中央玻璃连廊后退。前场配色与绿岛参考公开航拍。')
  gateway(frame({x:198,z:-120,yaw:Math.PI/2}))
  site.stop('园区林荫道',[113,1.75,-119.7],[29,7,-131],
    '沿东西向林荫道前行，转入综合环境实验楼前的步道。')
  hall(frame(plots.hall))
  outreach(frame(plots.hall,true))
  plasma(frame(plots.plasma))
  magnet(frame(plots.magnet))
  power(frame(plots.power))
  animal(frame(plots.animal))
  for(const p of [plots.east,plots.south]) annex(frame(p),p.w,p.d)
  site.stop('东侧庭院',[51,26,-67],[129,6,-29],
    '东侧两栋楼沿弧形道路围出庭院。轮廓参考公开地图，立面与檐高为估绘。')
  garden(site)
  site.stop('南园草坪',[3,28,149],[39,4,50],
    '从南侧草坪回望实验楼群，园路、林下步道和草地缓坡为景观推演。')
  center(frame(plots.center))
  visitor(frame(plots.center,true))
  publicRealm(site)
  city(site)
  skyline(site,'sim')
  site.stop('俯瞰智谷街区',[-288,294,352],[8,0,-12],
    '从智谷三街上空回望橙泽路和智谷大街。住宅楼高度与远处天际线为估算。')
  streetLevel(site,frame(plots.plasma),frame(plots.center))
}
