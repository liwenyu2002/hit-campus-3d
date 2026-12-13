// Fanrong Street · building 22. Visible proportions and lettering from the HIT campus map.
// https://map.hit.edu.cn/qj/Y44/index.html and https://map.hit.edu.cn/photos/large/20191230143807.jpg
// Back and roof details follow the public campus silhouette and are approximate.
export function network41(T,root,i) {
 if(i!==0||root.getObjectByName('22号楼 · 繁荣街入口'))return
 const old=root.children.find(o=>['综合楼','网信办','网络安全和信息化办公室','22号楼'].includes(o.userData?.label||o.name))
 if(!old)return

 // Only the brick windows belonging to the superseded footprint. Preserve the relative order of the remaining windows.
 for(const q of root.children){
  if(!q.isInstancedMesh||!q.userData.bays)continue
  const a=q.instanceMatrix.array
  let n=0
  for(let k=0;k<q.count;k++){
   const x=a[k*16+12],z=a[k*16+14]
   if(x>335.2&&x<388&&z> -439&&z< -392)continue
   if(k!==n)a.copyWithin(n*16,k*16,k*16+16)
   n++
  }
  if(n<q.count){q.count=n;q.instanceMatrix.needsUpdate=true;q.computeBoundingSphere()}
 }
 root.remove(old)
 const g=new T.Group()
 g.name='22号楼 · 繁荣街入口'
 g.userData.label='网信办 · 22 号楼'
 g.position.set(361.43,0,-433.15)
 g.rotation.y=Math.PI
 root.add(g)
 const pieces=new Map(),unit=new T.BoxGeometry(),v=new T.Vector3(),r=new T.Euler()
 const gray=0xb9bec0,sill=0xd4d5cd,white=0xe6e4d8,dark=0x424a4d,frame=0xd4d9d5,metal=0x62696c
 const panel=0xc7bfa8,red=0x814c45,black=0x222c30,glass=[0x334550,0x41545c,0x52646a,0x3a4b53,0x304147]
 // One indexed mesh for stone, stucco and trim; a second for the glazing.
 function add(key,geo,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
  let a=pieces.get(key)
  if(!a)pieces.set(key,a={p:[],n:[],c:[],t:[]})
  const b=a.p.length/3,P=geo.attributes.position,N=geo.attributes.normal
  const col=new T.Color(color)
  r.set(rx,ry,rz,'YXZ')
  for(let k=0;k<P.count;k++){
   v.fromBufferAttribute(P,k);v.set(v.x*sx,v.y*sy,v.z*sz).applyEuler(r)
   a.p.push(x+v.x,y+v.y,z+v.z)
   v.fromBufferAttribute(N,k);v.set(v.x/sx,v.y/sy,v.z/sz).normalize().applyEuler(r)
   a.n.push(v.x,v.y,v.z);a.c.push(col.r,col.g,col.b)
  }
  for(const idx of geo.index.array)a.t.push(b+idx)
 }
 function box(x,y,z,w,h,d,color,ry=0,rx=0,rz=0,key=0){add(key,unit,color,x,y,z,w,h,d,rx,ry,rz)}
 const disc=new T.CylinderGeometry(.5,.5,1,16)
 function pipe(x,y,z,width,h,color,rx=0){add(0,disc,color,x,y,z,width,h,width,rx)}
 function mesh(geo,mat,name,shadow=true){
  const o=new T.Mesh(geo,mat);o.name=name;o.castShadow=shadow;o.receiveShadow=true;g.add(o);return o
 }
 const width=50.46,pitch=width/13,L=-width/2,R=width/2,H=11.4,D=18.1
 const rnd=k=>{let a=Math.sin(k*147.38+32)*1735.79;return a-Math.floor(a)}
 const tint=[0xb6babc,0xbac0c1,0xbdc0c0,0xbcc0c0]
 const face=(X,Z,yaw)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return (x,y,z,w,h,d,color,material=0)=>box(X+x*c+z*s,y,Z-x*s+z*c,w,h,d,color,yaw,0,0,material)
 }
 function windowSet(f,x,b,w,h,id,style=0){
  const y=b+h*.5
  f(x,y,.052,w+.18,h+.19,.096,0x677074)
  f(x,y,.108,w+.05,h+.055,.046,black)
  const columns=style===1?2:3
  const divider=style===2 ? .77 : .48
  for(let j=0;j<columns;j++){
   const a=x-w*.5+w*(j+.5)/columns
   f(a,y,.145,w/columns-.031,h,.021,glass[Math.floor(5*rnd(id*6+j))],1)
   f(a,b+h*(.5+divider*.5),.157,w/columns-.039,h*(1-divider),.017,glass[2+(id+j)%2],1)
   if(style===0&&rnd(id+j*11)>.74)f(a,b+h*.208,.165,w/columns-.055,h*.391,.018,0x596264,1)
   if(j)f(a-w/columns/2,y,.194,.064,h,.09,frame)
  }
  for(let s of [-1,1]){
   f(x+s*w/2,y,.183,.062,h+.083,.078,white)
   f(x,y+s*h/2,.185,w+.09,.068,.083,frame)
  }
  f(x,b+h*divider,.192,w,.078,.094,white)
  f(x,b-.09,.129,w+.259,.081,.31,sill)
 }
 // Long grey street elevation, shadow reveals flanking each high six-light sash.
 box(0,H/2,-D/2-.025,width,H,D,gray)
 box(0,.28,-D/2,width+.08,.56,D+.08,0x737674)
 box(0,H-.09,-D/2,width+.36,.26,D+.39,0x8b9394)
 box(0,H+.072,-D/2,width-.39,.082,D-.36,0x858786)
 const front=face(0,0,0)
 for(let i=0;i<13;i++){
  const x=L+(i+.5)*pitch
  front(x,7.895,.002,pitch-.02,6.55,.06,tint[i%4])
  windowSet(front,x,5.59,2.03,3.36,7*i+4)
  front(x,9.069,.096,pitch-.13,.045,.137,metal)
  if(i>=4){
   windowSet(front,x,1.02,2.17,2.49,2*i+98,2)
   front(x,4.31,.048,pitch-.08,.03,.078,metal)
  }
 }
 for(let i=0;i<=13;i++){
  const x=L+i*pitch
  front(x,7.25,.113,.296,6.977,.266,0xabaeb0)
  front(x-.02,7.248,.255,.256,6.94,.026,0xc0c6c6)
  for(const y of [5.25,7.19,9.04])front(x,y,.253,.302,.023,.043,0x7e8384)
 }
 for(let x of [L+.24,L+pitch*7-.1,R-.22]){
  pipe(x,5.368,.245,.101,10.379,metal)
  for(let j=0;j<7;j++)pipe(x,.75+j*1.41,.246,.13,.078,0x515458)
 }
 for(const i of [0,4,6,8,11]){
  let x=L+pitch*(i+.45),y=i===0?4.86:4.41
  box(x,y,.36,.95,.65,.49,0xd1cdc2)
  pipe(x-.122,y,.614,.532,.034,0x697277,Math.PI/2)
  for(let j=-4;j<=4;j++)box(x-.122,y+j*.051,.631,.49,.018,.019,sill)
  box(x+.297,y+.11,.614,.126,.054,.021,0x984337)
  for(let s of [-1,1])box(x+s*.32,y-.342,.31,.06,.081,.69,metal)
 }
 // Recessed entrance, folded aluminium fascia and pale stone lettering wall.
 const left=L+.52,cx=left+3.78
 box(left+7.24,2.033,.064,14.55,4.057,.146,panel)
 for(let j=0;j<7;j++)box(left+10.61,.176+.569*j,.147,6.97,.021,.026,0x817d71)
 for(let j=0;j<4;j++)box(left+8.143+1.914*j,2.03,.15,.016,3.98,.018,0x968d79)
 box(cx,2.02,.19,6.91,3.873,.154,0x4a5251)
 for(let j=0;j<6;j++){
  const x=cx+(j-2.5)*1.105
  box(x,1.424,.277,1.017,2.48,.039,glass[(j+1)%5],0,0,0,1)
  box(x,3.27,.277,1.03,1.072,.035,0x3c5757,0,0,0,1)
  box(x,.293,.3,1.012,.24,.023,0x858a85)
  for(let s of [-1,1])box(x+s*.539,1.996,.308,.041,3.644,.059,0x999c97)
  if(j===1||j===2||j===3||j===4)pipe(x+(j%2 ? .387 : -.387),1.34,.374,.034,.64,0xd7c99e)
 }
 box(cx,2.684,.319,6.81,.076,.08,metal)
 box(cx,.167,.66,7.04,.175,1.29,0xb6b3a7)
 box(cx,.122,1.418,7.38,.155,.386,0x99988e)
 box(L+6.18,4.016,1.23,16.96,.621,2.864,0xd8d6cd)
 box(L-1.195,4.017,-3.51,1.99,.621,6.72,0xd8d6cd)
 for(let j=0;j<14;j++)box(L-1.73+j*1.226,4.019,2.667,.02,.61,.017,metal)
 for(let j=0;j<6;j++)box(L-2.191,4.016,1.98-j*1.601,.017,.61,.026,metal)
 box(L+6.18,3.683,1.21,16.89,.067,2.779,0x969995)
 for(let x of [left+1.3,left+5.61,left+10.29])box(x,3.634,1.888,1.039,.038,.253,0xe7e6d5)
 // Original red-roofed rear wing and intermediate terrace on the campus map.
 box(0,3.664,-28.59,49.66,7.331,20.95,0xb5aaa0)
 box(0,3.69,-19.83,41.33,7.48,4.06,0xbaaf9e)
 for(let side of [-1,1]){
  box(0,8.341,-28.59+5.407*side,50.31,.227,11.112,red,0,side*.161)

  const gable = new T.BufferGeometry()
  gable.setAttribute("position",new T.Float32BufferAttribute([0,0,-.5,0,0,.5,0,1,0],3))
  gable.setIndex(side>0?[0,2,1]:[0,1,2])
  gable.computeVertexNormals()
  add(0,gable,0xb5aaa0,side*24.83,7.32,-28.59,1,1.84,20.95)
  gable.dispose()
  for(let k=-24;k<=24;k++){
   box(k*1.015,8.448,-28.59+5.407*side,.038,.05,11.045,0x935550,0,side*.161)
  }
  const f=face(side*width/2,-D/2,side*Math.PI*.5)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*4.07
   if(j<3)windowSet(f,x,5.485,1.56,3.092,j+9,1)
   if(j%2)windowSet(f,x,1.195,1.49,1.89,j+30,1)
   f(x-1.843,H/2,.017,.028,H,.04,0x72767a)
  }
  for(let j=1;j<5;j++)f(0,j*2.17,.014,18,.022,.026,0x8b8d90)
  const fm=face(side*24.83,-28.59,side*Math.PI*.5)
  for(let j=0;j<5;j++)windowSet(fm,(j-2)*3.47,4.51,1.19,1.66,j+3,1)
 }
 box(0,9.26,-28.59,50.423,.165,.36,0x783f39)
 const rear=face(0,-39.07,Math.PI)
 for(let j=0;j<13;j++)for(let k=0;k<2;k++)windowSet(rear,(j-6)*3.69,1.15+k*3.435,1.73,1.96,j+19,1)
 for(let w of [-1,1]){
  const z=-D/2+w*(D/2-.16)
  box(0,H+.435,z,width,.046,.047,0x895048)
  box(0,H+.904,z,width,.054,.051,0x895048)
  for(let k=0;k<=19;k++)box((k-9.5)*2.623,H+.526,z,.042,.859,.045,0x845944)
 }
 // Rooftop plant housings, with individually louvred top panels.
 for(let j=0;j<3;j++)for(let k=0;k<(j===2?7:9);k++){
  const x=-15.931+k*3.74+(j===2?5.4:0),z=-4.438-j*4.033
  box(x,H+.216,z,3.316,.253,1.84,metal)
  box(x,H+.764,z,3.06,1.037,1.572,0xc5c4b9)
  for(let s of [-1,1]){
   pipe(x+s*.723,H+1.314,z,1.179,.085,0x545759)
   for(let a=-2;a<=2;a++)box(x+s*.723,H+1.37,z+.161*a,1.049,.035,.04,0xb2b1a7)
  }
 }
 // Local paving with offset brick bonds and fine joints; no change to the road.
 function tex(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h
  draw(el.getContext('2d'),w,h)
  const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 const bricks=tex(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#8d817a';ctx.fillRect(0,0,w,h)
  for(let j=0;j<24;j++)for(let k=-1;k<13;k++){
   const v=Math.floor(rnd(j*37+k)*17)
   ctx.fillStyle='rgb('+(157+v)+','+(115+v)+','+(101+v)+')'
   const x=(k+(j%2)*.5)*w/12,y=j*h/24
   ctx.fillRect(x+.83,y+.86,w/12-1.6,h/24-1.65)
   ctx.fillStyle='#ffffff31';ctx.fillRect(x+1,y+1,w/12-2,.81)
  }
 })
 bricks.wrapS=bricks.wrapT=T.RepeatWrapping;bricks.repeat.set(10,6)
 mesh(new T.PlaneGeometry(24.87,14.53).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:bricks,roughness:.94}),'入口 · 红色砖坪',false).position.set(-14.18,.185,7.285)
 box(-14.18,.072,7.285,24.868,.194,14.52,0x9d8371)
 for(let s of [-1,1])for(let j=0;j<14;j++)box(-14.18+s*12.449,.117,.521+j*1.036,.18,.234,1.018,0xa49f96)
 for(let x of [-18.23,-10.18]){
  pipe(x,.196,12.243,.826,.024,0x606363)
  pipe(x,.213,12.243,.714,.012,0x747777)
  for(let j=-3;j<=3;j++)box(x,.223,12.243+j*.066,.522,.009,.017,0x474847)
 }
 // Bronze calligraphy and the enamel building plate are rectified from the street photograph.
 const frames=[[85, 48, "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eHBm/3RsYv93bmX/cWli/3BrZf9wbGj/ZmJZ/21lXP9xal//Qzsy/1xVRnl8cWEAdmxZAHhtWAB4a1cEfXFZAH1wWwB9cFsAgHNeAGZZRop2aVMlgHReAH5xXASAdF4AfG9aEIJ1XwCDdF4Ag3VeAIJzXQCCc10AhXZgAIJzXQCBdF0AgnVeAIh6ZACEd2AAhHZeAId4YACFd2AAhHZeAIV3XwCHeWEAh3hhAIV4YACCdVwAf3JbBIBzWwCDdV0AgnVcAIN2XgCCdV0AhnlhAGteRnl6bVUZiXxkAIt9ZQCEdlwAhHZcAIh4YACEdVwEhXZdAIV2XQCFdl0AhXVcAIR2XgCEdl4Ag3VcAIJzWwB/cFoAfm9ZAK+jjQCqnogApZqIAKCZif+alIj/jYZ8/4yFe/+IhHv/gn10/4B7cv93c2n/cWxk/3RvZ/9sZ17/b2ph/3BrYv9oY1r/aGJZ/2hjWv9kX1n/aWNe/2JdU/9bUUj/amFW/0Q9M/9bU0WCfnNkAHhuWwB9c10Aem1XAIB0XAB+cVwAe21ZCIR2YgBlV0Sbc2ZRNoBzXgB+clwAgHNeAH5xWwiEd2IAhndhAIN0XgCEdV8AhndhAIN1XgCEdWAAh3piAIV4YACCdV4AhXhgAIh6YACHeWAAhXZeAIh6YACFd14Ag3VcAIZ4XwCEdl0Ag3deAIJ1XACCdlwAgXRbAIR3XgCDdl0AhHdeAIl9ZABsX0d1e29XEIJ1XQCDdl4AhXdeAIV3XgCGeF8AhXZeAIV3XgCFd14AhXZdAIR2XACEdl4Ag3VdAIN1XACCc1sAgHFbAH5vWQCvo40Aqp2KAKWaiAConpL/qqOY/6ymm/+hm4//n5yR/5mVi/+alo7/lJGI/5GNhP+NiYD/iIV8/4mGfv+Cf3X/fntx/396cf97dmz/eHBp/3VtZf97cmn/c2he/3dsX/9GPTL/YFhKbX1zYgB5b1sAeG5ZAHtvWAB8cVkAf3JcAH9xXQCDdWEAY1VCo3ZqVB2CdV8AfnJcAIJ1YACCdV8AgnVfAIJzXQCFdmAAhHVfAIR1XwCDdV0Ah3hgAIN2XgCIe2MAh3piAIh7YwCJe2IAiHpgAIh6YACJe2IAh3hgAId5YACIemAAg3VcAIN2XACDd10AhHddAIN2XACGemAAhHhdAIJ2XACIfGIAaVxEin5xWQCEd2AAgnVdAIV5YQCFeGAAhXdfAId5YQCFd18AhXdfAIV2XgCDdV0Ag3VcAIN1XACCc1sAgHJaAIBxWwB/cFoAraGLAKibiAClmIcAl4t7/5SIe/+Sinv/h39x/4uEeP+FfnL/gXpu/4J8cP99d23/fXdt/3t0af99d2v/eHJm/3dxZf91bGH/dGth/3BmXP9vZlv/cGVZ/25iVP9xZFX/QTcs/2VbTFh+c2IAeG1ZAHpwWwB+clsAfHFaAH5yXACAc14AhnhkAGFTQahzZ1EqgnZgAIB0XgCBdV8Ag3ZgAIN2YQCDdF4Ag3VeAId4YACEdl4AhXdfAId4YACFeGAAh3piAIl9ZACHemAAjH5kAIl6YQCMfmQAi3xjAId5YACIemAAiHpgAId5YACEeF4AhXlfAIN2XACDdl0AhHheAIR4XgCCdVsAiXxiAGteRn5+cVkAh3piAIR3YACDdl4AhHdfAIZ5YQCEd18AhHdfAIR3XwCEdl4Ag3VdAIN1XACCdFwAgnNbAIFzWwCBclwAgHFbALCkjgCqnYoAqJuIAJuKezqUhHVgkINzZI6BcW2AdGajeGxexXluX71yZ1neb2RW925jVf9rYVP/b2VX/2tgUv9rYVP/al9S/25iVf9tY1b/dWte/3hsXv98b2D/f3Jh/FFIOe9sYlE/fnVhAHtxWwB7cVsAe29YAIBzXgB+clwAfG9cBIV4ZQBkV0SjeW1YFYN2YQCAc14AgHNeAIF0XQCBdF0Ag3ReAIV2YACCdFwAhHZeAIZ4YACHeWEAiHxiAIV4XgCGemAAiX1jAIl8YgCJe2EAi31kAIl6YQCIemAAi3xiAIl6YQCHeF4AhXheAIV5XwCEeF0AhHhdAIN3XQCEeF4AgnZcAIl9YgBrXkZ+fnFZAIZ5YQCDdl4Ag3ZeAIV4YACFeGIAgnVeAIN2XwCDdmAAg3ZeAIJ1XACDdVwAg3VcAIN1XACDdVwAgnRcAIJ0XACxpYsArKCGAK6iiACzqYsAs6mLALSqjQC3rZAAt6yQALSojAC1qI0As6WLALOliwCypIoAsaKJALChiASrnYQhq52ELq2dhi6woIk6tKaNIbOkjCq5qpIQva+WAL+ulQB8cmAAfnNgAHtwXAB9cl0Ae3BbAH1xWwB9cVwAfXFcAH9zXgCFeWQAZVlFl3ptWBWCdWAAgXVfAIN3YgCDdmAAgnVeAIR1XwCDdV4AhXZeAIZ4YACFd14Ah3hfAIV5XwCJfGIAiXxiAIh8YQCLfWQAinxjAIl6YgCJemIAiXpiAIh6YgCIemEAh3hgAIN2XgCEd14AhHhfAIR3XgCEd14AhHdeAIN2XQCHemEAaVxEin5xWQSHemIAhnhgAIV6YgCDd2AAgnZfAIN3YACCdl4AgnZeAIJ1XgCCdV4Ag3VcAIN1XQCEdl4AhHZeAIR2XACFdl0AsaWLAK6iiACwpIoAs6iKALOoigC0qYsAtaqMALWqjAC1qowAt6mMALmrjgC7rI8Ava6RAMCxlADAspQAwrKVAMS0lgDIt5oAy7qdAMq5mgDSwKEAzLqYAMq4lgDNuZcAg3dhAH5xWwB8b1wAfG9cAHxvXgB+cV8AfnFeAH51XwB7cVsAhXxkAGRZQpd4bVYVhXhjAIN3YgCDdmIAgHVhAIJ3ZAB/dV8AgndiAIF2XwCDeGEAhXlfAIR4XgCHemAAiX1iAId6YgCIe2MAh3tkAIh8ZACHemEAh3tiAId6YACHe2AAiHpgAIl6YACHeGAAg3ZdAIV4YACDdV0Ag3ZeAIR3XwCEdl4AiXtiAGteRnl9cVgEhXhgAIV4YQCDeGAAgnZeAIJ2XwCCdl4AgXVeAIJ2XgCCdV4AgHRcAIJ0XACDdV0AhHZeAIR2XgCFdl0AhnheALSojgCzp40AtKiOALWnigC1qIoAtqiLALiqjQC3qYwAtqmMALiqjAC5qo0AuquOALqrjgC8rI8AvKuPAL2skAC+rZEAwK2SAMCukgzBr5EIwa+QCMazkwTJtpYAv6yLIX5xXBWAcl4QgnRgBIJ0YQCAc2AAgXVhAIB0YACAdV8AfnNdAId8ZABgVT20fG9YCIZ6ZACAc14EfnJdDIF1YQCCdmIAgXZhAH91XwCCdl8Ag3hgDIF1XCGHfGMAiHtjAIR3XxWGeWIIhXhhDId8ZACFemIAh3thAId7YACHeV4Ah3leAId5XgCGeF4Ah3hfAIV2XgSFd18AhXZeAIV3XwCEdl4AhHZcAIl6YgBoXEOKf3NbAIN4YACDd2AAg3dgAIJ2XwCCdl4AgnZeAIF1XgCCdl4Ag3deAH9zWwCCdlwAgnZcAIN4XgCFeV8Ah3piAIl6YgC3q5EAtKiOALmrkQC6rI8AvK6QAL6wkgC+sJIAva+RALyukAC9rpAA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xLOXAMOylgDCsZcAv66UAL2skgC7qpAAvaySAL2skgC+rZEAv66SAMCvkQDBsJIAw7KUAMW0ljLEspY6yrmcHbimiXGnlnm0zLudGYJ3ZCWCdmIqZ1xI1m1iTpNoXUm0Y1dC2nZqVWCQhG8Aa19K4mBTP/9PRC7/cGROxXVpU6OHe2YqYVU//5iNeABlW0X8X1U//4+EbwCJfWgdi39qEJGFcABkWEPWWUw3/4+BbQCAcl5DYlRA/5aIdQBdTzv/cWJOsIx+agB2aVOGSDsl/2JVP/9cTzn/cWRNipCDbABhVD3vem1WT1hLNP9uYUrWlolyAFdKNP8zJRD/bV9K4lNEL/9uYEqjiXxkAFxONv95a1BceWtQaUEyF/9qW0DNbF5B92JUN/94aU2wT0Ek/3NjRtaTg2gIjH5iAIx+YwDAspgAvq+SAMKzlgDDspYAw7KWAMKxlQDCsZUAwrGXAMCvlQC+rZMAvaySAL2skgC9rJIAvq2RAMCvkwDBsJIAwrGTAMOylADFtJYyzLubFcS0lDLQv58I0sGiAMm4mSWDeGQhhXtmDI6DbgCPhW8AjIJsAI2DbQCLgGsAg3lkOo2DbQCYjngAa2FL1ouAaBCNgmoEhHhgOoh8ZSGDdmFHh3tmKo2AawiFeWQ2g3diQ4l8aCGDd2JDiHxnAIt8aACHemUAhXdjIYd6ZhCKfmkAf3JeS4B0Xz+Ed2MqjH9pAHhrVnWDdmEue21YS39yWy6JfGYAg3ZgFY+DawB2aVKCfnFbbZCDbQCAc15gUkUw/4x/axV4a1aTjH9pAI2AagB1aFFtXlA3/35wV0diVDn8fm9VS4J1WWSKfGAynpB1AHZoTLh9blOOlIVpAI1/ZACNf2QAwbOZAMCxlADFtpkAxreaAMW2mQDFtpkAxbWYAMW0mgDEtJoAwrKYAMKymADBsZcAwrGYAMOzlwDFtZgAxraXAMa2mADHt5kAybmaHcq6mRnHt5YlxraVLtDAngTKupgdg3hjHYV6ZRCCeGIhf3VgGYB2YBWDeGQEhHlkAHtwW3V8cVtxh3xmJWRaRP+AdV5UhXpjMnxyW2SFe2Qqj4NsAId8ZCWGemMuh3tkKot/aQCFeWQAh3plAId6ZQCFeWQAgnVgGYV4ZBmEd2Mhg3ZiJY6CbQCJfGgIhXhkIYN2YDKJfGYIjYBrAIl8ZgCHemQAh3pkAIp9ZgCHemQAkIRtAI2AaRCAc1xgmo54AGdbRf+CdmFPin5oHYR3YgCLfmcAi35nAI+CaQCMf2cAkoNpAJGDaACRg2gIkIJnEI+AZhmShGoAlYdsAI+BZhWPgGUAj4BlAMO1mgDBspUAxreaAMS2mQDEtpkAw7WYAMO1mADDtZoAwrSZAMGzmADAspcAwbOYAMKzmADCtJcAxLaZAMW4mADFuJgAyLqaAMi7mwDIuJcAyrqZAMm6mADKupkAzLybAIR6ZACHfGcAg3hjBIR5ZACIfWgAgHNeJV1QO/8+Mh3/U0cy/4t+aR1lWET/gndgR4l+aBl+dFxYXVM7/2JXP/+JfmYZg3hgP4d8ZCV1aFNtiHtmAIl8ZgCHemQAh3tmAIZ6ZACEeGIdi35pAGBTPv9pXUjJcWRPm4h8ZgSDdmIEiX1oAHdqVFRZTDb/iHtmAId6ZACIe2UAkoVvAG9hSrRzZk+4YlU9/4l7ZS5lWUT/fXFccYt/aRV3a1Y6dWhRWIN2YACIe2IAh3piAIt/ZQCKfmQAjX5kJY1/ZCGRg2gIjoBlHY1+ZCWRg2gIkIFmAJCBZgDCtJkAwbKVAMa3mgDFt5oAxbeaAMW3mgDEt5oAxridAMW3nADEtpsAwrSaAMK0mQDCtJkAwrSXAMO1mADEt5cAxLiXAMa5mADHu5oAyryaAMa5lwDMvZwAyruaAMi6mACEemUAhHpkAId8aACFeGQEin1oAHZpVWQ9MRz/QTQf/1VINP+IemY2aFpG/4N4Yj+CeGJDeG5ZPzQpE/9cUDv/in5oAIp9aACDdmAMRDci/3ZpU1R6bVcqf3JcCIR4YgCFeWQAe29ZGVdKNf9VSTT/QjYh/21hTIaHe2YAgXVgEI+DbgBiVUHiPzId/4d6ZQCJfGcAhXhiCGZZQtJRQiz/WEkz/1ZIMP9vYEreZllD/3xwW3WNgGoMcWRObUg7I/9+cVohiXxiAId7YQCHeF8AjX9mAI6AZR2OgGUdkIFmFY+BZhWSg2kEj4FmFZCBZgCQgWYAxLabAMS0mgDEtJoAxreaAMa3mgDGt5oAx7ibAMa4mwDFtpkAw7WYAMS1mQDCtJcAwrSYAMK0lwDDtZgAxLeYAMW4mgDHuZsAyLucAMm7mwDHupkAybqaAMq7mwDKu5oAhXtmAIN5ZACGfGYAhXpkAIl9aACKfmkAU0gz/z0wHP+BdGAEjYBsAGFTP9aDeWMAW1A66zIoEv9WTDX/iHxmAIN3YgSPgmwAYFM973NmUXFrXkioQDMd/4BzXQSEeGIAhXhjAHtvWRliVUDSRz0n/0M5I/+Ed2IAhXlkAIV5ZAB7b1o2SDsn/1pNOf+MfmkAiXxnAIF0XiVVSDL/U0Qs/0w9Jv9jVT3/h3hiP2JVPf+Ed2JHhXhhQ1lMNf9ENx//hHdfAI1+ZQCJemEAj4BlAIx+YwCLfWIAj4BlAI5/ZACPgGUAkIJnAI+AZgCQgGYAkIBmAMO1mgDDs5kAxLSaAMS1mADDtJcAw7SXAMS1mADDtJcAwrOWAMKzlgDCs5YAw7WYAMO1mADDtZgAwrSXAMO1mADEtpkAxribAMe5nADJupsAybqbAMm6mwDKupwAy7ybAIR6ZACEemUAg3lkAIV7ZgCEemQAf3VhAExCLv8yKBb/a2BOhod8agBhVkLFiXxnAHptVi5VSTH/SDwl/2hcRLSHfGQAjYFpAG9jTJdJPSb/ZFhB3kI2If9mW0TNg3diFYh8ZgB8b1oZT0Mu/zwwG/9LPyn/hHhiAIV4ZACGemQAe25ZOkY6Jf9rXkmjkINuAId6ZACHemQAhHdhEFpMNf9GOSH/ZlhB/JmLdQBjVkD/hXhiLoR3YDI7Lhj/TD8n/4d6YgCNf2YAinxiAIx+YwCLfGIAkYJoAIx9YgCRgmgAkYJoAI+AZgCSg2gAkYFnAJGBZwDDtZoAxLSaAMW1mwDFtpkAxLWYAMS1mADEtpkAxbaZAMS1mADDtZgAxLaZAMK0lwDCtJcAwrSXAMK0lwDCtJcAw7WYAMa4mwDHuZwAyLqaAMi6mgDIupoAybqbAMm6mgCDemQAg3lkAIN4ZACGfGYAfnNeEFFGM/9GOyj/SD0r/zswHv9lWkjFZltIvXhsV09fUzziWUw1/15TO+eAdV0VdGlRYJCDbgBiVUDvPzMd/1xQO/9iVUDvXFA7/4l8ZgB1aVNPYlVA0mFVP9Y0KBL/Rjkk/4d7ZgCCdWAMi39pAH1xWyo7Lhn/XE86/46CawCFeGIAiXxmAI+CawB4a1VYVUgx/35yW1SPgmsAaVxG4ntuWW1tYEjJSTwl/1VIMP9wY0ujhXpgEIuAZQCLf2UAjIBmAIyAZgCNgWcAj4BnAI+BaACQgmgAkIJpAI+BaACPgWgAxLabAMW1mwDGtpwAxreaAMa3mgDHuJsAyLicAMi6nQDIup0Ax7mcAMe5nADFt5oAxbeaAMS2mQDEtpkAxLaZAMW3mgDGuJoAx7mcAMi5mwDIuZsAyLmaAMi6mgDJupsAgnhlAIN5ZACCeGMAg3lkAIJ3YgBuY095iH1pAId8aQBvZFGGcWZTeWleTKh5bVhLd2pVT2ZaRbhLPin/T0It/2xgSpuPgm0AdmpVaXZpVW2ShnEAin5pAIt/agCFeWQIhXhkAIl8aACBdV8IXE86/E9CLf+HemUAiHxmAI6CbAB8cFsqU0cy/2VZQ8mJfWgAhnpkAIZ5YgCQg2wAd2pTYG1gScmShW4AjYBpAGpdSNp6bVhxZFdB/3NmT5N1aFCGVEcw/3tvVViQhGoAi39lAIyAZgCNgGYAjYBmAI6AZgCOgGYAj4BnAI+BaACPgWgAj4FoAMK3mwDEtpsAxbecAMS2mQDFt5oAxribAMe5nADHuZwAx7mcAMS2mQDDtZgAv7GUAL+xlAC/sZQAwLKVAMG1lwDCtpkAw7eZAMS2mQDHuJwAyLicAMi4mQDHuJkAyLqaAIJ4ZACCeGIAgnhjAIN6ZACGfGcAjIJtAIl+awCHfGgAj4RxAI2CcABkWUbNj4JtAI2CbQCMgGsAg3diAIBzXh2JfmkAh3pmAIt+aQCJfGgAhXlkCIZ6ZQSHe2YAiXxoAIh8aACIfGcAjYFsAI6CbQB+cVwhiX1oAIt+aQCLfmkAh3tmAIl9aACKfmgAi39pAIl9aACJfWYAjIBpAHptVk+Cdl46i31mDI+BagBnWkTvhnlkJZSHcQCShXEAlYhxAJCDbQCNgGgAjYBoAIyAZgCNgGYAjYFnAI6CaACPgWgAj4FoAJCCaACQgmgAj4FoAI+BaADDuJwAxLabAMW3nADFt5oAxribAMe5nADGuJsAxribAMS2mADAspUAva+SALeojAC4qYwAuKyOALuvkQC+tJYAwbaYAMK4mgDDt5kAxribAMa4mwDGuJoAxriaAMi5mgCCeGQAgnhiAIJ4YgCCeGIAg3lkAIJ4ZQCBd2QIgnhkBIB2YhCFemgAZVpIxYd7ZgCDd2IAhXhkAIt/agCLf2oAiX1oAIl8aACJfGgAiX1oAIl8aACMgGsAi39qAIl8aACNgWwAi35pAIl9aACLfmgAj4JsAI+CbQCKfmgAin5pAI2AawCPgm0AjYBrAIt/aQCJfWgAin5nAIl9ZgCLgGgAjIBpAId7ZACPgmsAaVxGyYV4ZBCJfGcAh3pkEIh7ZQiOgWoAjoFpAI2AaACNgWYAjYFnAI2BZwCOgmgAj4FoAI+BaACPgWgAj4FoAI+AZwCPgGcA"], [19, 14, "vra0/1FKUv82MkP/RD5d/1JNef9NSXr/SUdy/0lJcv9KSHf/REJ0/0xJcv9eWnr/W1V8/0pCdf9ORnL/XFVt/2hhbv91bXf/wrm6/7qysf9PSFb/My5M/2Rdhv9FQmv/W1iD/0hHd/9ST4n/RkGF/yAcY/9KRoX/amea/z45cP8/OHT/PThn/2Zkfv91coL/SkNQ/8vCxv+5tar/SEdD/4mLkP/HyNX/cnSD/7O1yf+Slqr/j5Sr/4uQrv9gZYn/jJG1/5SYvP9VWH//goSs/21wlf+UlbX/goKb/0hCVP/KwMf/uLiw/z9CQv9scHn/e36Q/0ZJZ/9vcJf/cHSV/3Z7mf9xd5b/RUtt/1ZcgP9kapD/TVJ+/3p/r/9kaJv/d3up/15fhP9UT2b/xrzE/7Gwt/9AQFn/LixX/x8cU/8TEk3/FxZV/ykna/8bGWH/EA9Y/xUWXP8jJWX/Ki5q/ycqbv8gIm7/Iids/zA3bP8xNFv/XFhv/8m/yP+pprb/Q0Fk/yEeVP9GQn7/cHCf/1ZXgv8hIlT/Nzdw/2JjnP9ISoL/Jylj/ystav8uMXT/KC1x/yowbv8qMGX/Ky1U/15Zb//Nw8z/rqy6/z09Vf89PFn/uLfQ/9fa5f/Dxsv/cXZ9/6uwvf/Y3Oz/pqrA/1VXgP8ZGlX/Li9x/y4ycP81Onf/OD16/zEzY/9aVWz/yb/H/7Ovvv8zL0j/V1Vq/8bF0/+mpqr/1tbU/6eqqf+usLX/0dTa/9zf6v90d5T/Cgw9/yksZv8lKmr/HCFj/xsiXf8tMFz/YV1z/8rEyP+0r7T/REBS/zcwT/85MVP/rKm6/9LQ2/9pZ3v/PztY/5+duP/Bwtn/Y2SB/1VVev9tbZr/PDxu/1VUh/9xcKD/Pjtf/19bbf/JxMr/sKm1/0E8V/8oJEP/g3+g/9TR7f9taYT/GRYx/3l2kf/j4Pr/fXqV/0dEXf/Hw9v/y8jf/3Btgv+ysMP/zMre/1xZav9YV2H/ysbN/6+ptv80MEj/TUte/+Ti8P/k4/D/hYWT/2ppdf/V1dz/1tfc/2FiZ/9bXGH/wMHG/9DS1/+Hi4//0tXa/+Ll6/9mZW7/V1Ve/9jS2v+tqK//MS5A/1VSY//Mydb/19Xj/7e2xP+SkaD/0dDf///////NzNr/XFxu/19gc/+gobb/ZWV+/6+vy//Ix+f/UU5p/1RQX//DvMP/pZ+s/zk0Tv80L0n/WFNv/29shv9kYHz/SUVk/1VQcv9uao3/amWL/zEsV/8cF0b/My1g/yomXP9GQXv/UUyF/zw2YP9LRlj/jIaJ/62ltP9TTWX/SkRc/zUvSP8sKD//MSxG/0Q+Wv9AO1j/Pzpa/1BLbf9RTHD/R0Jq/0VAaP9HQmr/RD5o/zw3XP9DPlf/U05V/6Obmf8="]]
 for(const [x,y,z,w,h,b64] of [[-14.26,2.07,.188,4.89,2.269,frames[0]],[L+7.36,5.91,.315,.809,.679,frames[1]]]){
  const pic=tex(b64[0],b64[1],ctx=>{
   const bytes=atob(b64[2])
   const image=ctx.createImageData(...b64.slice(0,2))
   for(let j=0;j<bytes.length;j++)image.data[j]=bytes.charCodeAt(j)
   ctx.putImageData(image,0,0)
  })
  const panel=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:pic,roughness:.8,transparent:true,depthWrite:false,alphaTest:.015,side:T.FrontSide}),'22号楼 · 门侧题字',false)
  panel.position.set(x,y,z)
 }
 for(const [key,a] of pieces){
  const geo=new T.BufferGeometry()
  for(let [name,data] of [['position',a.p],['normal',a.n],['color',a.c]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(a.t);geo.computeBoundingSphere()
  mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:key ? .241 : .825,metalness:key ? .27 : .054}),key?'22号楼 · 玻璃':'22号楼 · 立面')
 }
 unit.dispose();disc.dispose()
}
