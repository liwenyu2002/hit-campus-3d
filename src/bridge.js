(()=>{
 const holder=parent.bundle28
 window.startHash28=holder.hash
 window.localRoute28=v=>{window.startHash28=v;holder.mark(v)}
 window.localPhoto28=key=>holder.raw(key)
 window.localTry28=soft=>holder.retry(soft)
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
