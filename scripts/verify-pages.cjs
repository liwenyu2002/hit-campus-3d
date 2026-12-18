// Exercise the production resource selector with cold caches and real parts.
// The default home card is Hexing Road. Check all deep-link districts too.
const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const site='dist/site/'
const shell=fs.readFileSync(site+'index.html','utf8')
const catalog=JSON.parse(shell.split('const catalog=')[1].split('\n')[0])
const loader=fs.readFileSync('src/pages.js','utf8')
assert(shell.includes(loader))
const {Blob}=require('node:buffer')
async function verify(i,mobile){
 const urls=[]
 const test=vm.createContext({
  Blob,Response,DecompressionStream,AbortController,DOMException,console,setTimeout,
  document:{hidden:false},navigator:{userAgentData:{mobile}},get:()=>null,
  frame:null,page:0,catalog,
  fetch:async url=>{
   urls.push(url)
   return new Response(fs.readFileSync(path.resolve(site,url)))
  }
 })
 vm.runInContext(loader,test)
 test.resetNetwork()
 test.prime(i,false)
 test.page=1
 test.enterNetwork(1,'#view-'+i+'-0')
 const [maps,local]=await Promise.all(['textures','district'+i].map(k=>test.raw(k).then(JSON.parse)))
 const fonts=JSON.parse(await test.raw('lettering'))
 assert.deepEqual(Object.keys(fonts),['CampusSans','CampusBrush','CampusSong'])
 for(const data of Object.values(fonts))assert.equal(Buffer.from(data,'base64').toString('ascii',0,4),'wOF2')
 assert(catalog.lettering.size<170000,'Sign faces exceed 170 kB')
 assert(maps.stream&&local.stream&&local.air46&&local.light46)
 assert.equal(new Set(urls).size,urls.length,'downloaded a part twice on entry')
 assert(urls.every(url=>new RegExp('^./a/(html1|starter|lettering|core'+i+')-').test(url)))
 const bytes=urls.reduce((n,url)=>n+fs.statSync(path.resolve(site,url)).size,0)
 assert(bytes-catalog.lettering.size<[11000000,5900000,7900000][i], 'Pages starter is too large')
 for(const key of Object.values(local.ref))assert(local.images[key]||maps.shared[key])
 for(const key of ['commonHD','surfaceHD','compact','domeHD','photos'+i])assert(catalog[key].size>0)
 console.log('Verified Pages district',i,bytes,'bytes through first draw')
 urls.length=0
 test.resetNetwork()
 test.hash='#region-'+['wh','sz','sim'][i]+'-0'
 test.enterNetwork(1,test.hash)
 test.base64Text=async blob=>Buffer.from(await blob.arrayBuffer()).toString('base64')
 const encoded=await test.raw('html1')
 const pack=JSON.parse(await test.raw('regionalFinishes'))
 assert.equal(pack.tiles.length,6)
 assert.equal(pack.canopy.length,3)
 for(const {src,relief,width} of pack.canopy){
   assert(src.startsWith('data:image/webp;base64,') && width>0)
   assert.equal(Buffer.from(relief,'base64').length,3*4*9*9)
 }
 const rooms=JSON.parse(await test.raw('roomFinishes'))
 assert.deepEqual(rooms.map(x=>x.id),['oak_veneer_01','marble_01','terrazzo_tiles'])
 assert(urls.every(url=>/^\.\/a\/(html1|starter|lettering|regionalFinishes|roomFinishes)-/.test(url)))
 const region=require('node:zlib').gunzipSync(Buffer.from(encoded,'base64')).toString()
 assert(region.includes('const META=') && region.includes('id="tabs"') && !region.includes('tour52'))
 assert(!catalog.htmlRegions)
 assert(region.includes(',REFS=[];'),'the materials index should not delay startup')
 const references=await test.raw('references')
 assert.equal(references,require('./references.cjs'))
 assert(!region.includes(references))
 assert(!region.includes(fonts.CampusSans))
 assert(!region.includes(pack.canopy[0].src),'Tree rasters must stay in the regional pack')
 // Export must still select the original district, with unmodified image ids.
 test.resetNetwork();test.page=0;test.enterNetwork(0,'')
 const full=JSON.parse(await test.raw('district'+i))
 assert.equal(local.geo,full.geo)
 assert.deepEqual(local.ref,full.ref)
 assert(!full.stream)
}
;(async()=>{for(const i of [2,0,1])await verify(i,i===1)})().catch(e=>{console.error(e);process.exitCode=1})
