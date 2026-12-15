// Survey-local centres. The optional fifth value bounds the original walk
// cells, including low pine branches. Keep both pieces of each tree together.
const moves=[
 [
  [-139.75,-123.962,-140.5,-123.962],[126.8,32,129.6,32],
  [176.8,-18.4,187.1,-21.15],[281.9,35.178,282.7,35.178],
  [435.998,28.646,436.5,27.35],[492.25,52.038,492.7,51.25,1.15],
  [620.25,-186.473,620.25,-178.2,2]
 ],
 [
  [-204.628,28.655,-204.63,27.15],[-203.439,64.785,-196.9,63.8],
  [-203.439,72.785,-200.7,73.8],[-180.027,-583.706,-180.03,-587.2],
  [-99.439,-583.215,-98.2,-587.2,1.1],
  [33.45,-88,32.1,-88,1.6],[33.45,-83,32.1,-83,1.3],
  [181.71,-439.833,180.8,-441.25],[181.71,-447.875,180.8,-449.3],
  [181.71,-455.917,180.8,-457.35,.8],[181.71,-463.958,180.8,-465.4],
  [181.71,-472,180.8,-473.45],
  [220.561,-503.215,220.3,-502.15],
  [244.26,-480.183,244.26,-478.45,3.15],[250.76,-480.183,250.76,-478.45,3.15],
  [244.561,-487.215,237.8,-501],[252.561,-487.215,257.2,-478.45],
  [260.561,-487.215,264.15,-487.2],[252.561,-503.215,252.56,-502.15],
  // The two overlapping conifers share one mask and move as a pair.
  [244.561,-503.215,242.561,-498.615,5.4],[245.562,-505.675,243.562,-501.075,0]
 ],
 [
  [-127.081,-42.353,-124.6,-42.9],[-108.529,-46.824,-113.3,-43.3,3.8],
  [-60,-58,-64,-57,3],[17.647,-75.882,21.1,-76.4,2.9],
  [-25.925,-245.849,-26.425,-245.849,1.05],[-20.341,-245.782,-20.091,-247.032,.78],
  [-10.963,-247.811,-10.963,-248.561],[7.709,-251.234,7.709,-252.484],
  [18.806,-254.425,18.056,-254.675,.8],[25.88,-256.477,25.38,-256.977,.82],
  [89.399,-115.784,90.4,-115.8],[486.194,-407.565,488.2,-407.6],
  [346.463,230.169,343.5,230.9],[352.127,245.901,346.9,247.2],
  [366.272,290.189,356.5,292.2],[389.136,310.793,389.6,314,3],
  [435.027,299.783,436,304],[393.593,206.575,392.8,204.3],
  [445.142,195.5,444.9,193.2],
  // Keep the 6.2 m row along Zhigu's north frontage parallel to the kerb.
  [356.131,221.127,358.86,223.15,1.5],[362.195,219.838,362.65,221.94,1.5],
  [368.26,218.549,368.71,220.65],[374.324,217.26,374.77,219.36,1.5],
  [380.389,215.971,380.84,218.07,1.1],[386.453,214.682,386.9,216.78,1.1],
  [392.518,213.393,392.97,215.49,1.5],[398.582,212.104,399.03,214.2],
  [404.647,210.815,405.1,212.92],[410.711,209.526,411.16,211.63,1.4],
  [416.776,208.237,417.23,210.34],[422.84,206.948,423.29,209.05],
  [428.905,205.659,429.36,207.76],[434.969,204.37,435.42,206.47,1.2],
  [441.034,203.081,441.48,205.18,1.2],[447.098,201.792,447.55,203.89]
 ]
]
export function treeClear51(THREE,root,i,nav,winter){
 if(!moves[i])return
 const id=(x,z)=>Math.round(x*1000)*2000000+Math.round(z*1000)
 const targets=new Map(moves[i].map(row=>[id(row[0],row[1]),row]))
 const active=new Set()
 for(const o of root.children){
  if(!o.isInstancedMesh||o.userData.treeStyle===undefined)continue
  const m=o.instanceMatrix.array
  let dirty=false
  for(let k=12;k<16*o.count;k+=16){
   const row=targets.get(id(m[k],m[k+2]))
   if(!row)continue
   m[k]=row[2];m[k+2]=row[3]
   active.add(row);dirty=true
  }
  if(dirty){
   o.instanceMatrix.needsUpdate=true
   o.boundingBox=null;o.computeBoundingSphere()
  }
 }
 if(!active.size||!nav?.level)return
 // Reuse the precomputed trunk and branch masks without rounding the
 // translation to whole cells. Candidate boxes were checked against the
 // non-tree geometry separately. No changes to the air or terrain maps.
 const level=nav.level,cells=new Map()
 const key=(x,z)=>Math.floor(x/8)+512*Math.floor(z/8)
 for(const row of active){
  const [x,z,u,v,r=1]=row
  if(!r)continue
  for(const [a,b] of [[x,z],[u,v]]){
   for(let p=Math.floor((a-r)/8);p<=Math.floor((a+r)/8);p++)
    for(let q=Math.floor((b-r)/8);q<=Math.floor((b+r)/8);q++){
     const k=p+q*512
     if(!cells.has(k))cells.set(k,new Set())
     cells.get(k).add(row)
    }
  }
 }
 nav.level=(a,b)=>{
  const prior=level(a,b),near=cells.get(key(a,b))
  if(!near)return prior
  let clear=false
  for(const [x,z,u,v,r=1] of near){
   if(Math.abs(a-u)<r&&Math.abs(b-v)<r&&!level(x+a-u,z+b-v))return 0
   if(!prior&&Math.abs(a-x)<r&&Math.abs(b-z)<r)clear=true
  }
  return clear?101:prior
 }
}
