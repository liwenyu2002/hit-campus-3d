'use strict'
// The first ten groups have stable keys in the landmark cards. Append earlier
// research notes after them, keeping distinct annotations for the same place.
const fs=require('node:fs')
const path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const references=JSON.parse(read('src/data/refs.json'))
const known=new Set(references.flatMap(([,rows])=>rows.map(r=>r[2])))
function add(title,rows){
  const extra=[]
  for(const [label,note,url] of rows){
    if(!url||known.has(url)||!/^https?:\/\/[^\s<>"']+$/.test(url))continue
    known.add(url)
    extra.push([label,note,url])
  }
  if(extra.length)references.push([title,extra])
}
const links=/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
for(const name of ['威海校区','深圳校区','大科学工程','街景校对','校园围墙','街区参考','教学区参考','实景核对与室内','雕塑参考']){
  let section=''
  const rows=[]
  for(const line of read('docs/'+name+'.md').split('\n')){
    if(/^#+ /.test(line))section=line.replace(/^#+ /,'')
    const subject=line.match(/^\|\s*([^|]+?)\s*\||^[-*] \*\*(.*?)\*\*/)?.slice(1).find(Boolean)
    const context=[section,subject].filter(Boolean).join(' · ').replace(links,'$1').replace(/[*`]/g,'')
    const parts=line.split('。')
    for(const part of parts){
      const clean=part.replace(links,'$1').replace(/^[|\s-]+|[|*`]/g,' ').replace(/\s+/g,' ').trim()
      for(const [,label,url] of part.matchAll(links)){
        const note=clean===label?'':clean.length>140?clean.slice(0,140)+'…':clean
        rows.push([label,[context,note].filter(Boolean).join('　'),url])
      }
    }
  }
  add(name==='大科学工程'?'松北 · 大科学工程':name,rows)
}
const park=read('resources/科学园影像出处.txt').trim().split(/\r?\n/)
add('科学园与先研院',park.flatMap((s,i)=>s.startsWith('http')?[[park[i-2],park[i-1],s.trim()]]:[]))
module.exports=JSON.stringify(references).replaceAll('<','\\u003c')
