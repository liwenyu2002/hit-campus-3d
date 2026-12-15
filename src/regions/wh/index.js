import {build as streetlife} from './streetlife.js'
import {build as research} from './research.js'
import {elevation} from './terrain.js'
import {build as roads} from './roads.js'
import {build as gate} from './gate.js'
import {build as main} from './main.js'
import {build as lake} from './lake.js'
import {build as teach} from './teach.js'
import {build as library} from './library.js'
import {build as gym} from './gym.js'
import {build as sports} from './sports.js'
import {build as dining} from './dining.js'
import {build as dorm} from './dorm.js'
import {build as heritage} from './heritage.js'
import {build as town} from './town.js'
import {build as coast} from './coast.js'
import {survey,build as plant} from './trees.js'

// Plan registration, height assumptions and sources in docs/威海校区.md.
export function build(kit) {
  kit.terrain(elevation,[-1850,-1650,1100,1200],'#809951')
  const k=survey(kit)
  k.stop('山海之间 · 威海校区',[119,153,307],[-33,34,-42],
    '沿南校门中轴俯瞰日月湖、音乐广场与主楼，西侧远望金海滩。楼群位置参照校区导览图，地势与间距为估算。')
  roads(k)
  gate(k)
  lake(k)
  main(k)
  research(k)
  teach(k)
  sports(k)
  heritage(k)
  dining(k)
  dorm(k)
  library(k)
  gym(k)
  town(k)
  coast(k)
  streetlife(k)
  k.stop('青春坡 · 工大时刻',[-78,27.6,-304],[-82.5,25.3,-319.5],
    '花钟位于青春坡，沿林荫路向北可到图书馆。花卉图案、坡度与指针位置按景观效果设计。')
  k.stop('北区山海全景',[-9,146,-425],[-232,40,-647],
    '从综合球类馆上空望向图书馆、探海楼和金海滩。楼群位置参照校图，山脊与海岸线依示意图和航拍估绘。')
  plant(k)
}
