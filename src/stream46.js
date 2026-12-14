// Retain the Texture objects referenced by cloned materials and compiled
// uniforms. A larger mip chain needs fresh GPU storage, not texSubImage2D.
export function replacePixels(texture,image){
 const old=texture.image
 texture.dispose()
 texture.image=image
 texture.needsUpdate=true
 if(old!==image)old?.close?.()
}

// One set per live district. The loader's associations give us exactly the
// source ids, including when two materials share the same image.
export function facadePlan(result,layout,ref){
 const plan=new Map()
 for(const [object,link] of result.parser.associations){
  if(!object.isTexture||link.textures==null)continue
  const image=layout.images[layout.textures[link.textures].source]
  const key=ref[image.bufferView]
  if(!key)continue
  let set=plan.get(key)
  if(!set)plan.set(key,set=[])
  set.push(object)
 }
 return plan
}

export async function finishPhotos(plan,photos,current,fit,refresh,pause){
 let next=performance.now()+9
 for(const [key,targets] of plan){
  if(!current())return
  const source=photos[key]
  if(!source)continue
  const image=new Image()
  image.src='data:'+(source.startsWith('/9j/')?'image/jpeg':source.startsWith('iVBOR')?'image/png':'image/webp')+';base64,'+source
  await image.decode()
  if(!current())return
  const pixels=fit(image,key)
  for(const texture of targets)replacePixels(texture,pixels)
  plan.delete(key)
  if(performance.now()>next){
   refresh()
   await pause()
   next=performance.now()+9
  }
 }
 refresh()
}
