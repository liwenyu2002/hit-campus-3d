// All sign atlases are baked once. Register their local faces before any
// canvas can measure a fallback glyph, including on a direct indoor link.
async function loadLettering(){
 if(!window.FontFace || !document.fonts)return
 try{
  const faces=window.siteLettering || JSON.parse(await parent.bundle28.raw('lettering'))
  await Promise.all(Object.entries(faces).map(async ([family,encoded])=>{
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   const face=new FontFace(family,bytes,{weight:family==='CampusSans'?'600':'400'})
   document.fonts.add(await face.load())
  }))
  delete window.siteLettering
 }catch(e){
  // Keep navigation available when a network piece is unavailable.
  console.warn('招牌字体未完整载入，使用设备字体补足',e)
 }
}
