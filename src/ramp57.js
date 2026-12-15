// Rainbow corridor, Gewu to Xuezi. The flight and the two level decks were
// exported as separate solids. Their shared faces flickered through the fascia.
export function ramp57(THREE,root,i,nav,winter){
 if(i!==0)return
 const span=root.children.find(o=>o.userData.label==='彩虹暖廊')
 const frame=span?.children.find(o=>o.material?.name==='建筑与景观')
 const g=frame?.geometry,idx=g?.index?.array
 if(!idx)return

 const p=g.attributes.position,centre=313.37,half=2.889
 const top=-76.014,bottom=-84.698,run=top-bottom,rise=2.071
 const near=(a,b)=>Math.abs(a-b)<.0002
 const keep=[],ends=new Map(),sill=new Map()
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j],b=idx[j+1],c=idx[j+2]
  const za=p.getZ(a),zb=p.getZ(b),zc=p.getZ(c)
  const lo=Math.min(za,zb,zc),hi=Math.max(za,zb,zc)
  if(lo>=bottom-.0002&&hi<=top+.0002){
   // The twelve tread cheeks on each side lie exactly in the plane of
   // the continuous blue spandrel. Keep the spandrel and all risers.
   const x=p.getX(a)
   if(near(Math.abs(x-centre),half)&&near(p.getX(b),x)&&near(p.getX(c),x)){
    if(near(hi-lo,run/12))continue
    if(near(hi-lo,run)){
     // Close the 1 mm gap between the outer skin and the stair underside.
     for(const k of [a,b,c]){
      const level=7.385+(p.getZ(k)-top)*rise/run
      if(near(p.getY(k),level-.413))sill.set(k,level-.414)
     }
    }
   }
   if(near(hi,lo)&&(near(lo,top)||near(lo,bottom))){
    const ya=p.getY(a),yb=p.getY(b),yc=p.getY(c)
    const height=Math.max(ya,yb,yc)-Math.min(ya,yb,yc)
    ends.set(a,height);ends.set(b,height);ends.set(c,height)
   }
  }
  keep.push(a,b,c)
 }
 if(keep.length===idx.length)return

 for(const [k,y] of sill)p.setY(k,y)

 // End caps have independent vertices. Stop the transverse slab, riser and
 // ceiling faces at the inside of the window jambs. The only visible returns
 // are the 46 mm steps between the flat and inclined soffits on each floor.
 for(const [k,height] of ends){
  const upper=near(p.getZ(k),top),floor=upper?7.385:5.314
  const x=p.getX(k)-centre,u=Math.abs(x),h=p.getY(k)-floor
  const inner=upper?2.7445:2.725,outer=upper?2.9155:2.925
  if(near(u,half)){
   p.setX(k,centre+Math.sign(x)*inner)
   if(near(height,.46)&&near(h,0))p.setY(k,floor-.414)
   if(near(height,.417))p.setY(k,floor+(near(h,3.256)?3.21:3.256))
  }else if(near(u,inner)||near(u,outer)){
   if(near(h,upper?-.444:-.448))p.setY(k,floor-.46)
  }else if(upper&&u<outer&&(near(h,-.387)||near(h,-.31)||
          near(h,3.593)||near(h,3.67)||near(h,3.101)||near(h,3.16))){
   // The projecting silver trim terminates against the outside of the jamb.
   p.setX(k,centre+Math.sign(x)*outer)
  }
 }
 p.needsUpdate=true
 g.setIndex(new THREE.BufferAttribute(new idx.constructor(keep),1))
}
