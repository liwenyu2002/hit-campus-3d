'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const crypto = require('node:crypto')
process.chdir(path.resolve(__dirname, '..'))

const read = file => fs.readFileSync(file, 'utf8')
const file = 'dist/哈工大本部-单文件漫游.html'
const bytes = fs.readFileSync(file)
const start = Buffer.from('<script type="application/octet-stream" id="b-')
const end = Buffer.from('</script>')
const assets = new Map()
let cursor = 0
while ((cursor = bytes.indexOf(start, cursor)) !== -1) {
  const i = cursor + start.length
  const j = bytes.indexOf('">', i)
  const key = bytes.toString('ascii', i, j)
  const k = bytes.indexOf(end, j + 2)
  assert(!assets.has(key) && k > j, key)
  assets.set(key, bytes.subarray(j + 2, k))
  cursor = k + end.length
}
assert.equal(assets.size, 65)
assert(bytes.subarray(-128).toString().includes('ready28()'))
for (let i = 0; i < 4; i++) {
  const app = zlib.gunzipSync(Buffer.from(assets.get('html' + i).toString(), 'base64')).toString()
  assert.match(app, /<!doctype html>/i)
  assert(app.includes('parent.bundle28'))
  assert(!app.includes('__BUNDLE__'))
  if (i === 1) {
    const campusIds=['0','1','2','wh','sz','sim']
    const choices=app.match(/<nav id="tabs"[^>]*>(.*?)<\/nav>/s)[1]
    assert.deepEqual([...choices.matchAll(/data-id="(\w+)"/g)].map(m=>m[1]),campusIds)
    assert.deepEqual([...choices.matchAll(/option value="(\w+)"/g)].map(m=>m[1]),campusIds)
    for(const id of ['world','tabs','radar','query','views','light','campusChoice'])
      assert.equal(app.split('id="'+id+'"').length,2,'one shared '+id)
    for(const plant of require('../src/data/canopy.json'))assert(app.includes(plant.src))
    assert(app.includes('window.siteLettering=') && app.includes('loadLettering()'))
    assert(app.includes('window.roomMaterials=') && app.includes('window.siteMaterials='))
    assert(!app.includes('id="tour52"') && !app.includes('area52'))
    assert(app.includes('rise29') && app.includes('sink29'))
    assert(app.includes('ShiftLeft') && app.includes('Space'))
    for (const control of ['splat','splatReplay','splatOptions','saveSplat']) assert.equal(app.split('id="'+control+'"').length,2)
    assert(app.includes('KeyG') && app.includes('aria-keyshortcuts="G"'))
  }
}
for (const name of fs.readdirSync('resources/model').filter(n => n.endsWith('.js'))) {
  const key = path.basename(name, '.js')
  const src = read('resources/model/' + name).trim()
  const prefix = 'window.hitRegister26("' + key + '",'
  assert(src.startsWith(prefix) && src.endsWith(');'), key)
  const payload = JSON.parse(assets.get(key).toString())
  assert.deepEqual(payload, JSON.parse(src.slice(prefix.length, -2)), key)
  if (key.startsWith('district')) {
    assert.match(payload.terrain30, /^data:image\/png;base64,/)
    const field = Buffer.from(payload.terrain30.split(',')[1], 'base64')
    assert.equal(field.readUInt32BE(0), 0x89504e47)
    assert(field.readUInt32BE(16) >= 1500 && field.readUInt32BE(20) >= 1500, key)
    assert.equal(field[24], 8)
    assert.equal(field[25], 2) // lossless RGB, one ID and two distance fields
  }
  if (key.startsWith('head')) {
    assert(read('index.html').includes(JSON.stringify({fname: payload.fname, size: payload.size, hash: payload.hash})), key + ' export metadata')
    const header = zlib.gunzipSync(Buffer.from(payload.header, 'base64'))
    assert.equal(header.toString('ascii', 0, 4), 'glTF')
    assert.equal(header.readUInt32LE(8), payload.size)
    assert.match(payload.hash, /^[a-f0-9]{64}$/)
  }
  if (key.startsWith('page')) {
    assert.match(zlib.gunzipSync(Buffer.from(payload.zip, 'base64')).toString(), /<!doctype html>/i)
  }
}
// Permanent links and model labels must refer to the same two distinct plazas.
const campus = JSON.parse(read('src/data/meta.json'))[2]
const source = read('src/viewer.js')
const cameras = JSON.parse(source.match(/^const close=(.*)$/m)[1])[2]
for (const [name, id] of [['卧震苍穹广场', 7], ['快舟科普展区', 46]]) {
  const landmarks = campus.items.filter(a => a[0] === name)
  assert.equal(landmarks.length, 1)
  assert.equal(cameras[id][0], name)
  const [, x, z] = landmarks[0]
  const [, cx, , cz] = cameras[id]
  assert(Math.hypot(x - cx, z - cz) < 32, name)
}
assert(Math.hypot(cameras[7][1] - cameras[46][1], cameras[7][3] - cameras[46][3]) > 70)
// Existing shared links must keep opening the intended campus and subject.
const locations = JSON.parse(read('src/data/meta.json'))
const viewsByCampus = JSON.parse(source.match(/^const close=(.*)$/m)[1])
const indexByCampus = JSON.parse(source.match(/^ const locator=(.*)$/m)[1])
for (const [area, id, name] of [
  [0, 89, '诚意楼'], [0, 159, '网信办 · 22 号楼'], [0, 160, '诚意楼'],
  [2, 50, '2A 栋'], [2, 51, '航天馆'], [2, 52, '卧震苍穹广场']
]) {
  assert.equal(indexByCampus[area][id], name)
  assert.equal(locations[area].items.filter(item => item[0] === name).length, 1)
  const pose = viewsByCampus[area][id]
  assert.equal(pose.length, 7)
  assert(pose.slice(1).every(Number.isFinite))
}
assert.equal(locations[0].items.filter(item => item[0] === '综合楼').length, 1)
const items = page => JSON.parse(read(page).match(/const items=(\[[^\n]+\])/)[1])
const panoramas = items('光线追踪全景漫游.html')
const pairs = items('同机位光影对照.html')
assert.equal(panoramas.length, 12)
assert.equal(pairs.length, 19)
const checked = new Set()
for (const item of [...panoramas, ...pairs]) {
  for (const asset of [item.photo, item.hi, item.before, item.after].filter(Boolean)) {
    const data = assets.get(asset.id).toString()
    const image = Buffer.from(data, 'base64')
    assert.equal(image.readUInt16BE(0), 0xffd8)
    assert(!image.includes('Blender:File:'), asset.id + ' contains local project metadata')
    assert.equal(image.length, asset.bytes)
    assert.equal(read(asset.src).trim(), 'window.__hitJPEG("' + asset.id + '","' + data + '");')
    checked.add(asset.id)
  }
}
assert.equal(checked.size, 50)
console.log('Verified all four pages, 11 model blocks and 50 images.')
console.log('SHA256', crypto.createHash('sha256').update(bytes).digest('hex'), file)
// Run the actual interpolation used by the browser, including both transfers.
const lineModule = {exports:{}}
const routeCode = require('esbuild').buildSync({
  entryPoints: ['src/bus/line.js'], platform: 'node', bundle: true, write: false
}).outputFiles[0].text
new Function('module','exports',routeCode)(lineModule,lineModule.exports)
const route = lineModule.exports.service()
const order = '机械楼 电机楼 明德楼 理学楼 A08公寓 A01公寓 A15公寓 工大嘉园 A17公寓 科学园2A栋 航天馆 南苑餐厅 保卫处 工大嘉园 A15公寓 A01公寓 A08公寓 理学楼 明德楼 电机楼'.split(' ')
assert.deepEqual(route.stops.map(s=>s.name),order)
for(const stop of route.stops){
  const p=route.at(stop.t+.3)
  assert.equal(p.dwell?.id,stop.id)
  assert.equal(p.next.id,(stop.id+1)%order.length)
  assert.equal(p.v,0)
}
for(let t=0;t<route.period;t+=.18){
  const {x,z,v,yaw,area}=route.at(t)
  assert([x,z,v,yaw].every(Number.isFinite)&&v>=0&&(area===0||area===2))
}
assert.equal(route.at(route.period+.3).dwell.id,0)
console.log('Verified campus shuttle stops, district transitions and wraparound.')
assert.match(viewsByCampus[0][160][0], /玻璃外挂电梯/)
const lift = require('node:vm').runInNewContext(
  read('src/chenyiLift.js').replaceAll('export function ', 'function ')+'\n;({liftLevel,liftHeight})'
)
assert.equal(lift.liftLevel(315.4,-443),0)
assert(lift.liftHeight(315.4,-443)>23)
assert.equal(lift.liftLevel(313.2,-446),null)
const steps=[6.8,6.5,6.2,5.9,5.55,5.2,4.9].map(d=>lift.liftLevel(313.2,-437.727-d))
assert(steps.every((h,j)=>h>(steps[j-1]||101)&&h-(steps[j-1]||101)<=9))
// Check survey registration and walk/flight agreement without a browser.
const esbuild = require('esbuild')
const checks = {}
const compiled = esbuild.buildSync({
 stdin:{contents:`export * from './src/renewal46.js'; export * from './src/relief.js';export * from './src/gate42.js'
 export * from './src/shops42.js';export * from './src/arena42.js'; export * from './src/chunks48.js'
 export {writeSplats,formationClock} from './src/gaussians.js'`,resolveDir:process.cwd()},
 platform:'node',format:'cjs',external:['three'],bundle:true,write:false
})
require('node:vm').runInNewContext(compiled.outputFiles[0].text, {module:checks,require})
const terrain = checks.exports
{
 const clock=terrain.formationClock(400)
 assert.equal(clock.progress,1)
 clock.setPlaying(true)
 assert.equal(clock.advance(8300,false),0)
 assert.equal(clock.advance(9100,true),0)
 assert.equal(clock.advance(9200,true),.25)
 assert.equal(clock.advance(9300,false),.25)
 assert.equal(clock.advance(18000,true),.25)
 assert.equal(clock.advance(18800,true),.5)
 assert.equal(clock.advance(18900,true),.75)
 assert.equal(clock.advance(19000,true),1)
 assert.equal(clock.advance(19100,true),1)
 clock.setPlaying(true)
 assert.equal(clock.progress,0)
 clock.setPlaying(false)
 assert.equal(clock.progress,1)
}
assert(terrain.relief(0,0,0)-terrain.relief(0,699,-682)>9)
for(const [x,z] of [[0,0],[65,41],[-350,217],[375,-334]]){
 assert.equal(terrain.relief(2,x,z),terrain.relief(0,x+1350,z-1070))
}
for(const [x,z,y] of [[151,78,109],[174,79,101],[205,56,101],[151,71,0]]){
 assert.equal(terrain.gateLevel42(x,z),y)
}
assert(terrain.gateAir42(174,79)>4)
assert.equal(terrain.shopsLevel42(419,-490),0)
assert.equal(terrain.shopsLevel42(419,-476),108)
assert(terrain.arenaHeight42(470,-250.8)>9)
assert.equal(terrain.arenaHeight42(470,-231.875),0)
const branches=JSON.parse(source.match(/^const levels=(.*)$/m)[1])
terrain.arenaRoute42(branches,viewsByCampus)
const x2=branches[0].find(o=>o.name==='正心楼暖廊'&&Math.abs(o.y-5.954)<.002)
assert(x2.outer.some(([x,z])=>x>479&&z< -249))
assert.equal(viewsByCampus[0][85][3],-250.8)
for(let i=161;i<=166;i++){
 const label=indexByCampus[0][i]
 assert.equal(locations[0].items.filter(o=>o[0]===label).length,1,label)
 assert(viewsByCampus[0][i].slice(1).every(Number.isFinite))
}
console.log('Verified terrain offsets, new views, gate, parcel hall and X2 branch.')
const grids=JSON.parse(read('src/data/relief.json'))
assert.equal(grids.length,2)
for(const [district,rows] of grids.entries()){
 const width=district?91:181
 assert.equal(rows.length,district?91:121)
 let prev
 for(const [r,deltas] of rows.entries()){
  assert.equal(deltas.length,width)
  let cm=0
  const heights=deltas.map((delta,c)=>{
   cm+=delta
   assert(Number.isInteger(cm) && cm>=-1600 && cm<63936)
   if(c) assert(Math.abs(delta)<110)
   if(prev) assert(Math.abs(cm-prev[c])<110)
   const x=c*20-(district?900:1200),z=r*20-(district?1200:1800)
   assert(Math.abs(terrain.relief(district,x,z)*100-cm)<1e-6)
   return cm
  })
  prev=heights
 }
}
console.log('Verified the elevation and grade of both terrain grids.')

