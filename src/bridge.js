(()=>{
 const holder=parent.bundle28
 let hash=holder.hash
 // The srcdoc iframe has no fragment of its own. Mirror reads and writes
 // of the viewer's location.hash through the containing document.
 Object.defineProperty(window,'startHash28',{
  get:()=>hash,
  set(v){
   hash=v?'#'+String(v).replace(/^#/,''):''
   holder.mark(hash)
  }
 })
 window.localRoute28=v=>{window.startHash28=v}
 window.localPhoto28=key=>holder.raw(key)
 // On a scene switch, the host hashchange will already replace this iframe.
 window.localTry28=soft=>{if(hash===holder.hash)holder.retry(soft)}
 const route=e=>{
  const a=e.target?.closest?.('a[href]')
  if(!a||a.hasAttribute('download'))return
  if(holder.link(a.getAttribute('href'))){e.stopImmediatePropagation();e.preventDefault()}
 }
 addEventListener('click',route,true)
 addEventListener('auxclick',route,true)
 addEventListener('DOMContentLoaded',()=>{
  const title=document.querySelector('.brand')
  if(title){
   title.style.cursor='pointer'
   title.title='返回校园首页'
   title.setAttribute('aria-label','返回校园首页')
   title.tabIndex=0
   title.setAttribute('role','link')
   title.onclick=()=>holder.link('打开校园漫游.html')
   title.onkeydown=e=>{if(e.key==='Enter')title.click()}
  }
 })
})()
