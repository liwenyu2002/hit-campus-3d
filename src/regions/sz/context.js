import * as T from 'three'

// Map units for footprints, metres for vertical dimensions. Window bays are
// baked into a small, mipmapped atlas shared across all four districts.
const S=1.84
function glazing(){
  const p=new Uint8Array(1024*256*4)
  for(let y=0;y<256;y++) for(let x=0;x<1024;x++){
    const style=x>>8,u=x&15,v=y&15,bay=x>>4,level=y>>4
    const seed=((bay*37+level*79+bay*level*11)%113)/113
    const glass=style===0 ? u>=2&&u<=13&&v>=4&&v<=13 :
      style===1 ? u!==0&&v>=2&&v<=14 :
      style===2 ? (u-7.5)**2+(v-7.5)**2<6+16*Math.sin(.62*bay+level)**2 :
      u>=1&&u<=14&&v>=3&&v<=13
    let r,g,b
    if(glass){
      const light=57+seed*37+v*2
      r=light;g=light+26;b=light+40
      if(style!==2){
        if(seed>.72&&v>7+seed*4){r=185;g=184;b=169}
        if(u===7||v===12){r*=.62;g*=.64;b*=.69}
        if(style===3&&v<6){r=133;g=156;b=161}
        if(style===3&&v===5){r=58;g=63;b=64}
      }
    }else{
      const tone=style===1?184:style===2?204:224
      const grey=tone+(v===0?-38:v===1?14:0)+seed*7
      r=grey;g=grey;b=grey-3
    }
    const i=4*(1024*y+x)
    p[i]=r;p[i+1]=g;p[i+2]=b;p[i+3]=255
  }
  const map=new T.DataTexture(p,1024,256)
  map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.anisotropy=2
  map.needsUpdate=true
  return map
}

