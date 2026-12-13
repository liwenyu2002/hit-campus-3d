;(()=>{
 function initMobile28(){
 const title=document.querySelector('header h1'),label=title?.querySelector('svg.schoolname')
 if(!label||document.getElementById('homeLink28'))return
 const mq=matchMedia('(max-width:550px),(pointer:coarse) and (max-width:700px),(pointer:coarse) and (max-width:1024px) and (max-height:530px)')
 const a=document.createElement('a')
 a.id='homeLink28';a.href='打开校园漫游.html';a.title='返回首页';a.setAttribute('aria-label','返回校园首页')
 function adapt(){
   if(mq.matches){if(!a.parentNode){title.prepend(a);a.append(label)}}
   else if(a.parentNode){title.prepend(label);a.remove()}
 }
 adapt();if(mq.addEventListener)mq.addEventListener('change',adapt);else mq.addListener(adapt)
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initMobile28,{once:true});else initMobile28()
})();
