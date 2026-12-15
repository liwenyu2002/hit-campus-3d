// The open waist and the staggered opal sleeves follow the bridge photograph.
// The upper tips are partly obscured there. Heights and spacing are estimates.
export function pinecone55(T,root,night={value:0},amber={value:0}){
 const pos=[],rgb=[],faces=[],color=new T.Color()
 const iron=0x343b3c,rib=0x626969,trim=0x868884
 const tau=2*Math.PI
 // Each section is [height, tube radius, finish, distance from the axis].
 // Reuse every ring around the seam, including where a curved wire flares out.
 function sweep(n,profile,angle=0){
  const sx=Math.sin(angle),sz=Math.cos(angle)
  let prev,count
  for(const [y,r,tone,d=0] of profile){
   const base=pos.length/3,m=r?n:1
   color.setHex(tone)
   for(let j=0;j<m;j++){
    const a=tau*j/m
    pos.push(d*sx+r*Math.sin(a),y,d*sz+r*Math.cos(a))
    rgb.push(color.r,color.g,color.b)
    if(prev===undefined)continue
    const k=(j+1)%n
    if(count===1)faces.push(prev,base+k,base+j)
    else if(m>1)faces.push(prev+j,prev+k,base+k,prev+j,base+k,base+j)
   }
   if(m===1&&count>1)for(let j=0;j<n;j++)faces.push(prev+j,prev+(j+1)%n,base)
   prev=base;count=m
  }
 }

 // A binding hoop joins the wires without filling in the daylight between them.
 function hoop(y,r,h){
  const lo=y-h/2,hi=y+h/2
  sweep(24,[[lo,r-.006,iron],[lo,r+.015,iron],[hi,r+.015,rib],
   [hi,r-.006,trim],[lo,r-.006,iron]])
 }
 // Measured up from the sidewalk. The bridge mesh supplies the masonry pier.
 sweep(16,[[1.067,.149,iron],[1.09,.149,iron],[1.098,.138,trim],
  [1.102,.097,iron],[1.131,.079,rib],[1.24,.074,iron],[1.24,0,iron]])
 hoop(1.24,.066,.028)
 // Height, spacing in ribs and first rib of each row.
 const rows=[[1.52,4,0],[1.75,3,1],[1.98,2,1],[2.21,2,0],
  [2.92,3,2],[3.15,2,0],[3.38,2,1],[3.61,4,2],[3.834,4,0]]
 const knots=rows.map(([y])=>y)
 knots.splice(4,0,2.57)
 const radius=y=>.063+.331*Math.sin(Math.PI*(y-1.24)/2.72)
 hoop(2.57,radius(2.57),.017)
 for(let i=0;i<12;i++){
  const a=tau*i/12+.13
  // Alternate ribs end at different heights, tapering to three little lights.
  const lights=rows.filter(([,step,first])=>i%step===first)
  const tip=lights.at(-1)[0]
  const wire=[[1.24,.011,iron,.063]]
  for(const y of knots){
   if(y>tip)break
   wire.push([y,.009,rib,radius(y)])
  }
  sweep(5,wire,a)
  for(const [y] of lights){
   const d=radius(y)
   sweep(8,[[y-.092,0,iron,d],[y-.092,.033,iron,d],[y-.078,.038,trim,d],
    [y-.072,.04,0xcac1ae,d],[y-.058,.043,0xe8e0cb,d],[y+.068,.043,0xf5edda,d],
    [y+.083,.034,0xeae3d3,d],[y+.086,0,0xeee7d9,d]],a)
  }
 }

 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(faces);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.1})
 mat.customProgramCacheKey=()=>'bridge-pinecone55'
 mat.onBeforeCompile=s=>{
  s.uniforms.night55=night;s.uniforms.amber55=amber
  s.fragmentShader='uniform float night55, amber55;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float opal55=smoothstep(.47,.86,vColor.r);
   totalEmissiveRadiance+=vec3(1.,.61,.26)*opal55*(1.12*amber55+3.1*night55);
  `)
 }
 const lamp=new T.Mesh(g,mat)
 lamp.name='科学园 · 桥头灯'
 lamp.position.set(102,0,-55)
 lamp.castShadow=lamp.receiveShadow=true
 root.add(lamp)
 return lamp
}