export function build(k){
  const pos=[],uv=[],col=[],indices=[]
  // Add only four faces per building; tint varies with height and aspect.
  function wall(a,b,base,h,floors,style,tint){
    const len=Math.hypot(a[0]-b[0],a[1]-b[1])
    const bays=Math.max(1,Math.round(len/(style===1?2.45:3.58)))
    for(let i=0;i<bays;i+=16){
      const n=pos.length/3,stop=Math.min(i+16,bays),color=new T.Color(tint)
      for(const [j,upper] of [[i,0],[stop,0],[stop,1],[i,1]]){
        const f=j/bays
        pos.push(a[0]+(b[0]-a[0])*f,base+upper*h,a[1]+(b[1]-a[1])*f)
        uv.push(style*.25+(j-i)*.0156+.00012,upper*floors/16)
        const tone=upper?1:.69
        col.push(color.r*tone,color.g*tone,color.b*tone)
      }
      indices.push(n,n+1,n+2,n,n+2,n+3)
    }
  }
  function tower(x,z,w,d,f,style=0,yaw=0,height=f*3.25,tint='#fffdf8',lift=0){
    const X=x*S,Z=z*S,W=w*S,D=d*S,c=Math.cos(yaw),s=Math.sin(yaw)
    const at=(u,v)=>[X+u*c+v*s,Z+v*c-u*s]
    const rim=[at(-W/2,-D/2),at(-W/2,D/2),at(W/2,D/2),at(W/2,-D/2)]
    const samples=rim.map(pt=>k.h(...pt))
    const y=k.h(X,Z)+lift, bottom=lift?y:Math.min(y,...samples)-1
    const finish=y+height,roof='#c7ccca'
    k.box(X,(bottom+y+.86)/2,Z,W,y+.86-bottom,D,'#798488',yaw)
    k.block(X,Z,W,D,bottom-.5,finish+.34,yaw)
    for(let i=0;i<4;i++)wall(rim[i],rim[(i+1)%4],y+.84,height-.84,f,style===2&&i%2===1?1:style,tint)
    k.box(X,finish,Z,W+.58,.68,D+.58,roof,yaw)
    const [ex,ez]=at(W*.16,-D*.12)
    k.box(ex,finish+1.33,ez,W*.27,2.1,D*.34,'#a5aeaf',yaw)
    if(f>=10){
      k.box(ex,finish+2.55,ez,W*.3,.4,D*.36,roof,yaw)
      for(const sign of [-1,1]){
        const [cx,cz]=at(sign*(W*.39),0)
        k.box(cx,y+height/2,cz,style===1?1.24:2.6,height,D+.8,style===3?'#ae9280':'#dedfd8',yaw)
      }
    }
    return y
  }
  // Opposite bank, west to east: Heyuan, the research tower and low
  // teaching courtyards, Ocean Center, then the PKU academic precinct.
  for(const [x,z] of [[221,235],[195,221],[179,196],[188,163],[221,145]])
    tower(x,z,15,13,11,3,0,36,'#eee5d9')
  tower(208,181,23,17,3,0,.18)
  tower(261,203,28,21,22,1,0,99.6)
  for(const [x,z,w,d,a] of [
    [302,195,19,10,0],[331,201,23,10,-.3],[342,174,34,11,.12],
    [356,215,22,9,.22],[388,201,25,11,.3],[396,237,22,12,.32],
    [439,225,17,11,.33],[449,282,13,39,-.08],[456,317,21,17,.14],
    [337,320,31,11,.21],[360,306,11,26,.14],[378,295,13,33,.12],
    [632,226,31,20,.18],[696,234,37,14,.1],[743,229,32,14,.04],
    [711,190,57,15,.07],[780,185,66,16,-.03],[856,195,60,14,-.17],
    [690,210,11,16,0],[805,166,10,19,0],[884,216,11,16,0]
  ])tower(x,z,w,d,5,0,a,21.8)
  const ocean=tower(469,247,26,17,14,2,0,60)
  for(const h of [13,29,46]){
    k.box(469*S,ocean+h,247*S,49,3.8,33,'#527687')
    k.box(469*S,ocean+h-1.9,247*S,50,.44,34,'#dbdcd8')
  }
  for(const [x,z,a] of [[864,270,.95],[890,282,.9],[917,275,.37],[938,257,.07],[946,233,0]])
    tower(x,z,23,8,7,3,a,24,'#eddbd0')
  // HSBC Business School and the Energy & Environment tower share a
  // diagonal axis beside the library. Stagger the wings around a courtyard.
  for(const [x,z,w,d] of [[513,431,10,36],[543,420,10,36],[524,408,25,9],[533,442,22,8]])
    tower(x,z,w,d,7,1,-.38,29.8)
  tower(567,468,29,24,21,1,-.38,89.3)
  // Western street blocks and the Pingshan street frontage.
  for(const [x,z,f] of [
    [54,225,18],[85,230,18],[123,219,18],[54,284,16],[91,283,16],[127,282,16],
    [87,327,18],[126,326,18],[57,516,16],[80,516,16],[57,554,16],[80,554,16],
    [109,438,21],[109,480,21],[109,518,21],[109,557,21],
    [132,444,21],[132,481,21],[132,523,21],[132,555,21]
  ])tower(x,z,16,13,f,3,0,f*3.08,'#f3e5d6')
  tower(57,458,28,12,17,1)
  tower(81,444,10,32,18,1)
  for(const [x,z] of [[478,732],[478,761],[478,784],[531,733],[563,736],[590,748],[609,766],[628,780]])
    tower(x,z,17,16,30,3,x<590?0:-.58,97,'#e7d8c8')
  tower(464,802,29,13,18,1,.05,69)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    if(i===5&&j>=2||i===4&&j===3)continue
    const x=181+i*25,z=604+i*13+j*23
    tower(x,z,16,12,6+(i+j)%3,0,-.13,22+(i*j%3)*3,'#e9dfd4')
  }
  for(const x of [376,414])for(let i=0;i<5;i++)tower(x,729+18*i,28,11,5,0,0,20,'#ebdfce')
  for(const x of [58,86,114])for(let j=0;j<4;j++)
    tower(x,610+j*32,20,17,7,0,.05,24,'#ecddce')
  // Liuxian Avenue west of the Pingshan junction.
  const path=[[30,852],[216,846],[348,837],[516,822],[678,800]].map(([x,z])=>[x*S,z*S])
  k.road(path,38.8,'#bfb9a9',.041)
  k.road(path,32,'#64696a',.054)
  for(const side of [-1,1]) for(const delta of [3,7,11,15]){
    const edge=path.map(([x,z])=>[x,z+side*delta])
    k.road(edge,delta===15?.21:.12,delta===15?'#e6e5d5':'#c9cbbe',.067)
  }
  k.road(path,2.4,'#688551',.071)

  conference(k,wall)
  eastDistrict(k,tower)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map:glazing()}))
  mesh.name='西丽大学城 · 周边街区立面'
  mesh.receiveShadow=true
  k.mesh(mesh)
}

