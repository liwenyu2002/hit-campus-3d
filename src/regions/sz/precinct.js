// The map gives centres and clockwise angles in plan. Work in metres inside
// each local frame so door widths, mullions and steps share the HIT scale.
export const S=1.84,rad=Math.PI/180
export const chalk='#eceae1',zinc='#acb5b6',iron='#425361',glass='#396078',purple='#623872',red='#922e37'
export function frame(k,x,z,deg=0,grade){
  const X=x*S,Z=z*S,Y=grade??k.h(X,Z),a=-deg*rad,c=Math.cos(a),s=Math.sin(a)
  const at=(u,y,v)=>[X+u*c+v*s,Y+y,Z-u*s+v*c]
  const flat=(u,v)=>[X+u*c+v*s,Z-u*s+v*c]
  const box=(u,y,v,w,h,d,col,finish,turn=0)=>k.box(...at(u,y,v),w,h,d,col,a+turn,finish)
  function block(u,v,w,d,lo,hi){k.block(...flat(u,v),w,d,Y+lo,Y+hi,a)}
  function part(u,y,v,w,h,d,col,finish){
    box(u,y,v,w,h,d,col,finish)
    block(u,v,w,d,y-h/2,y+h/2)
  }
  function pave(u,v,w,d,col='#d1c6b5',h=.103){
    box(u,h-.127,v,w,.254,d,col,6)
    k.floor(...flat(u,v),w,d,Y+h,a)
  }
  return {at,flat,box,block,part,pave,
    pane:(u,y,v,w,h,n,m,turn=0,f=.84,g=.72,col=glass)=>k.windows(...at(u,y,v),w,h,n,m,a+turn,col,f,g),
    sign:(t,u,y,v,w,h,col,bg,turn=0)=>k.sign(t,...at(u,y,v),w,h,a+turn,col,bg),
    post:(u,v,h,r=.26,col=chalk,lo=0)=>{
      k.cyl(...at(u,lo+h/2,v),r,r,h,col,12)
      block(u,v,r*1.78,r*1.78,lo,lo+h)
    },
    beam:(p,q,r,col,n=7)=>k.beam(at(...p),at(...q),r,col,n),
    tree:(u,v,h,kind)=>k.tree(...flat(u,v),h,kind),
    stop:(name,p,t,note)=>k.stop(name,at(...p),at(...t),note)}
}

