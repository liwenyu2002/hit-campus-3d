import * as T from 'three'

// Distances are metres. Rotation is applied later by the shared axle shader.
// Mirror both X and Z on the other side so the outer face keeps its winding.
export function buildWheel({stamp,disc},s,z,tag){
  const front=tag===6, tau=Math.PI*2, N=48, ribs=40, count=front?6:8
  const {sin,cos,hypot}=Math
  const groups=new Map()
  const layer=col=>{
    if(!groups.has(col))groups.set(col,{p:[],n:[],i:[]})
    return groups.get(col)
  }
  function vertex(g,x,r,a,nx,nr){
    const k=g.p.length/3,d=hypot(nx,nr)
    g.p.push(s*x,r*cos(a),s*r*sin(a))
    g.n.push(s*nx/d,nr*cos(a)/d,s*nr*sin(a)/d)
    return k
  }
  // An ordered section from the rear of the wheel to the axle. A row gives
  // the axial distance, radius, next strip colour and meridian normal.
  function turn(rows,n=N){
    for(let j=1;j<rows.length;j++){
      const [x,r,c,h,v]=rows[j-1],[X,R,,H,V]=rows[j]
      const g=layer(c),b=g.p.length/3
      for(let k=0;k<n;k++){
        const a=tau*k/n
        vertex(g,x,r,a,h,v);vertex(g,X,R,a,H,V)
        const l=b+2*k,m=b+2*((k+1)%n)
        if(r)g.i.push(l,m,l+1)
        if(R)g.i.push(l+1,m,m+1)
      }
    }
  }
  // Twin recessed tread channels, rounded shoulders, raised sidewall bead.
  turn([
    [.735,0,0x14171b,-1,0],[.735,.310,0x1c2024,-1,.12],
    [.742,.331,0x23272b,-.78,.62],[.765,.346,0x282a2b,-.16,1],
    [.812,.347,0x101115,0,1],[.816,.340,0x121317,0,1],
    [.820,.347,0x292b2c,0,1],[.871,.347,0x101115,0,1],
    [.875,.340,0x111317,0,1],[.879,.347,0x26282b,0,1],
    [.916,.346,0x25282b,.11,1],[.939,.338,0x202327,.60,.8],
    [.953,.320,0x1b1e21,.9,.4],[.961,.302,0x2a2d30,.96,.26],
    [.963,.298,0x202326,1,0],[.964,.292,0x1b1e22,1,.03],
    [.964,.269,0x24262a,1,-.04],[.962,.257,0x191c21,1,-.24],
    [.956,.244,0x0e1115,.95,-.30],[.952,.221,0,1,-.2]
  ],ribs)
  // Angled sipes across the shoulder. Match the underlying polygon chords
  // so a groove stays flush as the wheel spins, even at grazing angles.
  function siping(rows,col){
    const N=ribs
    const g=layer(col)
    for(let j=0;j<N;j++){
      let last
      for(const [x,r,f,h,v] of rows){
        const k=g.p.length/3
        for(const u of [f,f+.125]){
          const a=(j+u)*tau/N
          const R=r*cos(Math.PI/N)/cos((u-.5)*tau/N)
          vertex(g,x+.00072*h,Math.min(.346997,R+.00072*v),a,h,v)
        }
        if(last!==undefined)g.i.push(last,last+1,k,k,last+1,k+1)
        last=k
      }
    }
  }
  siping([[.881,.347,.14,0,1],[.916,.346,.54,.11,1],[.939,.338,.71,.6,.8],[.953,.320,.60,.9,.4]],0x101216)
  siping([[.822,.347,.63,0,1],[.869,.347,.19,0,1]],0x151719)

  // Rolled rim lip, shadow inside the channel and dished alloy wheel face.
  const outer=.187,inner=.110, x0=.930,x1=front?.963:.922
  turn([
    [.952,.225,0x787f84,.85,.48],[.959,.225,0xcbd0d1,.42,.92],
    [.965,.220,0xe4e6e3,.98,.15],[.965,.212,0xa3acb2,1,-.22],
    [.957,.207,0x525b64,.22,-1],[.933,.205,0x636e79,.12,-1],
    [.927,.198,0xb4bbc0,.81,-.59],[x0,outer,0,1,.12]
  ])
  // Each sector has a genuine opening, recessed edge and a dark drum behind.
  const step=N/count,half=Math.PI/count
  const face=layer(0xbac0c3),edge=layer(0x6c757f),drum=layer(0x10151b)
  const pitch=(x1-x0)/(outer-inner)
  for(let j=0;j<count;j++){
    const a=tau*j/count,m=(step+2)*2
    const rim=[],hole=[],lip=[],back=[]
    const center=vertex(drum,.891,.149,a,1,0)
    for(let k=0;k<m;k++){
      const f=k<=step?2*k/step-1:k===step+1?1:k===m-1?-1:1-2*(k-step-2)/step
      const l=k<=step?1:k===step+1||k===m-1?0:-1
      const r=.149+.038*l
      const b=l===0?f*Math.PI/2:l>0?f*1.07:Math.PI-f*1.07
      const R=.149+(front?.026:.020)*cos(b)
      const A=a+(front?.247:.177)*sin(b)
      const X=x0+pitch*(outer-R)
      rim.push(vertex(face,x0+pitch*(outer-r),r,a+f*half,1,pitch))
      hole.push(vertex(face,X-.002,R,A,1,pitch-.23*cos(b)))
      lip.push(vertex(edge,X-.002,R,A,.52,-cos(b)))
      back.push(vertex(edge,X-.012,.149+.82*(R-.149),a+.89*(A-a),.12,-cos(b)))
    }
    for(let k=0;k<m;k++){
      const i=(k+1)%m
      face.i.push(rim[k],rim[i],hole[k],hole[k],rim[i],hole[i])
      edge.i.push(lip[k],lip[i],back[k],back[k],lip[i],back[i])
    }
    // A dark cap at the bottom of the recess.
    const cap=back.map(i=>{
      const [x,y,w]=edge.p.slice(i*3,i*3+3)
      return vertex(drum,s*x,hypot(y,w),Math.atan2(s*w,y),1,0)
    })
    for(let i=0;i<m;i++)drum.i.push(center,cap[i],cap[(i+1)%m])
  }
  // Domed front centre vs. recessed rear dish. Machined hub, seal and cap.
  const flange=front?.967:.929, cap=front?.986:.974
  turn([
    [x1,inner+.001,0xbcc2c6,1,pitch],[flange,.102,0x90989e,1,0],
    [flange,.065,0x42484e,1,0],[flange-.004,.060,0x20262c,.35,-1],
    [flange,.053,0x747d85,.36,1],[cap-.005,.047,0xcfd4d5,.57,.8],
    [cap,.040,0xb4bbc1,1,.15],[cap+.001,.029,0x535d68,1,0],
    [cap+.001,0,0,1,0]
  ],24)
  for(let j=0;j<6;j++){
    const a=tau*(j+.5)/6,y=.347+.082*cos(a),Z=z+s*.082*sin(a)
    disc(s*(flange+.001),y,Z,.0165,.004,0x44494e,tag,0,8)
    disc(s*(flange+.008),y,Z,.012,.012,0xced2d4,tag,0,6)
    disc(s*(flange+.014),y,Z,.007,.0018,0x666d72,tag,0,6)
  }
  for(const [col,{p,n,i}] of groups){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setIndex(i)
    stamp(g,0,.347,z,col,tag)
  }
}
