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
 assert(maps.stream&&local.stream&&local.air46&&local.light46)
 assert.equal(new Set(urls).size,urls.length,'downloaded a part twice on entry')
 assert(urls.every(url=>new RegExp('^./a/(html1|starter|core'+i+')-').test(url)))
 const bytes=urls.reduce((n,url)=>n+fs.statSync(path.resolve(site,url)).size,0)
 assert(bytes<[11000000,5900000,7900000][i], 'Pages starter is too large')
 for(const key of Object.values(local.ref))assert(local.images[key]||maps.shared[key])
 for(const key of ['commonHD','surfaceHD','compact','domeHD','photos'+i])assert(catalog[key].size>0)
 console.log('Verified Pages district',i,bytes,'bytes through first draw')
 // Export must still select the original district, with unmodified image ids.
 test.resetNetwork();test.page=0;test.enterNetwork(0,'')
 const full=JSON.parse(await test.raw('district'+i))
 assert.equal(local.geo,full.geo)
 assert.deepEqual(local.ref,full.ref)
 assert(!full.stream)
}
;(async()=>{for(const i of [2,0,1])await verify(i,i===1)})().catch(e=>{console.error(e);process.exitCode=1})
