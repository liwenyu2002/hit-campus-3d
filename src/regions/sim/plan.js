// North is 14° counter-clockwise from the avenue grid. Dimensions in metres.
// Road centre lines and building footprints adapted from OpenStreetMap (ODbL)
// via OpenFreeMap/OpenMapTiles. See docs/大科学工程.md for sources and estimates.
export const tilt = -14 * Math.PI / 180
export const plots = {
  hall:   {x: 6, z:-203, w:145, d:113, h:36, yaw:0},
  plasma: {x:-140,z:-179, w:49, d:32, h:22, yaw:0},
  magnet: {x:-140,z:-257,w:25,d:49,h:22.5,yaw:Math.PI/2},
  animal: {x:150,z:-162,w:40,d:24,h:10,yaw:0},
  power:  {x:140,z:-225,w:59,d:35,h:11,yaw:0},
  center: {x:-63,z:266,w:64,d:55,h:19,yaw:Math.PI},
  east:   {x:151,z:-51,w:94,d:32,h:18,yaw:-Math.PI/2},
  south:  {x:122,z:25,w:86,d:38,h:18,yaw:Math.PI}
}
export const lanes = [
  [11,[[-211,-120],[221,-120]]],
  [7,[[-81,-303],[-81,222],[-79,225],[-62,225]]],
  [7,[[-182,-120],[-181,-297],[-179,-301],[-175,-303],[88,-303],[92,-301],[94,-297],[96,-97],[93,-72],[90,-55],[80,-21],[72,1],[49,53],[49,56],[53,57],[174,58],[178,56],[180,52],[179,-244],[177,-248],[173,-250],[95,-250]]],
  [6,[[95,-197],[179,-197]]],
  [5,[[-180,-219],[-81,-219]]],
  [5,[[-181,-148],[-81,-148]]],
  [6,[[-81,-136],[95,-136]]],
  [5,[[95,-139],[180,-139]]],
  [5,[[97,-107],[180,-107]]],
  [5,[[95,-78],[119,-78],[122,-75],[122,-13],[119,-10],[78,-10]]],
  [5,[[75,-6],[179,-6]]],
]
export const walks = [
  [3.6,[[6,-143],[6,-120],[6,-87],[11,-70],[31,-54],[52,-46],[86,-42]]],
  [3,[[6,-87],[-22,-73],[-33,-53],[-33,53],[-48,87],[-63,105],[-80,114]]],
  [3,[[49,57],[23,68],[-33,53],[-81,53]]],
  [2.4,[[-81,204],[-127,185],[-151,157],[-162,101],[-162,28],[-151,-37],[-126,-73],[-81,-73]]],
  [3,[[-81,114],[-8,141],[60,170],[104,175],[142,155],[168,117],[180,58]]],
  [3,[[142,155],[154,198],[143,228],[118,250],[58,263],[21,252],[-17,226],[-63,225]]],
  [3,[[-63,105],[-10,77],[19,80],[60,111],[60,170]]],
]
export function isGreen(x,z,padding=2) {
  if(x < -192+padding || x > 187+Math.max(0,z+150)*.09-padding || z < -316+padding || z>304-padding) return false
  if(x>186-padding && Math.abs(z+120)<24+padding) return false
  if(Math.abs(x-6)<56+padding && z< -250+padding) return false
  if(Math.abs(x-6)<86+padding && z< -121+padding && z>-153-padding) return false
  if(x<-98+padding && x>-167-padding && z>-234-padding && z< -198+padding) return false
  if(x> -105-padding && x< -20+padding && z > 218-padding) return false
  for(const p of Object.values(plots)) {
    const [w,d]=Math.abs(Math.sin(p.yaw))>.5?[p.d,p.w]:[p.w,p.d]
    if(Math.abs(x-p.x)<w/2+6+padding && Math.abs(z-p.z)<d/2+6+padding) return false
  }
  for(const routes of [lanes,walks]) for(const [w,pts] of routes){
    for(let i=1;i<pts.length;i++) {
      const [a,b]=pts[i-1],[u,v]=pts[i]
      const dx=u-a, dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      if((x-a-dx*t)**2+(z-b-dz*t)**2<(w/2+padding+(routes===lanes?2:0))**2) return false
    }
  }
  return true
}
