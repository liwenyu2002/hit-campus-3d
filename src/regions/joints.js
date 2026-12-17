// Match only outward faces on the same plane. For example, the ceramic return
// at the end of T5 used to share an entire face with the glazing behind it.
// Keep the backing plane fixed and give the smaller finish a real reveal.
// Run before packing matrices into float32. Never move a collision surface.
export function separateFinishes(batches){
 const planes=new Map(),changes=[]
 function face(m,i,j,sign,x,y,z,u,v,a,b){
  const key=Math.round(x*1e5)+','+Math.round(y*1e5)+','+Math.round(z*1e5)+':'+Math.round((x*m[i+12]+y*m[i+13]+z*m[i+14]+
    Math.hypot(m[i+j],m[i+j+1],m[i+j+2])*.5)*1000)
  const f={m,i,j,sign,l:u-a,r:u+a,t:v-b,b:v+b,area:a*b,rank:0}
  const group=planes.get(key)
  if(group)group.push(f)
  else planes.set(key,[f])
 }
 for(const {kind,matrices:m} of batches.values())if(kind==='box'){
  for(let i=0;i<m.length;i+=16){
   const w=Math.hypot(m[i],m[i+2]),h=m[i+5],d=Math.hypot(m[i+8],m[i+10])
   const c=m[i]/w,s=m[i+8]/d,x=m[i+12],y=m[i+13],z=m[i+14]
   for(const a of [-1,1]){
    face(m,i,0,a,a*c,0,-a*s,a*(x*s+z*c),y,d/2,h/2)
    face(m,i,8,a,a*s,0,a*c,a*(x*c-z*s),y,w/2,h/2)
    face(m,i,4,a,0,a,0,x,z,(Math.abs(m[i])+Math.abs(m[i+8]))/2,(Math.abs(m[i+2])+Math.abs(m[i+10]))/2)
   }
  }
 }
 for(const group of planes.values()){
  if(group.length<2)continue
  group.sort((a,b)=>a.l-b.l)
  for(let i=0;i<group.length;i++){
   const a=group[i]
   for(let j=i+1;j<group.length&&group[j].l<a.r-.002;j++){
    const b=group[j]
    if(a.b<=b.t+.002||a.t>=b.b-.002)continue
    const front=a.area<b.area?a:b,back=front===a?b:a
    if(!front.rank)changes.push(front)
    front.rank=Math.min(3,Math.max(front.rank,back.rank+1))
   }
  }
 }
 for(const {m,i,j,rank,sign} of changes){
  const n=i+j,length=Math.hypot(m[n],m[n+1],m[n+2])
  const delta=rank*Math.min(.009,.001+length*.017)/length
  for(let k=0;k<3;k++){
   m[i+12+k]+=m[n+k]*sign*delta*.5
   m[n+k]*=1+delta
  }
 }
}
