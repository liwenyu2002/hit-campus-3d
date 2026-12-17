// Axis and route control points were transcribed from the published visitor map.
// All following coordinates are in map units. Widths and offsets are in metres.
const m=1.84, world=([x,z])=>[x*m,z*m]
const asphalt='#666a6a',walk='#bfb9a9',edge='#dbd7c8',line='#e6e5d5'
const routes=[
  [22,[[105,45],[121,53],[144,74],[153,101],[153,336.3]]],
  [22,[[153,406.3],[153,573],[152,619],[138,709],[137,845]]],
  [12,[[413,254],[413,337.8]]],
  [12,[[413,407.8],[413,430],[418,453],[427,474],[438,489],[463,506],[490,516],[517,519],[545,514],[582,502],[649,477]]],
  [23,[[30,400],[157,401],[364,407],[425,407],[453,404],[482,397],[521,383],[654,332],[674,326],[704,323],[751,325],[770,328],[935,382],[1120,391]]],
  [19,[[30,572],[153,572],[175,573],[196,583],[320,648],[337,659],[345,672],[347,688],[347,710],[354,826]]],
  [19,[[40,827],[278,735],[319,714],[347,710],[577,710],[596,713],[612,721],[644,749],[656,766],[678,800]]],
  [32,[[678,800],[747,762],[802,733],[824,724],[846,720],[877,720],[1120,730]]],
  [14,[[580,503],[592,535],[611,569],[625,588],[645,608],[674,631],[711,658],[737,681],[750,699],[774,746]]],
  [10,[[669,627],[605,718]]],
  [8.8,[[234,403],[234,523],[358,589],[331,641]]],
  [7.6,[[165,466],[318,466]]],
  [6.8,[[188,466],[188,424],[355,426],[371,431],[385,441],[408,453],[418,453]]],
  [6.8,[[318,426],[318,500],[333,500],[361,515],[365,529],[435,489]]],
  [9.5,[[517,519],[517,561],[514,589],[507,609],[482,640],[481,709]]],
  [8.5,[[258,617],[270,594],[274,582],[278,560],[279,547]]],
  [7,[[349,605],[390,637],[481,637]]],
  [6.7,[[481,689],[526,689],[570,689],[603,710],[611,710]]],
  [6.5,[[516,583],[466,584],[439,590],[419,608],[392,637]]]
]
const paths=[
  [[160,468],[160,558],[170,567],[226,567],[234,557],[234,523]],
  [[234,510],[245,508],[322,508],[335,502]],
  [[254,508],[254,522],[310,552],[331,549],[365,529],[376,546],[387,581],[385,594]],
  [[279,466],[279,507]],[[298,508],[293,544]],[[341,466],[318,466]],
  [[222,571],[225,555],[234,543],[253,534]],
  [[365,529],[360,554],[350,580],[329,597]],[[234,555],[267,573],[318,579],[329,584],[345,605]],
  [[260,606],[312,633],[330,640]],[[337,606],[328,615],[297,610],[274,596]],
  [[418,525],[454,547],[484,549],[517,542]],[[432,539],[440,576],[432,595]],
  [[379,476],[365,478],[346,511],[332,531],[319,546]],[[401,492],[414,500]],
  [[445,495],[483,470],[494,432],[498,406],[549,386]],
  [[462,507],[482,470],[490,435],[483,398]],[[494,432],[512,452],[550,441],[568,411]],
  [[475,473],[492,501],[506,500],[513,492]],[[412,430],[399,459],[378,464]],
  [[198,425],[198,418],[318,419],[318,426]],[[258,427],[258,410]],
  [[169,467],[169,455]],[[210,467],[210,458]],[[259,467],[259,456]],
  [[304,458],[304,466]],[[344,459],[344,475]],
  [[356,621],[391,646],[382,663],[384,706]],[[347,667],[370,662],[405,662]],
  [[395,635],[395,671],[479,671]],[[481,660],[469,660]],[[480,646],[412,646]],
  [[352,694],[370,699],[480,699]],[[418,670],[417,679]],[[441,670],[442,683]],
  [[516,576],[535,580],[567,581],[584,568],[601,555]],[[528,546],[509,546],[498,516]],
  [[500,616],[520,612],[544,628],[531,652],[507,650]],[[481,660],[504,660]],
  [[487,638],[503,651]],[[544,632],[567,601],[578,591]],
  [[607,600],[623,585]],[[615,672],[636,643],[650,616]],
  [[560,664],[560,687]],[[595,660],[621,680]],[[533,642],[547,631]],
  [[635,482],[679,464],[706,471],[713,496],[705,516],[681,533],[651,559],[645,608]],
  [[683,637],[701,601],[756,602],[780,581],[827,596],[849,588],[870,545]]
]
function parallel(points,offset) {
  return points.map(([x,z],i)=>{
    const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)]
    const dx=b[0]-a[0],dz=b[1]-a[1],q=offset/Math.hypot(dx,dz)
    return [x-dz*q,z+dx*q]
  })
}
export function build(k){
  // Layer order is explicit so asphalt, curbs, paint and paths share no faces.
  for(const [x,z,width,angle] of [[234,418,9,0],[234,458,9,0],[308,466,8,1.571],[481,693,10,0],[517,530,10,0],[413,422,13,0],[515,689,7,1.571],[345,596,9,.49],[268,597,9,.48]]) {
    for(let i=-1.92;i<=1.93;i+=.64) {
      const strip=[-width/2,width/2].map(j=>[x*m+i*Math.sin(angle)+j*Math.cos(angle),z*m+i*Math.cos(angle)-j*Math.sin(angle)])
      k.road(strip,.36,'#ece8d9',.076)
    }
  }
  const junctionX=481*m,junctionZ=710*m
  for(const [w,path] of routes){
    const pts=path.map(world)
    if(w>12) {
      for (const side of [-1,1]) {
        const stripe=parallel(pts,(w/2-.85)*side)
        if(w===19 && path[0][0]===40 && side===-1){
          // Keep the side line out of the campus driveway and curve the
          // pavement around the two tangent corners at the T-junction.
          const z=junctionZ-8.65
          const arc=dir=>Array.from({length:8},(_,i)=>{
            const a=i*Math.PI/14
            return [junctionX+dir*(8.1-4.1*Math.sin(a)),z-4.1*(1-Math.cos(a))]
          })
          k.road([...stripe.slice(0,4),...arc(-1)],.16,line,.072)
          k.road([...arc(1).reverse(),...stripe.slice(4)],.16,line,.072)
        }else k.road(stripe,.16,line,.072)
        if(w>=19) k.road(parallel(pts,(w/2-4.45)*side),.12,'#c9cbbe',.069)
      }
      k.road(pts,w>28?2.4:.22,w>28?'#6a8949':'#dbc16f',.068)
    }
    if(w>=8&&w<=12) {
      for(let i=1;i<pts.length;i++){
        const [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(x-u,z-v)
        const p=t=>[x+(u-x)*t/l,z+(v-z)*t/l]
        for(let j=6;j<l-(path[path.length-1][0]===481?17:6);j+=9.5) k.road([p(j),p(j+3.4)],.135,line,.062)
      }
    }
    for (let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(x-u,z-v)
      for(let j=17;j<l-9;j+=w>=14?48:32){
        const off=(w/2+1.3)*(i%2?1:-1)
        const lx=x+((u-x)*j-(v-z)*off)/l,lz=z+((v-z)*j+(u-x)*off)/l
        if(Math.abs((lx-956.8)*.909-(lz-478.4)*.418)<32 && lz>472 && lz<921) continue
        if(Math.abs(lx-junctionX)<21&&Math.abs(lz-junctionZ)<26)continue
        k.lamp(lx,lz,w>=14?8.2:5.2)
      }
    }
  }
  for(const [w,p] of routes) k.road(p.map(world),w,w>=12 || w===9.5?asphalt:'#737776',.055)
  // These short arcs tangent to both straight kerbs replace a square patch
  // of two asphalt colours with a single, continuously paved entrance.
  const entrance=(x,z)=>[junctionX+x,junctionZ+z]
  for(const dir of [-1,1]){
    const bend=Array.from({length:7},(_,i)=>{
      const a=i*Math.PI/12
      return entrance(dir*(8.15-4.05*Math.sin(a)),-12.9+4.05*Math.cos(a))
    })
    k.road(bend,1.3,asphalt,.055)
    const drain=[2.92,4.35].map(x=>entrance(dir*x,-13.7))
    k.road(drain,.39,'#434749',.061)
    for(let i=0;i<10;i++){
      const x=dir*(2.98+i*.145)
      k.road([entrance(x,-13.88),entrance(x,-13.52)],.066,'#7c8079',.063)
    }
    const curb=Array.from({length:7},(_,i)=>{
      const a=i*Math.PI/12
      return entrance(dir*(8.15-3.15*Math.sin(a)),-12.9+3.15*Math.cos(a))
    })
    k.road(curb,.51,edge,.052)
  }
  k.road([entrance(-23,-14),entrance(17,-14)],9.4,walk,.044)
  for(const [w,p] of routes) k.road(p.map(world),w+1,edge,.05)
  for(const [w,p] of routes) k.road(p.map(world),w+(w>12?6.8:4.6),walk,.042)
  for(const p of paths) k.road(p.map(world),3.7,'#c4b8a4',.038)
  plaza(k,378,464,61,44,-.456)
  plaza(k,349,472,43,20,-.456)
  plaza(k,553,618,54,30,.949)
  plaza(k,483,584,33,23,0)
  plaza(k,440,641,58,14,0)
  plaza(k,400,679,64,16,0)
  plaza(k,521,555,13,64,0)
  plaza(k,276,585,32,12,-.45)
  forecourt(k)
}
function plaza(k,x,z,w,d,a) {
  const c=Math.cos(a),s=Math.sin(a)
  const pt=(u,v)=>[x*m+c*u+s*v,z*m-s*u+c*v]
  k.road([pt(-w/2,0),pt(w/2,0)],d,'#cdc7bb',.028)
}
function forecourt(k){
  const yaw=Math.atan2(60,43), c=Math.cos(yaw),s=Math.sin(yaw)
  const p=(u,v)=>[566.5*m+c*u+s*v,623*m-s*u+c*v]
  // Twin lawns, stone paths framing the entrance and a radial arrival court.
  for(const side of [-1,1]){
    for (const [a,b] of [[29,51],[51,88],[88,150]]) {
      const u=side*(a<51?19:31)
      k.road([p(u,a),p(u,b)],a<51?6:5.2,edge,.039)
    }
    k.road([p(side*19,48),p(side*31,52)],6,edge,.04)
    for (const v of [56,70,84,104,121,138]) {
      const [x,z]=p(side*34,v)
      k.lamp(x,z,4.7)
    }
  }
  for (const v of [48,88,143]) k.road([p(-51,v),p(51,v)],6.8,walk,.037)
  k.road([p(0,14),p(0,43)],73,'#cec7bb',.03)
  k.road([p(0,39),p(0,156)],12.4,'#d7cbb7',.033)
  for(const side of [-1,1]) k.road([p(side*5.7,39),p(side*5.7,154)],.34,'#877f74',.044)
  for(const v of [34,33,29,25]) k.road([p(-36,v),p(36,v)],.27,'#88857d',.045)
  k.stop('中轴广场 · 白色塔楼',[p(0,115)[0],7.9,p(0,115)[1]],[566.5*m,44,623*m],
    '沿石径走向门廊。主楼向本部建筑致意，塔顶延续权杖轮廓。广场尺度和灯具据校图与航拍估绘。')
}
