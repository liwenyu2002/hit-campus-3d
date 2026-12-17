import * as T from 'three'

// Coordinates in metres relative to the centre of each playing area.
// Rasterise the paint together with the rubber and grass to filter thin lines at distance.
function ground(k,x,z,y,w,d,width,height,paint,base){
  k.floor(x,z,w,d,y)
  const canvas=typeof document==='undefined'?null:document.createElement('canvas')
  if(!canvas) return k.box(x,y-.07,z,w,.14,d,base)
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d')
  c.scale(width/w,height/d)
  c.translate(w/2,d/2)
  const fill=(x,z,a,b,r)=>{c.fillStyle=r;c.fillRect(x-a/2,z-b/2,a,b)}
  const line=(x,z,a,b)=>{c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()}
  const arc=(x,z,r,a=0,b=2*Math.PI)=>{c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
  fill(0,0,w,d,base)
  c.lineWidth=.11
  c.strokeStyle='#f7f3e7'
  paint(c,fill,line,arc)
  // Seeded grain gives the track and turf some variation without external assets.
  const tile=document.createElement('canvas')
  tile.width=tile.height=128
  const g=tile.getContext('2d'), noise=g.createImageData(128,128)
  let seed=423
  for(let i=0;i<noise.data.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=seed>>>24
    noise.data[i+3]=24
  }
  g.putImageData(noise,0,0)
  c.setTransform(1,0,0,1,0,0)
  c.fillStyle=c.createPattern(tile,'repeat')
  c.fillRect(0,0,width,height)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tex,roughness:.93}))
  m.receiveShadow=true
  m.position.set(x,y,z)
  k.mesh(m)
}

function track(c,fill,line,arc){
  const pi=Math.PI
  function loop(r,color){
    c.beginPath()
    c.arc(0,-40,r,pi,2*pi)
    c.arc(0,40,r,0,pi)
    c.closePath()
    if(color){c.fillStyle=color;c.fill()}else c.stroke()
  }
  loop(49.5,'#827d76')
  loop(49.2,'#95403e')
  fill(-42.88,-5,10.36,122,'#a54743')
  for(let i=8;i>=0;i--)loop(38+1.22*i,i%2?'#ad4b43':'#a84a40')
  loop(37.88,'#6e6660')
  loop(37.49,'#a64a42')
  for(let i=0;i<=8;i++){
    const r=38+1.22*i
    loop(r)
    line(-r,-64,-r,55)
    if(i===8)break
    for(let z=-60;z<52;z+=10)line(-r,z,-r-.28,z)
    for(const s of [-1,1]){
      c.save()
      c.rotate(s===1?0:pi)
      c.translate(-r-.61,37.9)
      c.rotate(pi)
      c.fillStyle='#fffae7'
      c.font='bold 14px CampusSans,CampusSong,sans-serif'
      c.textAlign='center'
      c.scale(.088,.115)
      c.fillText(String(i+1),0,5)
      c.restore()
    }
    const a=2*pi*1.22*i/(r+.61)
    line(-r*Math.cos(a),40+r*Math.sin(a),-(r+1.22)*Math.cos(a),40+(r+1.22)*Math.sin(a))
    fill(-r-.6,-25,.32,.2,'#f5cb4e')
  }
  line(-47.76,40,-38,40)
  line(38,-40,47.76,-40)
  line(-47.76,-60,-38,-60)
  fill(0,0,71,107,'#567e43')
  for(let i=0;i<14;i++)fill(0,(i-6.5)*7.5,70,7.5,i%2?'#528349':'#608d50')
  c.lineWidth=.155
  c.strokeRect(-34,-52.5,68,105)
  line(-34,0,34,0)
  arc(0,0,9.15)
  arc(0,0,.12)
  for(const s of [-1,1]){
    c.save()
    c.scale(s,s)
    c.strokeRect(-20.16,-52.5,40.32,16.5)
    c.strokeRect(-9.16,-52.5,18.32,5.5)
    arc(0,-41.5,.12)
    arc(0,-41.5,9.15,.645,pi-.645)
    arc(-34,-52.5,1,0,pi/2)
    arc(34,-52.5,1,pi/2,pi)
    fill(0,-64,28,2.4,'#8e3b38')
    fill(10,-64,7,2.4,'#ddc29d')
    fill(4,-64,.3,2.4,'#fff2e1')
    c.restore()
  }
}

