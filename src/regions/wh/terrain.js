// Plan coordinates are aligned with the south gate, not geodetic north.
export const point = ([u,v]) => [1.5*(u-652),1.5*(v-887)]
const coast = [[-205,-225],[-112,38],[18,193],[84,286],[55,345],[133,394],[216,432],[201,543],[168,640],[103,755],[18,860],[-68,1030],[-130,1260],[-210,1530],[-240,1810]].map(point)
const smooth = (a,b,t) => {
  const x = Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}
const blend = (a,b,t) => a+(b-a)*t
// Piecewise cubic coastal profile. Tangents vanish at the cape and cove.
const slopes = coast.map(([x,z],i) => {
  const a=coast[i-1], b=coast[i+1]
  return !a || !b || (x-a[0])*(b[0]-x)<=0 ? 0 : (b[0]-a[0])/(b[1]-a[1])
})
export function shoreX(z) {
  let i=0, j=coast.length-1
  while(j-i>1) {
    const m=(i+j)>>1
    if(z<coast[m][1]) j=m
    else i=m
  }
  const [x0,z0]=coast[i], [x1,z1]=coast[j], dz=z1-z0
  const t=Math.max(0,Math.min(1,(z-z0)/dz))
  return blend(x0,x1,t*t*(3-2*t))+t*(1-t)*dz*((1-t)*slopes[i]-t*slopes[j])
}
const mound = (x,z,rx,rz) => {
  const r=Math.max(0,1-(x/rx)**2-(z/rz)**2)
  return r*r
}
export function elevation(x,z) {
  const d=x-shoreX(z)
  if(d<0) return Math.max(-7,d*.08)
  if(d<=78) return Math.min(3.2,d*.052)
  // Connect the low sports field, lake and the main building terrace with
  // a shallow ramp on the east-west avenue. The north grounds rise in steps.
  const west=smooth(-536,-600,x)
  let y=26-3*smooth(-409,-395,z-51*smooth(22,39,x))-3*smooth(-96,-85,z)
           -2*smooth(46.7,57.4,z)-2*smooth(264,318,z)*smooth(85,30,x)
  const edge=Math.max(smooth(212,295,x),smooth(-558,-665,x))
  if(edge>0) y=blend(y,26-3*smooth(-439,-336,z)-3*smooth(-126,-43,z)-2*smooth(22,109,z)-2*smooth(235,334,z),edge)
  const east=smooth(39,70,x)
  y=blend(y,16,east*smooth(201,249,z))
  if (z < -728) {
    const h = 68*mound(x+348,z+1020,350,253)+38*mound(x+53,z+1164,395,340)
            +20*mound(x+592,z+1215,205,296)+47*mound(x-330,z+918,435,388)
    y+=h*smooth(-805,-902,z)*smooth(-670,-585,x)
  }
  if(x>200) y+=smooth(205,343,x)*(29*mound(x-327,z+289,157,285)+18*mound(x-429,z+713,248,430))
  // Hillside facing the library and the sea inlet. Keep the teaching and
  // residence parcels level, and the coastal terrace level around the pond.
  if(x < -424) {
    y+=20*mound(x+525,z+678,125,186)
    y=blend(y,11,west*smooth(-432,-620,z))
  }
  if (z>384) y-=4.5*smooth(400,730,z)
  return blend(3.2,y,smooth(78,168,d))
}
