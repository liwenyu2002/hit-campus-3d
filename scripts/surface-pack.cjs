// Optional import step. The regular build uses the committed texture packs.
// Provide directories of the original 1k JPGs, named <asset>_<channel>.jpg,
// and kloofendal_48d_partly_cloudy_puresky_hdri.hdr. See docs/credits.md.
const path=require('node:path'), fs=require('node:fs'),sharp=require('sharp')
const sources=process.argv.slice(2)
const T=require('three')
function file(name){
 const p=sources.map(dir=>path.join(dir,name)).find(f=>fs.existsSync(f))
 if(!p) throw Error('Missing material source '+name)
 return p
}
const webp=async (img,quality)=>'data:image/webp;base64,'+(await img.webp({quality,effort:5,smartSubsample:true}).toBuffer()).toString('base64')
async function tile(id){
 const size=640
 const load=channel=>sharp(file(id+'_'+channel+'.jpg')).removeAlpha().resize(size,size,{fit:'fill'})
 const normal=await load('nor_gl').raw().toBuffer()
 const rough=await load('Rough').greyscale().raw().toBuffer()
 const color=await load('Diffuse').raw().toBuffer()
 const sum=[0,0,0]
 for(let i=0;i<rough.length;i++){
  normal[3*i+2]=rough[i]
  for(let j=0;j<3;j++)sum[j]+=color[3*i+j]
 }
 const raw={width:size,height:size,channels:3}
 const mean=sum.map(x=>Math.round(x/rough.length))
 console.log(id,mean)
 return {id,mean,rgb:await webp(sharp(color,{raw}),83),surface:await webp(sharp(normal,{raw}),85)}
}
async function sky(){
 const {HDRLoader}=await import('three/addons/loaders/HDRLoader.js')
 const loader=new HDRLoader().setDataType(T.FloatType)
 const {width,height,data}=loader.parse(Uint8Array.from(fs.readFileSync(file('kloofendal_48d_partly_cloudy_puresky_hdri.hdr'))).buffer)
 // Lat-long in the coordinate system of Three's environment sampler. Keep the
 // light disc aligned with the directional light also used to render shadows.
 const raw={width,height,channels:3},rgb=Buffer.alloc(width*height*3)
 const off=Math.round(width*(.59497-.5-Math.atan2(.43,-.52)/(2*Math.PI)))
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const from=4*(y*width+(x+off+width)%width),to=3*(y*width+x)
  for(let j=0;j<3;j++){
   const v=data[from+j]
   const radiance=1-Math.exp(-v*[1.03,1.31,1.58][j])
   rgb[to+j]=Math.round(255*Math.pow(Math.max(0,radiance),1/2.2))
  }
 }
 return webp(sharp(rgb,{raw}),93)
}
;(async()=>{
 const save=(key,pack)=>fs.writeFileSync(path.join(__dirname,'../src/data/'+key+'.json'),JSON.stringify(pack)+'\n')
 save('interior-finishes',await Promise.all(['oak_veneer_01','marble_01','terrazzo_tiles'].map(tile)))
 const outside=[]
 for(const id of ['grey_plaster_02','granite_wall','grass_ground','concrete_pavement_03','asphalt_04','brick_wall_005'])outside.push(await tile(id))
 save('regional-finishes',{tiles:outside,sky:await sky()})
})().catch(err=>{console.error(err);process.exitCode=1})