// The long strips have individual recessed lights, alternating shutters,
// an accessible colonnade below the upper floors and a parapet above them.
export function wing(f,u,v,w,d,n,style,label='',base=0,pitch=3.92){
  const {box,part,pane,sign}=f
  const hall=style==='court',dorm=style==='home',blue=style==='blue'
  const color=blue?'#677c88':dorm?'#e1c4ab':hall?'#e8dbc8':'#e4e6df'
  const border=blue?'#9eacb1':hall?'#c2af97':chalk
  const height=n*pitch,roof=base+height,top=base+pitch,rows=n-1
  const inset=Math.min(2,d*.19)
  part(u,base+pitch/2,v,w-.74,pitch,d-inset*2,blue?iron:'#9b9a91',4)
  part(u,top+rows*pitch/2,v,w,rows*pitch,d,color,blue?9:3)
  for(const s of [-1,1]){
    const face=v+s*d/2,yaw=s>0?0:Math.PI,bays=Math.max(2,Math.round((w-.65)/(blue?3.05:dorm?3.55:4.08)))
    pane(u,top+rows*pitch/2,face+s*.088,w-.64,rows*pitch-.24,bays,rows,yaw,blue?.986:hall?.69:.79,blue?.93:dorm?.58:.65,blue?'#2b5976':hall?'#3b535d':glass)
    pane(u,base+pitch*.49,face-s*(inset-.085),w-1.6,pitch*.9,bays,1,yaw,.94,.88,'#334d58')
    for(let i=0;i<=bays;i+=2){
      const x=u+(i/bays-.5)*(w-1.14)
      part(x,base+pitch/2,face-s*.37,.52,pitch,.62,border,4)
    }
    for(let j=1;j<n;j++){
      const y=base+j*pitch
      box(u,y,face+s*.24,w+.18,.245,dorm?.99:.63,border,blue?9:3)
      if(dorm){
        box(u,y+.93,face+s*.72,w-.18,.088,.083,iron,9)
        box(u,y+.53,face+s*.66,w-.17,.67,.092,'#9bafa9',10)
      }
    }
    if(!dorm)for(let i=1;i<bays;i+=blue?3:2){
      box(u+(i/bays-.5)*(w-.64),top+rows*pitch*.5,face+s*.27,.21,rows*pitch,.64,blue?zinc:border,blue?9:3)
    }
    pane(u+s*(w/2+.083),top+rows*pitch*.5,v,d*.76,rows*pitch-.36,Math.max(1,Math.round(d/4)),rows,s*Math.PI/2,blue?.93:.6,blue?.91:.58)
    box(u,roof+.35,face,w+.11,.73,.19,border,4)
    box(u+s*(w-.2)/2,roof+.352,v,.21,.71,d-.24,border,4)
  }
  box(u,roof-.09,v,w+.92,.33,d+1.02,'#c7c9c4',4)
  const cap=Math.min(7.5,w*.31)
  box(u+.18*w,roof+1.26,v,cap,2.4,.39*d,'#aaaead',3)
  box(u+.18*w,roof+2.55,v,cap+.48,.24,.39*d+.6,border)
  for(let i=-1;i<=1;i++){
    box(u-w*.24,roof+.5,v+i*1.7,2.8,.85,1.3,'#828b8d',9)
    box(u-w*.24,roof+.975,v+i*1.7,2.95,.11,1.44,zinc,9)
  }
  if(label){
    const len=Math.min(w*.8,Math.max(2.8,label.length*1.17))
    box(u,top+.035,v+d/2+1.36,len+3.1,.42,3.8,zinc,9)
    box(u,top+.34,v+d/2+3.3,len+2.7,1.01,.22,hall?red:blue?iron:purple)
    sign(label,u,top+.36,v+d/2+3.44,len,.74,'#fff5dd')
  }
}

// A glass walk connects wings without closing off the ground floor.
export function link(k,x,z,X,Z,base=4.8,tint=iron){
  const w=Math.hypot(X-x,Z-z)*S
  const f=frame(k,(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)/rad)
  f.part(0,base+1.56,0,w,3.12,3.7,tint,10)
  for(const y of [base,base+3.15])f.box(0,y,0,w,.29,4.35,chalk)
  for(const s of [-1,1])f.pane(0,base+1.63,s*1.92,w,2.82,Math.ceil(w/2.1),1,s>0?0:Math.PI,.97,.94)
  for(let i=1;i<w/18;i++)f.post(-w/2+w*i/Math.ceil(w/18),0,base,.31)
}

export function monument(f,title,latin,col){
  f.pave(0,5.38,29,12.1,'#cfc4b0',.089)
  for(const s of [-1,1]){
    f.part(11.9*s,.385,4.87,2.77,.57,6.69,'#8e9288',4)
    for(let i=0;i<6;i++)f.box(11.9*s,.744,2.3+i*.98,2.4,.31,.89,i%3?'#5c7935':'#627f44',5)
  }
  f.pave(0,0,20,5.6,'#c4bcb0')
  f.part(0,.35,0,17,.47,1.8,'#52595c',4)
  f.part(0,1.63,0,16.3,2.12,1.12,'#e1d8c8',4)
  f.box(-7.17,1.64,.602,.29,1.65,.097,col)
  f.sign(title,.14,1.96,.598,Math.min(13.45,title.length*1.26),.938,col)
  f.sign(latin,.14,1.05,.598,13.43,.321,iron)
  for(const s of [-1,1]){
    f.tree(s*11,-2.5,9.3,'palm')
    for(let j=0;j<7;j++){
      f.box(s*(8.1+.25*j),.51,.64,.18,.89,1.78,iron)
    }
  }
}

export function avenue(k,path,width=7.6,walk=false){
  const pts=path.map(([x,z])=>[x*S,z*S])
  k.road(pts,width+(walk?.52:4.7),walk?'#a29889':'#bcb8ac',.037)
  k.road(pts,width,walk?'#d1c5ae':'#656b6d',walk?.043:.052)
  if(width>10&&!walk)k.road(pts,.16,'#e4c384',.068)
}
