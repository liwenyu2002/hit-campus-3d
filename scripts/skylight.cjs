// Bake only the skyline hidden by the campus architecture. Moving vehicles,
// courtyard props and foliage still use the real-time directional light.
const sharp=require('sharp'),fs=require('node:fs')
const atlas=require('../src/data/air.json')
const sun=require('../src/data/sun-directions.json')
async function bake({w,h,p,data}){
 const raw=await sharp(Buffer.from(data.split(',')[1],'base64')).removeAlpha().raw().toBuffer()
 const dst=Buffer.alloc(w*h*3),heights=new Uint8Array(w*h)
 const stride=w+1,sum=new Uint32Array((w+1)*(h+1))
 for(let y=0;y<h;y++){
  let row=0
  for(let x=0;x<w;x++){
   const k=y*w+x
   heights[k]=raw[3*k]
   row+=Math.min(24,heights[k])
   sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+row
  }
 }
 // Multi-scale sky visibility. Tight corners darken faster than open walls.
 for(const [r,weight] of [[2,.30],[6,.25],[15,.25],[40,.20]]){
  const k=255*weight/(24*(2*r+1)**2)
  for(let y=0;y<h;y++){
   const top=Math.max(0,y-r)*stride,bottom=Math.min(h,y+r+1)*stride
   for(let x=0;x<w;x++){
    const left=Math.max(0,x-r),right=Math.min(w,x+r+1)
    const n=sum[bottom+right]-sum[bottom+left]-sum[top+right]+sum[top+left]
    dst[(y*w+x)*3]+=Math.floor(k*n)
   }
  }
 }
 // Sweep parallel to sunlight. Round the displacement from a common origin,
 // not each step individually, to keep the angle over the full skyline.
 for(const [sx,sy,sz,c] of [[...sun.day,1],[...sun.low,2]]){
  const fall=p*sy/sz,carry=new Float32Array(w)
  for(let y=h-1;y>=0;y--){
   const d=Math.round((y+1)*sx/sz)-Math.round(y*sx/sz)
   const begin=d>=0?0:w-1,step=d>=0?1:-1
   for(let x=begin;x>=0&&x<w;x+=step){
    const q=x+d,idx=y*w+x
    const level=Math.max(heights[idx]*.5,q>=0&&q<w?carry[q]-fall:0)
    carry[x]=level;dst[3*idx+c]=level>1.1?255:0
   }
  }
 }
 const {data:field,info}=await sharp(dst,{raw:{width:w,height:h,channels:3}}).resize(Math.ceil(w/2),Math.ceil(h/2),{fit:'fill',kernel:'cubic'}).blur(.68).raw().toBuffer({resolveWithObject:true})
 // Quantise the light masks only. The texture sampler interpolates in linear space.
 for(let i=0;i<field.length;i+=3){
  field[i]=Math.round(field[i]/8.5)*8
  field[i+1]=Math.round(field[i+1]/51)*51
  field[i+2]=Math.round(field[i+2]/51)*51
 }
 const out=await sharp(field,{raw:info}).png({compressionLevel:9}).toBuffer()
 console.log(w,h,out.length)
 return 'data:image/png;base64,'+out.toString('base64')
}
;(async()=>{
 const list=[]
 for(const a of atlas)list.push(await bake(a))
 fs.writeFileSync(require('node:path').resolve(__dirname,'../src/data/skylight.json'),JSON.stringify(list))
})()
