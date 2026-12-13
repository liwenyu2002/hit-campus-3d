// Keep the ticket gate, athletic stands, lamps and curb clearance in the same
// space as the route. All changes use the real-time scene's local metre grid.
const west=607, scale=.934
const rows=[
 [811.39,-819.96,1.6,2],[-100.61,-115.96,0,-1.5],[275.39,76.04,-2,0],
 [411.39,84.04,0,1.4],[795.39,-739.96,2.7,-1],[731.39,-779.96,-1.1,2.3],
 [803.39,-827.96,-.5,-2.4],[763.39,-795.96,2.67,0],[427.39,84.04,0,1.8],
 [483.39,84.04,0,1.9],[571.39,20.04,0,-2.7],
 [-157.11,-4.64,-.7,-1.7],[7.94,-73.65,.5,-2.4],[94.69,-93.16,3.35,-1],[1.96,-71.17,-1,-3.4]
]
export function clearLane(root,i,nav){
 if(i===1)return
 for(const g of root.children){
  const tag=g.userData.reuse
  if(!i&&(g.userData.label==='一校区体育场'||g.name==='一校区体育场')){
   // The east end of the old grandstand crossed the road by the pool.
   // Anchor the west end at the overhead gallery. Match the seating below.
   g.scale.x=scale;g.position.x=west*(1-scale)
   g.updateMatrixWorld(true)
  }
  if(!tag||!g.transforms26)continue
  const chairs=!i&&tag.startsWith('@看台椅'),lamp=!i&&tag==='@路灯'
  const tree=tag.startsWith('@乔木')
  if(!chairs&&!lamp&&!tree)continue
  for(const {position:p,matrixWorld:m} of g.transforms26){
   const {x,z}=p
   if(chairs&&x>604&&z< -580)p.x=west+(x-west)*scale
   if(lamp&&Math.abs(x-576)<.01&&[-98,-73,-48,27].includes(Math.round(z))){
    if(z>0)p.z=29.75
    else p.x=579.81
   }
   if(tree)for(const [a,b,dx,dz] of rows){
    if(Math.abs(x-a)+Math.abs(z-b)<.07){p.x+=dx;p.z+=dz;break}
   }
   m.elements[12]=p.x;m.elements[14]=p.z
  }
 }
 if(i)return
 const level=nav.level,obstacle=nav.obstacle
 const sample=(fn,x,z,open)=>{
  // On the inside of this bend, the inverse stadium transform can land
  // on the pool wall across the street. Never remap the dual carriageway.
  if(x>776&&x<802&&z>=-708&&z<=-587){
   const t=Math.max(0,-z-609)
   const centre=t<71?779.74+.002032*t*t:789.98+.348*(t-71)
   if(Math.abs(x-centre)<2.92&&x<786.22+Math.max(0,-z-650)*.48)return open
  }
  if(x>=607&&x<795&&z< -590&&z> -780){
   const old=west+(x-west)/scale
   if(old<796.5&&(z< -692||x<781||z< -656&&x<786)){
    const n=fn(old,z)
    if(n!==open)return n
   }
   if(z> -703&&z< -642&&x<786.4-.481*(z+650)&&x>775)return open
   if(x<773||z< -693)return fn(old,z)
  }
  if(x>=794&&x<800&&z> -704&&z< -678)return open
  if(x>=575.12&&x<=576.88&&[-48,-73,-98,27].some(a=>Math.abs(z-a)<.88))return open
  if(Math.abs(x-579.81)<.43&&[-48,-73,-98].some(a=>Math.abs(z-a)<.43))return open===101?0:6
  return fn(x,z)
 }
 nav.level=(x,z)=>sample(level,x,z,101)
 nav.obstacle=(x,z)=>sample(obstacle,x,z,0)
}