// The long southeast chord forms the recessed lobby. Continuous ribs turn
// around the curved perimeter and leave the centre of the porch accessible.
function conference(k,wall){
  const ring=[[429,431],[428,436],[430,445],[433,454],[438,465],[446,476],
    [477,448],[472,440],[465,433],[456,429],[445,427],[435,428]].map(([x,z])=>[x*S,z*S])
  const base=k.h(451*S,448*S)
  const stone='#dddcd4',metal='#a4b0b4',wood='#956c4d'
  const roof=base+22
  k.poly(ring,roof,'#c7c9c4')
  k.poly(ring,base+6.6,'#ebdfce')
  k.poly(ring,base+.061,'#c6c1b6')
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1]
    const len=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),cs=dx/len,sn=-dz/len
    const at=(u,v)=>[(a[0]+b[0])/2+u*cs+v*sn,(a[1]+b[1])/2-u*sn+v*cs]
    const slab=(u,v,y,w,h,d,c,block=false)=>{
      const [x,z]=at(u,v)
      k.box(x,base+y,z,w,h,d,c,yaw)
      if(block)k.block(x,z,w,d,base+y-h/2,base+y+h/2,yaw)
    }
    wall(a,b,base+6.55,15.4,3,1,'#eee8dd')
    for(const y of [6.65,11.9,17,22])slab(0,0,y,len+.41,.64,1.3,stone)
    const n=Math.ceil(len/2.5)
    for(let j=0;j<n;j++){
      const u=len*(j/n-.5)
      slab(u,.53,14.4,.28,15.5,.92,j%4?stone:metal)
      if(i!==5||Math.abs(u)>5)slab(u,-.08,3.3,.22,6.65,.42,metal)
    }
    if(i===5){
      for(const side of [-1,1]){
        const w=(len-10)/2
        slab(side*(5+w/2),-.15,3.2,w+.15,6.7,.3,'#486575',true)
      }
      const [fx,fz]=at(0,-15)
      k.floor(fx,fz,35,30,base+.061,yaw)
      slab(0,-15,6.54,36,.12,30,stone)
      slab(0,3.3,5.25,28,.46,7,stone)
      slab(0,6.73,5.32,28,.36,.15,metal)
      const [sx,sz]=at(0,.98)
      slab(0,.83,8.48,28,2.4,.22,wood)
      k.sign('深圳大学城国际会议中心',sx,base+8.48,sz,25,1.93,yaw,'#fff9e6')
      for(const side of [-1,1]){
        slab(side*11,5.8,2.6,.58,5.2,.58,stone,true)
        slab(side*8,-7,3.45,3.2,6.5,.84,wood,true)
        slab(side*8,-6.47,3.5,2.77,3.3,.22,'#ddceaa')
        slab(side*7,-17,.55,8,1,1.45,'#997760',true)
        slab(side*7,-17,1.13,8.3,.17,1.67,stone)
      }
      slab(0,-29,3.2,30,6.35,.76,wood,true)
      slab(0,-28.52,3.5,13,3.52,.25,'#355664')
      const [tx,tz]=at(0,-28.32)
      k.sign('UNIVERSITY TOWN OF SHENZHEN',tx,base+3.6,tz,11.3,.82,yaw,'#ecf5f7')
      for(let j=-5;j<=5;j++)slab(j*3,-15,6.38,.2,.11,24,'#f3ead2')
    }else slab(0,-.17,3.17,len+.23,6.88,.34,'#496372',true)
  }
  k.cyl(448*S,roof+1.6,445*S,18,18.5,3.24,'#a8b8ba',32)
  k.cyl(448*S,roof+3.33,445*S,18.4,18.4,.32,stone,32)
  k.cyl(448*S,roof+3.57,445*S,13,13,.3,'#7f9298',32)
}

