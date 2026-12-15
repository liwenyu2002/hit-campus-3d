'use strict'
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('assert/strict')
process.chdir(require('node:path').resolve(__dirname,'..'))
const base='./',dest='dist/',out=dest+'哈工大本部-单文件漫游.html'
fs.mkdirSync(dest,{recursive:true})
const read=f=>fs.readFileSync(f,'utf8')
const boot=read('src/load.js').trim()
const inner='<script>'+read('src/bridge.js')+'</script>'
const block='(()=>{const inMemory=new Map();window.hitPart26=k=>{if(!inMemory.has(k)){inMemory.set(k,parent.bundle28.raw(k).then(JSON.parse).catch(err=>{inMemory.delete(k);throw err}))}return inMemory.get(k)};window.hitDrop26=k=>inMemory.delete(k)})();'
const fd=fs.openSync(out,'w')
function write(s){fs.writeFileSync(fd,s)}
const chunks=new Set()
function emit(id,s){
 assert(!chunks.has(id)&&!s.includes('<'),id)
 write('<script type="application/octet-stream" id="b-'+id+'">')
 write(s);write('</script><script>pack28("'+id+'")</script>\n');chunks.add(id)
}
write(read('src/standalone.html')+'\n')
const files=['index.html','哈工大本部三维全景.html','光线追踪全景漫游.html','同机位光影对照.html']
for(const [i,f] of files.entries()){
 let s=read(base+f)
 const sub=(a,b)=>{if(s.split(a).length!==2)throw Error('marker '+a.slice(0,80));s=s.replace(a,()=>b)}
 const part=['home','controls','pano','compare'][i]
 const folder='src/mobile/'
 const extra=ext=>i!==1&&fs.existsSync(folder+part+ext)?read(folder+part+ext):''
 const css=extra('.css'),js=extra('.js')
 sub('</head>',inner+'<style>'+css+'</style></head>')
 if(js)sub('</body>','<script>'+js+'<\/script></body>')
 if(i<2)sub(boot,block)
 if(!i){
  sub('哈工大本部 · 校园漫游','哈尔滨工业大学 · 校园漫游')
  sub('<link rel="stylesheet" href="src/mobile/home.css">','')
  sub("choose(i);location.hash='s'+i","choose(i);localRoute28('#s'+i)")
  sub('tag.src=script26(pair);document.head.append(tag)',"localPhoto28('c'+pair).then(data=>{if(t===counter)window.__hitJPEG('c'+pair,data)}).catch(()=>tag.onerror?.())")
  sub("tag.src='resources/photos/'+key+'.js';document.head.appendChild(tag)","localPhoto28(key).then(data=>window.__hitJPEG(key,data),reject)")
  s=s.replaceAll('请先完整解压，保留 resources 目录。','图片未载入，请检查文件或连接后重试。').replaceAll('资源缺失，请完整解压后重试。','资源缺失，请检查文件或连接后重试。')
  sub('公开影像重建　·　Blender Cycles 渲染　·　2026.12','单文件离线版　·　Blender Cycles 渲染　·　2026.12')
  sub('导出的网页可单独打开。若要在页面间跳转，请把三个网页放在同一文件夹。','本文件已包含全部浏览模式。下方可选导出单独页面，跨页跳转需将相关网页放在一起。')
 }else if(i===1){
  const esc=w=>Array.from(w,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')).join('')
  sub(esc('同一文件夹中的光追全景'),esc('本页内置的光追全景'))
  assert(s.includes('location.reload()'))
  s=s.replaceAll('location.reload()','localTry28(false)')
  sub('new URL(location.href)','new URL(parent.location.href)')
  const cap=s.match(/location\.replace\((\w+)\.href\)/)
  sub(cap[0],'localTry28(true)')
  sub('new URLSearchParams(location.search)','new URLSearchParams(parent.bundle28.soft?"software=1":"")')
  sub('class="p28actions">','class="p28actions"><a href="打开校园漫游.html">回首页</a>')
 }else{
  const a=s.indexOf('  script.async=true;script.src=a.src'),b=s.indexOf('  return wait',a)
  assert(a>0&&b>a)
  s=s.slice(0,a)+'  localPhoto28(a.id).then(data=>window.__hitJPEG(a.id,data)).catch(fail)\n'+s.slice(b)
  s=s.replaceAll('在新标签页打开同目录的三维全景','进入三维漫游').replaceAll('请检查同目录下的 resources/photos 文件夹是否完整','请检查文件完整性或网络连接').replaceAll('请检查 resources/photos 文件夹','请检查文件完整性或网络连接')
  sub("history.replaceState(null,'','#'+","localRoute28('#'+")
  sub("button.setAttribute('aria-expanded','true')","external('返回首页','打开校园漫游.html');button.setAttribute('aria-expanded','true')")
 }
 s=s.replaceAll('location.hash','window.startHash28')
 emit('html'+i,zlib.gzipSync(Buffer.from(s),{level:6}).toString('base64'))
}
for(const n of fs.readdirSync(base+'resources/model').filter(p=>p.endsWith('.js')).sort()){
 const name=n.slice(0,-3),a='window.hitRegister26("'+name+'",'
 let data=read(base+'resources/model/'+n).trim()
 assert(data.startsWith(a)&&data.endsWith(');'),name)
 data=data.slice(a.length,-2)
 // Keep the 4 largest blocks in compact ASCII. Assets are parsed only on demand.
 if(/[^\x00-\x7f]/.test(data))data=data.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
 emit(name,data)
}
for(const n of fs.readdirSync(base+'resources/photos').filter(p=>p.endsWith('.js')).sort()){
 const name=n.slice(0,-3),a='window.__hitJPEG("'+name+'","',text=read(base+'resources/photos/'+n).trim()
 assert(text.startsWith(a)&&text.endsWith('");'),name)
 emit(name,text.slice(a.length,-3))
}
assert.equal(chunks.size,65)
write('<script>ready28()</script></body></html>')
fs.closeSync(fd)
fs.copyFileSync('tools/手机扫码打开校园漫游.command',dest+'手机扫码打开校园漫游.command')
console.log(out,fs.statSync(out).size,chunks.size)
