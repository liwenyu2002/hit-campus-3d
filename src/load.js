(()=>{
 const scripts=new Map(),queue=new Map()
 // Classic scripts load when opened directly from file://, even with no server.
 window.hitRegister26=(key,data)=>{
  const pending=queue.get(key)
  if(pending){queue.delete(key);pending.ok(data)}
  else scripts.set(key,Promise.resolve(data))
 }
 window.hitPart26=key=>{
  if(scripts.has(key))return scripts.get(key)
  const wait=new Promise((ok,no)=>{
   let tag=document.createElement('script')
   const error=()=>{tag.remove();queue.delete(key);scripts.delete(key);no(new Error('缺少资源 '+key+'，请完整解压文件夹。'))}
   queue.set(key,{ok,no})
   tag.src='resources/model/'+key+'.js'
   tag.async=true;tag.onerror=error;tag.onload=()=>{tag.remove();if(queue.has(key))error()}
   document.head.appendChild(tag)
  })
  scripts.set(key,wait)
  return wait
 }
 window.hitDrop26=key=>scripts.delete(key)
})()