function courts(c,fill,line,arc){
  const pi=Math.PI
  for(const x of [-17,1]){
    fill(x,0,17.6,33,'#478887')
    fill(x,0,15,28,'#497aa0')
    c.strokeRect(x-7.5,-14,15,28)
    line(x-7.5,0,x+7.5,0)
    arc(x,0,1.8)
    for(const s of [1,-1]){
      c.save()
      c.scale(1,s)
      fill(x,11.1,4.9,5.8,'#bf7559')
      c.strokeRect(x-2.45,8.2,4.9,5.8)
      arc(x,8.2,1.8)
      arc(x,12.425,6.75,pi+.211,2*pi-.211)
      for(const a of [-1,1])line(x+a*6.6,11.01,x+a*6.6,14)
      c.restore()
    }
  }
  fill(-33,0,13,28,'#459790')
  fill(-33,0,9,18,'#cf825b')
  c.strokeRect(-37.5,-9,9,18)
  for(const z of [-3,0,3])line(-37.5,z,-28.5,z)
  fill(22,0,19,37,'#467e92')
  c.strokeRect(13,-18,18,36)
  line(13,0,31,0)
  arc(22,0,2.5)
  for(const s of [-1,1])c.strokeRect(20,14*s-1.6,4,3.2)
}

export function field(k,x,z,u,v,title,blue){
  const X=x*1.84,Z=z*1.84,Y=k.h(X,Z)+.105
  const A=u*1.84,B=v*1.84,H=k.h(A,B)+.11
  const white='#e8e7dd',steel='#5a6e72'
  ground(k,X,Z,Y,101,181,1024,2048,track,'#c7c1af')
  k.floor(X,Z,101,181,Y)
  k.floor(A-4,B,72,44,H)
  ground(k,A-4,B,H,72,44,768,512,courts,'#407969')
  const solid=(x,y,z,w,h,d,color)=>{
    k.box(x,y+h/2,z,w,h,d,color)
    k.block(x,z,w,d,y,y+h)
  }
  // West terrace with continuous walkable concrete treads and clear access aisles.
  for(let i=0;i<22;i++){
    const x=X-51.2-i*.43, t=Y+.168*(i+1)
    k.box(x,(t-.15)/2,Z,.43,t+.15,124,i%2?'#c1bdb1':'#cfcabe')
    k.floor(x,Z,.43,124,t)
    if(i%2)for(let j=-3;j<=3;j++){
      const z=Z+j*17.4
      k.box(x,t+.04,z,.405,.08,15.4,(i+j)%3?'#5c8ca2':'#7ba1ab')
    }
  }
  const top=Y+3.696
  k.box(X-61.5,top/2,Z,2.13,top,124,'#bdb7aa')
  k.floor(X-61.5,Z,2.13,124,top)
  solid(X-62.5,0,Z,.21,top+1,124,'#dbd6ca')
  for(const s of [-1,1])solid(X-58.25,0,Z+s*61.94,8.3,top,.16,'#c7c2b6')
  solid(X-66.5,0,Z,7.8,4.5,48,'#dcd5c7')
  k.windows(X-70.46,2.45,Z,45,2.6,16,1,-Math.PI/2,'#445f67',.73,.58)
  k.box(X-66.5,4.61,Z,8.5,.22,49,white)
  for(let i=-3;i<=3;i++){
    const z=Z+7.5*i
    solid(X-61.95,top,z,.24,5.25,.24,steel)
    k.beam([X-61.95,top+2.55,z],[X-55,top+5.23,z],.086,steel)
    k.box(X-57.5,top+5.18,z,11,.24,.21,steel)
  }
  k.box(X-57.5,top+5.42,Z,11.3,.25,46,white)
  k.box(X-51.85,top+5.14,Z,.13,.69,46,blue)
  k.sign(title,X-51.76,top+5.14,Z,10,.63,Math.PI/2,white)
  // Portable goals, side bracing, net ropes and corner flags.
  for(const s of [-1,1]){
    const z=Z+52.5*s
    for(const a of [-1,1]){
      const x=X+3.66*a
      solid(x,Y,z,.12,2.44,.12,white)
      k.beam([x,Y+2.44,z],[x,Y,z+s*1.9],.038,white)
      k.block(x,z+.94*s,.12,1.94,Y,Y+2.4)
      k.cyl(X+34*a,Y+.8,z,.026,.026,1.6,white,6)
      k.box(X+34*a+.21,Y+1.44,z,.42,.29,.03,'#e1ac32')
    }
    k.box(X,Y+2.44,z,7.44,.12,.12,white)
    k.block(X,z+s*1.9,7.32,.08,Y,Y+2)
    for(let i=0;i<=20;i++){
      const x=X+(i-10)*.366
      k.beam([x,Y+2.44,z],[x,Y,z+1.9*s],.012,white,4)
    }
    for(let i=0;i<9;i++)k.box(X,Y+i*.27,z+s*(1.9-i*.21),7.32,.025,.025,white)
  }
  for(const x of [-17,1])for(const s of [-1,1]){
    const z=B+12.8*s
    solid(A+x,H,B+15*s,.33,3.2,.36,blue)
    k.beam([A+x,H+2.65,B+15*s],[A+x,H+3.35,z],.102,steel)
    k.box(A+x,H+3.47,z,1.8,1.05,.08,white)
    k.box(A+x,H+3.34,z-.05*s,.69,.52,.025,'#b65235')
    k.box(A+x,H+3.34,z-.07*s,.56,.39,.025,white)
    for(let i=0;i<12;i++){
      const p=j=>[A+x+.23*Math.cos(j*Math.PI/6),H+3.05,z-.31*s+.23*Math.sin(j*Math.PI/6)]
      k.beam(p(i),p(i+1),.023,'#b84b2a',6)
    }
  }
  for(const s of [-1,1]){
    solid(A-33+s*5.25,H,B,.13,2.57,.13,blue)
    for(const a of [-1,1])solid(A+22+.8*a,H,B+15*s,.08,1.16,.08,'#b54035')
    k.box(A+22,H+1.16,B+15*s,1.67,.08,.08,'#b54035')
    k.block(A+22,B+15*s,1.6,.1,H,H+1.16)
  }
  for(let i=0;i<9;i++)k.box(A-33,H+2.43-i*.12,B,10.5,i?.025:.075,.03,i?steel:white)
  for(let i=-34;i<=34;i++)k.box(A-33+i*.15,H+1.93,B,.015,1,.015,steel)
  k.block(A-33,B,10.5,.08,H,H+2.43)
  // Ball stops behind the baselines. Leave both long sides open to the paths.
  for(const s of [-1,1]){
    const z=B+21.4*s
    for(let i=-8;i<=8;i++)k.box(A-4+i*4.4,H+1.7,z,.095,3.4,.095,'#345e57')
    for(let i=0;i<=12;i++)k.box(A-4,H+.12+i*.27,z,70.4,i%6?.016:.068,.04,'#38695f')
    k.block(A-4,z,70.4,.1,H,H+3.4)
    for(const x of [-25,-8,8,24]){
      solid(A+x,H,B+19.2*s,3.4,.44,.55,'#ac8160')
      k.box(A+x,H+.65,B+19.43*s,3.4,.45,.08,'#9b7153')
    }
  }
  function light(x,y,z,h,s){
    k.cyl(x,y+h/2,z,.085,.19,h,steel,10)
    solid(x,y,z,.61,.72,.61,'#b7b9b1')
    k.block(x,z,.3,.3,y,y+h)
    k.box(x,y+h,z,.23,.96,2.56,steel)
    for(let r=0;r<2;r++)for(let j=-1;j<2;j++)k.box(x+s*.146,y+h+r*.44-.22,z+j*.82,.09,.38,.72,'#f4f2dc')
  }
  for(const s of [-1,1]){
    for(const z of [-62,62])light(X+s*48.5,Y,Z+z,17,-s)
    for(const z of [-19,19])light(A-4+s*35,H,B+z,9,-s)
  }
  return [X,Z,Y,top]
}
export function build(k){
  const [X,Z,Y,top]=field(k,200.5,522,263.5,487,'哈尔滨工业大学（深圳）','#326286')
  k.stop('西田径场 · 看台',[X-59,top+1.5,Z+26.1],[X+8,Y,Z-12],'从西看台望向草坪和砖红跑道。场地轮廓参考校园地图及公开地图，看台层数和分道按尺度估算。')
}