// Shared sport complex, laboratory cluster and the east campus.
function eastDistrict(k,tower){
  const lab='#edf4f5'
  for(const [x,z,w,d,f] of [[994,420,26,22,14],[1048,423,26,22,15],[992,491,24,24,16],[1046,490,24,24,17]]){
    const y=tower(x,z,w,d,f,1,0,f*5.7,lab)
    for(const side of [-1,1]) for(const u of [-.49,-.29,-.06,.16,.34,.49]){
      k.box((x+u*w)*S,y+2.85*f,(z+side*d*.5)*S,.86,f*5.7+1,1.8,'#e1e6e5')
    }
    for(const j of [4,9,13]){
      k.box(x*S,y+j*5.7,z*S,w*S+2.1,1.05,d*S+2.2,'#c8d6dd')
    }
  }
  tower(1019,455,83,36,4,0,0,21,lab)
  for(const y of [43,64]){
    for(const [x,z,w,d] of [[1020,420,32,5],[1019,490,33,5],[993,456,5,50],[1047,456,5,48]]){
      const h=k.h(x*S,z*S)+y
      k.box(x*S,h,z*S,w*S,4.5,d*S,'#6b8795')
      for(const j of [-2.32,2.32])k.box(x*S,h+j,z*S,w*S+.5,.43,d*S+.5,'#e2eeee')
      k.block(x*S,z*S,w*S,d*S,h-2.5,h+2.5)
    }
  }
  k.sign('哈尔滨工业大学（深圳）重点实验室集群',1019*S,k.h(1019*S,455*S)+14,473*S+.42,43,2.6,0,'#1c4961','#ecf2f4')
  for(const [x,z,w,d,f] of [[1026,572,14,48,6],[1053,621,66,12,24],[1075,569,18,55,24],[1050,570,30,13,8]]){
    const y=tower(x,z,w,d,f,0,0,f*3.7,'#f9eee8')
    k.box(x*S,y+3,z*S,w*S+.8,6,d*S+.8,'#a46553')
  }
  // Standing seam roofs on the two covered halls.
  for(const [x,z,w,d,h] of [[900,431,59,46,19],[958,665,42,60,15]]){
    const X=x*S,Z=z*S,W=w*S,D=d*S,y=tower(x,z,w,d,3,1,0,h)
    for(let i=0;i<24;i++){
      const u=(i+.5)/24
      const lift=2.2+6*Math.sin(Math.PI*u)+4*u
      const t=W/24+.11
      k.box(X+(u-.5)*W,y+h+lift/2,Z,t,lift,D+5,'#d7e0e5')
      k.box(X+(u-.5)*W,y+h+lift,Z,.18,.22,D+5,'#94adba')
    }
  }
  // Two curved grandstands flank the track. Terrain ribbons let the
  // distant stadium follow the transition out of the wooded hillside.
  const X=911*S,Z=549*S
  const loop=[]
  for(const side of [-1,1])for(let i=0;i<=24;i++){
    const a=i/24*Math.PI
    loop.push([X+side*40*Math.cos(a),Z+side*(42+40*Math.sin(a))])
  }
  loop.push(loop[0])
  k.road([[X,Z-42],[X,Z+42]],80,'#649557',.051)
  k.road(loop,8.9,'#b46956',.068)
  k.road(loop,.17,'#e8e5cb',.081)
  const line=[[X-33,Z-52],[X-33,Z+52],[X+33,Z+52],[X+33,Z-52],[X-33,Z-52]]
  k.road(line,.29,'#eef2dc',.079)
  k.road([[X-33,Z],[X+33,Z]],.29,'#eef2dc',.079)
  for(const side of [-1,1])for(let j=-6;j<=6;j++){
    const t=j*.09,a=-side*t
    const x=X+side*(58-j*j*.2),z=Z+10*j,y=k.h(x,z)
    const cap=19+6*Math.cos(t*2.7)
    k.box(x,y+5,z,16,13,10.4,'#aab4bb',a)
    k.block(x,z,16,10.4,y-2,y+11.5,a)
    k.box(x+side*6.3,y+cap/2,z,1.2,cap,1.2,'#aeb4ac',a)
    k.box(x-side*3,y+cap,z,24,1.1,11.1,'#e0e7e9',a)
  }
}