// The front pass straddles a high-byte rollover on the slope. Even a smooth
// CPU trajectory will bounce if the GPU filters the two bytes independently.
const three = require('three')
// Synthetic MRT readback. Retain the two end points across the 64-row strip
// boundary and discard all empty cells between them.
{
 const packed=(a,b)=>three.DataUtils.toHalfFloat(a) | three.DataUtils.toHalfFloat(b)<<16
 const cloud={width:2,height:65}
 const renderer={readRenderTargetPixels(target,x,y,w,h,out,face,attachment){
  assert.equal(target,cloud)
  out.fill(0)
  const j=y===0?0:4
  if(!attachment){
   new Float32Array(out.buffer).set([12.25,-1,y],j)
   out[j+3]=packed(.5,1.5)
  }else out.set([0x7fff,0,packed(1,0),packed(1,.97)],j)
 }}
 const data=Buffer.from(terrain.writeSplats(renderer,cloud))
 assert.equal(data.length,64)
 for(const i of [0,32]){
  assert.deepEqual([0,4,8,12,16].map(k=>data.readFloatLE(i+k)),[12.25,-1,i*2,.5,.75])
  assert(Math.abs(data.readFloatLE(i+20)-.075)<1e-7)
  assert.deepEqual([...data.subarray(i+24,i+32)],[255,0,255,247,255,128,128,128])
 }
 console.log('Verified world coordinates, scales, colour, opacity and quaternion in the Gaussian export.')
}
const standard = three.ShaderLib.standard
const heightMap = standard.uniforms.reliefGrid.value
assert.equal(heightMap.minFilter,three.NearestFilter)
assert.equal(heightMap.magFilter,three.NearestFilter)
assert.match(standard.vertexShader,/texelFetch\(reliefGrid,/)
assert.doesNotMatch(standard.vertexShader,/texture(?:Lod)?\(reliefGrid,/)
for(const longitudinal of [-2.59,-1.496,0,1.482,2.58]){
 let previous
 for(let frame=0;frame<8*60;frame++){
  const p=route.at(220.55+29+frame/60)
  const h=terrain.relief(p.area,p.x+Math.sin(p.yaw)*longitudinal,p.z+Math.cos(p.yaw)*longitudinal)
  if(previous!==undefined)assert(Math.abs(h-previous)<.005)
  previous=h
 }
}
console.log('Verified continuous shuttle height through the front tracking shot.')

// Compare every packed GPU terrain cell with the original centimetre grids.
assert.equal(heightMap.type,three.FloatType)
assert.equal(heightMap.format,three.RGBAFormat)
for(const [district,rows] of grids.entries()){
 const grid=rows.map(row=>{
  let total=0
  return row.map(delta=>Math.fround((total+=delta)*Math.fround(.01)))
 })
 for(let r=0;r<grid.length-1;r++)for(let c=0;c<grid[r].length-1;c++){
  const at=4*((121*district+r)*heightMap.image.width+c)
  for(let j=0;j<4;j++)assert.equal(heightMap.image.data[at+j],grid[r+(j>>1)][c+(j&1)])
 }
}
console.log('Verified packed terrain elevations for the flight shader.')

// No grid-boundary omissions, including overhanging objects and shifted peers.
{
 const bounds=new Float32Array(4*110)
 for(let j=0;j<110;j++)bounds.set([j*3-154,2*j%13,11*j%90-45,j%7+.1],4*j)
 const cells=terrain.instanceCells(bounds),seen=new Set()
 const camera=new three.PerspectiveCamera(68,1.6,.3,250)
 camera.position.set(5,13,20);camera.lookAt(-23,4,-29);camera.updateMatrixWorld()
 const view=new three.Frustum().setFromProjectionMatrix(new three.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const c of cells){
  const mask=terrain.planeMask(view.planes,c.x,c.y,c.z,c.w,c.h,c.d)
  for(const j of c.rows){
   assert(!seen.has(j));seen.add(j)
   const s=new three.Sphere(new three.Vector3().fromArray(bounds,4*j),bounds[4*j+3])
   if(view.intersectsSphere(s))assert.notEqual(mask,-1)
   if(mask===0)assert(view.planes.every(p=>p.distanceToPoint(s.center)>=s.radius))
  }
 }
 assert.equal(seen.size,110)
 const g=new three.BufferGeometry(),owner=new three.Mesh(g)
 const points=[],faces=[]
 for(let k=0;k<3;k++){
  const x=k===1?330:0
  points.push(x,0,-10,x+1,0,-10,x,1,-10)
  for(let j=0;j<4224;j++)faces.push(k*3,k*3+1,k*3+2)
 }
 g.setAttribute('position',new three.Float32BufferAttribute(points,3));g.setIndex(faces)
 terrain.preparePackets(g,owner)
 const alt=terrain.visiblePackets(g,view.planes,owner.matrixWorld,owner).alt
 assert.equal(alt.index,g.index)
 assert.equal(alt.groups.length,2)
 assert.equal(alt.groups[0].start,0)
 assert.equal(alt.groups[1].start+alt.groups[1].count,g.index.count)
 terrain.visiblePackets(g,view.planes,new three.Matrix4().makeTranslation(950,0,0),owner)
 assert.equal(alt.groups.length,0)
 assert.equal(g.groups.length,0)
 g.dispose()
 assert.equal(terrain.visiblePackets(g,view.planes,owner.matrixWorld,owner),null)
}
console.log('Verified spatial culling, draw ranges and shared buffers.')

// Old and new states share the same asset pool but switch independently.
const sites=terrain.renewalSites46
function testDistrict(){
 const root=new three.Group()
 for(const site of sites){
  const o=new three.Mesh(new three.BoxGeometry(4,site.height,4))
  o.userData.label=site.labels[0];root.add(o)
 }
 const facade=new three.Group()
 facade.transforms26=[[5,-144],[-101,-174],[95,48]].map(([x,z])=>({position:{x,z}}))
 root.add(facade)
 terrain.renewal46(three,root,(_,group,part)=>{
  assert.equal(part.length,1)
  group.add(new three.Group())
 })
 assert.equal(facade.transforms26.length,1)
 assert.equal(facade.transforms26[0].position.x,95)
 return root
}
const historyRoot=testDistrict()
const yifu=terrain.siteAt47(12,-142),dongli=terrain.siteAt47(-100,-170)
assert.equal(yifu,terrain.siteName47('逸夫楼旧址'))
assert.equal(dongli,terrain.siteName47('东力楼旧址'))
assert.notEqual(yifu,dongli)
assert(!terrain.siteAt47(-100,-212))
const progress=site=>terrain.progress47(historyRoot,site)
assert(terrain.toggle47(three,historyRoot,yifu,false))
terrain.frame47(historyRoot,1.3)
const halfway=progress(yifu)
assert(halfway>0&&halfway<1)
assert.equal(progress(dongli),0)
terrain.toggle47(three,historyRoot,yifu,false)
assert.equal(progress(yifu),halfway)
terrain.frame47(historyRoot,.3)
assert(progress(yifu)<halfway)
terrain.toggle47(three,historyRoot,dongli,true)
terrain.frame47(historyRoot,3)
assert.equal(progress(yifu),0)
assert.equal(progress(dongli),1)
assert.equal(terrain.frame47(historyRoot,.1),0)
const remounted=testDistrict()
assert(remounted.getObjectByName('东力楼 · 拆前复原').visible)
assert(!remounted.getObjectByName('东力楼 · 施工现状').visible)
assert(remounted.getObjectByName('逸夫楼 · 施工现状').visible)
console.log('Verified the two historic buildings, mid-rise reversal and remount.')

// Exercise the newly connected park with the same Three.js geometry as the
// viewer. No WebGL canvas, network, or external reference imagery is needed.
{
 const source=esbuild.buildSync({
  stdin:{contents:`export * from './src/bridge53.js'
   export * from './src/boardwalk53.js'
   export * from './src/plot52.js'`,resolveDir:process.cwd()},
  platform:'node',format:'cjs',bundle:true,write:false
 }).outputFiles[0].text
 const park={exports:{}},box={children:[],closest:()=>({querySelector:()=>({})}),
  append(node){this.children.push(node)},replaceChildren(){this.children.length=0}}
 const doc={getElementById:()=>box,createElement:()=>({dataset:{},setAttribute(){}})}
 new Function('module','document','matchMedia',source)(park,doc,()=>({matches:false}))
 const api=park.exports
 const group=new three.Group(),nav={level:()=>101,obstacle:()=>0}
 api.bridge53(three,group,2,nav)
 api.boardwalk53(three,group,2,undefined,nav)
 const path=api.boardwalkCurve53(three)
 const lamp=group.getObjectByName('科学园 · 桥头灯').position
 assert(path.getLength()>85&&path.getLength()<91)
 const turf=api.timberMargin55(three)
 for(let j=0;j<=512;j++){
  const p=path.getPointAt(j/512),t=path.getTangentAt(j/512)
  for(const side of [-1,1]){
   assert(turf(p.x+side*.83*t.z,p.z-side*.83*t.x,1)<0)
   assert(turf(p.x+side*1.65*t.z,p.z-side*1.65*t.x,1)>.43)
  }
 }
 assert.equal(turf(110,-110,.75),.75)
 // Timber stops at the soil edge. The open paved corner leads to the
 // bridge, and the fixture is mounted on the near stone newel.
 assert(path.getPointAt(1).distanceTo(new three.Vector3(91.25,0,-60.25))<.01)
 assert(Math.hypot(lamp.x-102.807802,lamp.z+52.981434)<.01)
 assert(Math.abs(lamp.y+1.067-1.207)<.001)
 assert(nav.obstacle(lamp.x,lamp.z)>4)
 assert.equal(nav.level(lamp.x,lamp.z),0)
 let prev=101
 for(const {x,z} of path.getSpacedPoints(1000)){
  const level=nav.level(x,z)
  assert(level>=101&&level<=108&&Math.abs(level-prev)<=2)
  prev=level
 }
 for(let k=0;k<=90;k++){
  const t=k/90
  assert(nav.level(91.25+7.314*t,-60.25+3.834*t)>0)
 }
 prev=101
 for(let k=0;k<=400;k++){
  const t=k/400,x=98.564+38.694*t,z=-56.416-7.622*t
  const level=nav.level(x,z)
  assert(level>=101&&Math.abs(level-prev)<=2)
  if(k===240)assert(level>140)
  prev=level
 }
 const site='A21 公寓建设区',tent=new three.Group()
 tent.name=site;group.add(tent)
 api.attachPlot52(three,group)
 api.panel52(site,group,()=>{})
 const old=group.getObjectByName('2G 栋')
 const choose=k=>box.children.find(b=>b.dataset.scene===k).onclick()
 const advance=d=>api.frame52(group,d)
 const checkPlot=(a,b,h)=>{
  assert.equal(tent.visible,a);assert.equal(old.visible,b)
  assert.equal(api.plotHeight52(28,-220),h)
 }
 checkPlot(false,false,0)
 choose('tent');advance(2);checkPlot(true,false,42.1)
 choose('old');advance(.8);assert(tent.visible&&!old.visible)
 advance(.5);advance(2);checkPlot(false,true,20.404)
 choose('today');advance(.2);choose('old');advance(2);checkPlot(false,true,20.404)
 choose('today');advance(2);checkPlot(false,false,0)
 console.log('Verified woodland walk, lamp clearance, bridge and A21 history controls.')
}

// Cast through the actual meshes so these close-ups can be checked without WebGL.
{
 const scene={exports:{}}
 const code=esbuild.buildSync({
  stdin:{contents:"export {coach} from './src/bus/vehicle.js'; export {anniversary} from './src/anniversary.js'",resolveDir:process.cwd()},
  platform:'node',format:'cjs',bundle:true,write:false
 }).outputFiles[0].text
 new Function('module','exports',code)(scene,scene.exports)
 const ray=new three.Raycaster()
 const bus=new three.Mesh(scene.exports.coach(),new three.MeshBasicMaterial({side:three.DoubleSide}))
 // Both rear pillars must stay behind the livery, including the flat part of the fillet.
 for(const side of [-1,1])for(const z of [2.382,2.4])for(const y of [.86,1.08]){
  ray.set(new three.Vector3(2*side,y,z),new three.Vector3(-side,0,0))
  const [panel,pillar]=ray.intersectObject(bus)
  assert(Math.abs(panel.point.x*side-.958)<.0001)
  assert(pillar.distance-panel.distance>.005)
 }
 const root=new three.Group(),old=new three.Group()
 old.name='校庆景观'
 root.add(old)
 const dusk={value:0}
 scene.exports.anniversary({...three,TextureLoader:class {load(){return new three.Texture()}}},root,0,dusk)
 const rings=root.getObjectByName('106周年 · 红白飘带')
 rings.updateMatrixWorld(true)
 const front=rings.getObjectByName('哈尔滨工业大学建校106周年纪念 · 原牌')
 const metal=rings.getObjectByName('雕塑 · 红漆金属')
 assert(metal.castShadow && metal.receiveShadow && front.receiveShadow)
 assert.notEqual(front.material.customProgramCacheKey(),metal.material.customProgramCacheKey())
 for(const obj of [metal,front]){
  const program={...three.ShaderLib.standard,uniforms:{}}
  obj.material.onBeforeCompile(program)
  assert.equal(program.uniforms.lampLevel,dusk)
  assert.match(program.fragmentShader,/if\(lampLevel>/)
 }
 // The centre and both sides of the circular cutout are open, with metal beyond them.
 const angle=Math.atan2(109,-72)
 for(const dr of [-18,-12,0,12,18]){
  const x=(466+(132.5+dr)*Math.cos(angle)-624)/128
  const y=.166+(1026-306+(132.5+dr)*Math.sin(angle))/128
  ray.set(rings.localToWorld(new three.Vector3(x,y,2)),new three.Vector3(0,0,-1))
  assert.equal(ray.intersectObject(rings).length===0,Math.abs(dr)<14.5)
 }
 console.log('Verified shuttle panel clearance and the through-hole in the anniversary sculpture.')
}

// A ray sample in camera coordinates must land on the same texel as a
// world-space receiver, including after the camera and sun move together.
{
 const lighting={exports:{}}
 const code=esbuild.buildSync({
  entryPoints:['src/sunlight.js'],platform:'node',format:'cjs',bundle:true,write:false
 }).outputFiles[0].text
 new Function('module','exports',code)(lighting,lighting.exports)
 const uniforms={
  beam23:{value:new three.Vector3()},viewToSun:{value:new three.Matrix4()},
  sunDepth:{},heightAboveGround:{},scatterStrength:{}
 }
 const eye=new three.PerspectiveCamera(),sun=new three.DirectionalLight()
 const {shadow}=sun
 const update=enabled=>lighting.exports.bindAirLight(uniforms,eye,shadow,enabled)
 update(true)
 assert.equal(uniforms.scatterStrength.value,0)
 shadow.map=new three.WebGLRenderTarget(4,4)
 for(const dir of Object.values(require('../src/data/sun-directions.json'))){
  const toLight=new three.Vector3(...dir).normalize()
  const origin=new three.Vector3(1350,0,-1070)
  sun.target.position.copy(origin)
  sun.position.copy(origin).addScaledVector(toLight,2560)
  sun.target.updateMatrixWorld()
  sun.updateMatrixWorld()
  shadow.camera.far=4600
  shadow.camera.updateProjectionMatrix()
  shadow.updateMatrices(sun)
  eye.position.copy(origin).add(new three.Vector3(4,11,7))
  eye.lookAt(origin)
  eye.updateMatrixWorld()
  update(true)
  assert.equal(uniforms.sunDepth.value,shadow.map.texture)
  assert.equal(uniforms.scatterStrength.value,1)
  assert(uniforms.beam23.value.distanceTo(toLight.transformDirection(eye.matrixWorldInverse))<1e-6)
  const point=origin.clone().add(new three.Vector3(1,.5,-2))
  const view=point.clone().applyMatrix4(eye.matrixWorldInverse)
  assert(view.applyMatrix4(uniforms.viewToSun.value).distanceTo(point.applyMatrix4(shadow.matrix))<1e-6)
  update(false)
  assert.equal(uniforms.scatterStrength.value,0)
 }
 shadow.map.dispose()
 console.log('Verified sunlight directions, shadow projection and night lighting.')
}

// Exercise the actual bridge decks, arcades and room footprints without
// a canvas. Browser checks additionally include trees and sampled terrain.
{
 const source=esbuild.buildSync({
  stdin:{contents:`export {spatial} from './src/regions/kit.js'
   export {enclose,edgeLines} from './src/perimeter.js'
   export {jointHeight} from './src/joint.js'
   export {west,secondEdge,secondRoads,outdatedEdge} from './src/secondRoads.js'
   export {westHeight} from './src/westGate.js'
   export {refreshClock} from './src/frame-budget.js'
   export {stops51} from './src/inside51.js'
   export {streetStops,appendStreetViews} from './src/streetGuide.js'
   export {streetLevel} from './src/regions/sim/ground.js'
   export {plasma} from './src/regions/sim/plasma.js'
   export {build,lakeBed} from './src/regions/sz/town.js'
   export {S} from './src/regions/sz/precinct.js'
   export {riverBed} from './src/regions/sz/water.js'
   export {separateFinishes} from './src/regions/joints.js'`,resolveDir:process.cwd()},
  platform:'node',format:'cjs',bundle:true,write:false
 }).outputFiles[0].text
 const town={exports:{}}
 new Function('module','exports',source)(town,town.exports)
 const {build,S,riverBed,lakeBed,spatial,separateFinishes,streetStops,streetLevel,plasma}=town.exports
 const grid=spatial(),stops=[],lakes=[],noop=()=>{}
 const regional=JSON.parse(read('src/data/site-stops.json'))
 const local=JSON.parse(read('src/viewer.js').split('const close=')[1].split('\n')[0])
 assert.deepEqual([...new Set(streetStops.map(a=>a[0]))],[0,1,2,'wh','sz','sim'])
 town.exports.stops51.forEach((rooms,i)=>local[i].push(...rooms))
 // Five boardwalk stops precede the new walk views.
 local[2].push(...Array(5))
 town.exports.appendStreetViews(local)
 const {jointHeight,refreshClock}=town.exports
 const cadence=refreshClock()
 let now=0
 for(let i=0;i<14;i++)cadence.observe(now+=1000/30,false)
 assert.equal(cadence.ms,1000/60,'slow draws do not lower the display refresh estimate')
 for(let i=0;i<14;i++)cadence.observe(now+=1000/30,true)
 assert(Math.abs(cadence.ms-1000/30)<.01)
 cadence.observe(now+=1000/60,false)
 assert(Math.abs(cadence.ms-1000/60)<.01,'recover after idle display throttling')
 for(const id of [234,235,236,237,239,240,241,242]){
  const [name,x,,z]=local[0][id]
  assert.equal(jointHeight(x,z),.14,name+' needs clear ground')
 }
 for(let z=-169;z<45;z+=.5)assert.equal(jointHeight(-805.5,z),.14)
 for(let x=-829.5;x<-805.5;x+=.5)assert.equal(jointHeight(x,-169),.14)
 for(let z=-161;z<-135;z+=.5)assert.equal(jointHeight(-857.5,z),.14)
 for(const x of [-823.5,-787.5])assert.equal(jointHeight(x,76.5),.14)
 assert(jointHeight(-805.5,76.5)>9&&jointHeight(-790.7,37.5)>14)
 assert(jointHeight(-829.5,-213)>19&&jointHeight(-857.5,-131)>12)
 assert.equal(jointHeight(-669.12,-194),null,'the existing B model keeps its navigation')
 const groups=JSON.parse(require('./references.cjs'))
 const original=JSON.parse(read('src/data/refs.json'))
 assert.deepEqual(groups.slice(0,original.length),original,'landmark proof ids must stay stable')
 const materialLinks=new Set(original.flatMap(g=>g[1].map(r=>r[2])))
 for(const [title,rows] of groups.slice(original.length)){
  for(const [name,note,url] of rows){
   assert(name&&note&&/^https?:/.test(url)&&!materialLinks.has(url),title+' · '+name)
   materialLinks.add(url)
  }
 }
 for(const id of ['威海','深圳','松北'])assert(groups.some(([name])=>name.includes(id)))
 console.log('Verified joint campus, museum, idle refresh rate and',materialLinks.size,'reference URLs.')
 const sources=new Set()
 for(const [id,n,name,,source] of streetStops){
  const target=(typeof id==='number'?local[id][n][0]:regional[id][n]).replaceAll(' ','')
  const short=name.split(' · ')[1].replaceAll(' ','')
  assert(target.includes(short)||short.includes(target.replace('·','')),name+' needs a matching stop')
  assert(!sources.has(source));sources.add(source)
 }
 const {edgeLines,enclose}=town.exports
 const T=require('three')
 const gates=[
  [0,[[167,78],[134,78],[584,89],[706,-333],[-823.5,76.5],[-787.5,76.5],[-805.5,-152]]],
  [1,[[0,93],[-342,-256],[-193.7,-268.2]]],
  [2,[[407,-308],[-400,-21]]],
  ['wh',[[0,376.5],[-535.5,-544.2],[214.5,52.5],[-495,98.55]]],
  ['sz',[[481*1.84,701*1.84],[262*1.84,609*1.84],[234*1.84,415*1.84]]],
  ['sim',[[-197.8,-120],[199,-120]].map(([x,z])=>[x*.970296-z*.241922,z*.970296+x*.241922])]
 ]
 for(const [id,open] of gates){
  const posts=spatial(),root=new T.Group()
  enclose(T,root,id,()=>0,posts)
  for(const [x,z] of open)assert(!posts.blocked(x,1.71,z,1.5),id+' gate obstructed')
  let length=0
  for(const line of edgeLines(id))for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z)
   length+=d
   for(let j=0;j<=Math.ceil(d);j++){
    const t=j/Math.ceil(d)
    assert(posts.blocked(x+t*(a-x),1.71,z+t*(b-z)),id+' missing collision')
   }
  }
  assert(length>1600)
  for(const run of route.runs.filter(run=>run.area===id))for(let j=0;j<run.metres;j+=.33){
   const {x,z}=run.pose(j)
   assert(!posts.blocked(x,1.71,z,1.26),id+' wall in bus lane at '+x+','+z)
  }
  console.log('Verified',id,Math.round(length),'m of model perimeter and gate clearances.')
 }
 const entries=spatial(),alphabet=new Set(read('scripts/fonts/signs.txt'))
 // Preserve the gap across the entire gate, including both walkways.
 const {west,westHeight,secondEdge,outdatedEdge,secondRoads}=town.exports
 const westWall=spatial()
 enclose(T,new T.Group(),1,()=>0,westWall)
 assert.deepEqual(locations[1].items.find(a=>a[0]==='西门').slice(1,3),west)
 for(const c of '哈尔滨工业大学西门碧水路学义路BISHUI LU')assert(alphabet.has(c),'Missing character '+c)
 for(const dy of [-5,-1.75,0,1.75,5])for(let x=-207;x<=-177;x+=.125){
  const z=west[1]+dy
  assert(!westWall.blocked(x,1.71,z,.29)&&!westHeight(x,z),'West gate obstructed at '+x+','+z)
  if(Math.abs(dy)<2)assert(secondEdge(x,z)<-1)
 }
 for(const road of secondRoads){
  for(const [x,z] of road.path)assert(secondEdge(x,z)<=-road.half+.01)
 }
 assert(westHeight(-192.6,-277.24)>3&&westHeight(-215.9,-295)>1)
 assert(!westHeight(-203.5,-295)&&!westHeight(-226.9,-295))
 assert(secondEdge(-158,-261)>3&&outdatedEdge(-158,-261))
 for(const j of [89,90,91]){
  const [label,x,,z]=local[1][j]
  assert(!westHeight(x,z)&&!westWall.blocked(x,1.71,z)&&secondEdge(x,z)<-.4,label)
 }
 console.log('Verified Second Campus road axes, sign glyphs, gate lanes and walkways.')
 const kit={
  h:()=>0,box:noop,cyl:noop,beam:noop,ball:noop,tree:noop,mesh:noop,road:noop,lamp:noop,poly:noop,windows:noop,
  block:(x,z,w,d,a,b,r=0)=>entries.add(x,z,w,d,a,b,r,false),
  floor:(x,z,w,d,y,r=0)=>entries.add(x,z,w,d,y,y,r,true),
  sign:text=>{for(const c of text)assert(alphabet.has(c),'Missing character '+c)},
  stop:noop
 }
 plasma(kit)
 streetLevel({...kit,stop:title=>assert.equal(title,regional.sim[21])},kit,{...kit,block:noop})
 let previous=.04
 for(let x=22;x>=9.8;x-=.05){
  const y=entries.floor(x,16.81,previous,.04)
  assert(!entries.blocked(x,y+1.7,16.81)&&Math.abs(y-previous)<.04,'B entrance ramp at '+x)
  previous=y
 }
 assert(Math.abs(previous-.61)<.01)
 console.log('Verified all street references and the B entrance ramp through to the landing.')
 const h=(x,z)=>riverBed(x,z)+lakeBed(x/S,z/S)
 build({
  h,box:noop,cyl:noop,beam:noop,ball:noop,tree:noop,
  mesh:obj=>{if(obj.name==='大学城 · 湖面')lakes.push(obj)},road:noop,lamp:noop,windows:noop,sign:noop,
  block:(x,z,w,d,b,t,a=0)=>grid.add(x,z,w,d,b,t,a,false),
  floor:(x,z,w,d,y,a=0)=>grid.add(x,z,w,d,y,y,a,true),
  stop:(name,eye,target)=>{
   assert([...eye,...target].every(Number.isFinite),name)
   assert(!grid.blocked(...eye),name)
   if(name==='清华 · 信息大楼'||name==='北大 · 镜湖'){
    const [x,y,z]=eye
    const base=grid.floor(x,z,y-1.7,h(x,z))
    assert(Math.abs(y-base-1.7)<.08,'Camera must stand on the deck at '+name)
   }
   stops.push(name)
  }
 })
 assert.equal(lakes.length,2)
 for(const pool of lakes){
  const {x,y,z}=pool.position
  assert(h(x,z)<y && y<0 && pool.material.normalMap)
 }
 assert.deepEqual(stops,regional.sz.slice(23,-1))
 for(const area of Object.keys(regional))assert.match(regional[area].at(-1),/围墙$/)
 function walk(name,path){
  let y
  for(let i=1;i<path.length;i++){
   const [u,v]=path[i-1],[x,z]=path[i]
   const n=Math.ceil(S*Math.hypot(x-u,z-v)/.11)
   for(let j=0;j<=n;j++){
    const a=S*(u+(x-u)*j/n),b=S*(v+(z-v)*j/n)
    const base=h(a,b)+.045
    const next=grid.floor(a,b,y??base,base)
    assert(Math.abs(next-(y??next))<.22&&next>-.1&&!grid.blocked(a,next+1.7,b),name+' at '+a+', '+b)
    y=next
   }
  }
 }
 walk('清华学术长廊',[[241,176],[313,176],[385,218],[443,251],[488,277]])
 walk('秋实路、校友林与彩虹桥',[[671,330],[671,267],[769,268],[853,298],[832,350]])
 walk('汇丰商学院中庭',[45,17.85,0,-36].map(d=>[529+d*Math.sin(Math.PI/9)/S,425+d*Math.cos(Math.PI/9)/S]))
 const slab=(x,w)=>[w,0,0,0,0,3,0,0,0,0,1,0,x,2,0,1]
 const wall=slab(0,8),trim=slab(0,1),adjacent=slab(5,2)
 const matrices=wall.concat(trim,adjacent)
 separateFinishes([{kind:'box',matrices}])
 assert.deepEqual(matrices.slice(0,16),wall)
 assert.deepEqual(matrices.slice(32),adjacent)
 assert(matrices[26]>1&&matrices[26]<1.03)
 console.log('Verified University Town links, two river crossings, PHBS, the promenade and facade depth.')
}
