'use strict'
// Derive a first mip for Pages only. Neither the district geometry nor the
// full portable/export payload is re-encoded. Keys keep their original hashes.
const sharp = require('sharp')
const zlib = require('node:zlib')
const assert = require('node:assert/strict')
const encode = obj => Buffer.from(JSON.stringify(obj))
const uri = 'data:image/webp;base64,'
const sky = 'kloofendal_48d_partly_cloudy_puresky'

async function skyMip(base64) {
  const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js')
  const { FloatType } = await import('three')
  const loader = new HDRLoader().setDataType(FloatType)
  const {data,width,height} = loader.parse(Uint8Array.from(Buffer.from(base64,'base64')).buffer)
  const step = 16, w = width/step, h = height/step
  const rgb = Buffer.alloc(w*h*4)
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    let r=0, g=0, b=0
    for(let row=0; row<step; row++) for(let col=0; col<step; col++){
      const k = ((y*step+row)*width+x*step+col)*4
      r+=data[k]; g+=data[k+1]; b+=data[k+2]
    }
    const sum=step*step, e=Math.ceil(Math.log2(Math.max(r,g,b,1e-12)/sum))
    const k=(y*w+x)*4, scale=255/(sum*2**e)
    rgb[k]=Math.round(r*scale); rgb[k+1]=Math.round(g*scale)
    rgb[k+2]=Math.round(b*scale); rgb[k+3]=e+128
  }
  const header = Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y '+h+' +X '+w+'\n')
  const out = Buffer.concat([header,rgb])
  assert.equal(loader.parse(Uint8Array.from(out).buffer).width,w)
  return out.toString('base64')
}
async function mip(raw, edge) {
  const bytes = Buffer.from(raw.slice(raw.indexOf(',')+1),'base64')
  return (await sharp(bytes).resize(edge,edge,{fit:'inside',withoutEnlargement:true})
    .webp({quality:78,alphaQuality:91,effort:2}).toBuffer()).toString('base64')
}
// These masks encode exact material and walkability classes. A lossy
// first mip here would move road edges or change collision responses.
async function mask(value) {
  const bytes=Buffer.from(value.split(',')[1],'base64')
  const clean=await sharp(bytes).webp({lossless:true,effort:4}).toBuffer()
  if(clean.length>=bytes.length)return value
  const pixels=b=>sharp(b).removeAlpha().raw().toBuffer()
  assert((await pixels(clean)).equals(await pixels(bytes)))
  return uri+clean.toString('base64')
}
async function thumbs(images) {
  const out = {}
  for(const [key,value] of Object.entries(images)) out[key]=await mip(value,192)
  return out
}
module.exports = async function stream(store,inputs) {
  const t=JSON.parse(inputs.textures)
  const mobile=JSON.parse(await require('./mobile-textures.cjs')(inputs.textures))
  store('compact',encode({atlas:mobile.atlas,extra:mobile.extra}))
  store('surfaceHD',encode({atlas:t.atlas,extra:t.extra}))
  store('commonHD',encode({shared:t.shared,weather:{[sky]:t.weather[sky]}}))
  store('domeHD',encode({dome27:t.weather.dome27}))
  t.weather={[sky]:await skyMip(t.weather[sky])}
  t.shared=await thumbs(t.shared)
  for(const group of [t.atlas,t.extra])for(const row of group)
    for(let i=0;i<row.length;i++)row[i]=uri+await mip(row[i],128)
  t.stream=true
  store('starter',encode(t))
  for(let i=0;i<3;i++){
    const d=JSON.parse(inputs['district'+i])
    store('photos'+i, encode({...d.images,street:d.outer.tex.split(',')[1],chart:d.walk.thumb}))
    d.outer.tex=uri+await mip(d.outer.tex,768)
    d.walk.thumb=uri+await mip(d.walk.thumb,560)
    d.air46=await mask(require('../src/data/air.json')[i].data)
    d.light46=await mask(require('../src/data/skylight.json')[i])
    d.terrain30=await mask(d.terrain30)
    d.walk.grid=await mask(d.walk.grid)
    d.images=await thumbs(d.images)
    const layout=JSON.parse(zlib.gunzipSync(Buffer.from(d.layout,'base64')))
    for(const image of layout.images){
      const key=d.ref[image.bufferView], bytes=Buffer.from(d.images[key]||t.shared[key],'base64')
      assert.equal(bytes.toString('ascii',8,12),'WEBP')
      layout.bufferViews[image.bufferView].byteLength=bytes.length
      image.mimeType='image/webp'
    }
    d.layout=zlib.gzipSync(encode(layout),{level:9,memLevel:6}).toString('base64')
    d.stream=true
    store('core'+i,encode(d))
  }
}
