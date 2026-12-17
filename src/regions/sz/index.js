import {skyline} from '../skyline.js'
import {build as town,lakeBed} from './town.js'
import {build as oldTeaching} from './abc.js'
import {build as courtyards} from './cde.js'
import {build as academic} from './fg.js'
import {build as mainHall} from './h.js'
import {build as workshops} from './lab.js'
import {build as science} from './research.js'
import {build as dormitories} from './dorm.js'
import {build as canteens} from './canteen.js'
import {build as sports} from './sport.js'
import {build as design} from './design.js'
import {build as library} from './library.js'
import {build as city} from './context.js'
import {build as landmarks} from './gate.js'
import {build as river, riverBed} from './water.js'
import {trackSites, build as gardens} from './green.js'
import {build as teaching} from './teaching.js'
import {build as streets} from './streets.js'

// Campus visitor map re-scaled to a 1280-unit coordinate grid. The library
// spine and track give a cross-check on scale. See docs/深圳校区.md.
const m=1.84
function ease(t) {
  t=Math.min(1,Math.max(0,t))
  return t*t*(3-2*t)
}
function rise(x,z,cx,cz,a,b) {
  return ease(1-((x-cx)/a)**2-((z-cz)/b)**2)
}
function elevation(x,z) {
  const u=x/m, v=z/m
  const ridge=rise(u,v,765,535,111,85)*34+rise(u,v,823,551,94,58)*22+
    rise(u,v,712,555,47,45)*10 + rise(u,v,701,465,52,55)*12
  // The northern ridge recedes at both campus gates along Lishui Road.
  const north=ease((94+77*ease(1-((u-534)/192)**2)-v)/63), south=ease((v-827)/116)
  const grain=1+.071*Math.sin(x*.024+z*.018)+.045*Math.sin((x-z)*.018)
  // Soft ramps into the new precinct and the hillside above the lychee grove.
  const link=ease((v-530)/48)*ease((u-345)/15)
  const terrace=Math.max(link,ease((v-631)/8)*ease((u-329)/14),
    ease((u-464)/32)*ease((v-448)/18)*ease((644-u+(v-520)*1.5)/35))
  return riverBed(x,z) + lakeBed(u,v) + terrace*3 + grain*(ridge+4.4*rise(u,v,341,551,47,25)
    + 6.7*rise(u,v,404,565,53,24)+north*(32+9*Math.sin(x*.008)+14*Math.sin(x*.0041))
    +south*(9+5*Math.cos(x*.009)))
}

export function build(kit) {
  kit.terrain(elevation,[30*m,45*m,1120*m,920*m],'#789757')
  // The terrain renderer cuts the highest surfaces first. Queue all routes,
  // including module-local paths, to keep lane paint and sidewalk edges visible.
  const surfaces=Object.create(kit), paving=[]
  surfaces.road=(points,w,c,bias=.045)=>paving.push([points,w,c,bias])
  const k=trackSites(surfaces)
  k.stop('深圳校区 · 主楼中轴',[681*m,143,715*m],[552*m,35,612*m],
    '沿新校区中轴看主楼、教学楼群与荔园高层公寓。校图定位，场地标高及远景按公开照片估绘。')
  mainHall(k)
  landmarks(k)
  teaching(k)
  workshops(k)
  science(k)
  oldTeaching(k)
  courtyards(k)
  academic(k)
  canteens(k)
  dormitories(k)
  sports(k)
  design(k)
  library(k)
  river(k)
  city(k)
  streets(k)
  town(k)
  gardens(k)
  skyline(k,'sz')
  for(const segment of paving.sort((a,b)=>b[3]-a[3])) kit.road(...segment)
}
