// 明德楼 | https://map.hit.edu.cn/ 标注 10000825 和 10000847
// https://news.hit.edu.cn/2022/1014/c1510a232335/page.htm
// 既有门廊位置不动。E 区与中段首层的通道宽度、墙线和柱距均为估计。
const X=387.41, Z=52.126, E=51.16, east=287.285

// Existing masonry, string courses and dark backing plates are a single
// indexed mesh. Reuse discarded glazing vertices for the cut edges, keeping
// the facade's original normals, baked shading and texture coordinates.
function openings(T,g) {
  const pos=g.attributes.position.array,id=g.index.array
  const waste=[],parts=[],cuts=[]
  let portals=0
  for(let k=0;k<id.length;k+=6){
    const l=3*id[k],r=3*id[k+2]
    if(pos[l+1]>8.64 || pos[l]>441)continue
    const x=Math.min(pos[l],pos[r]),u=Math.max(pos[l],pos[r])
    const z=Math.min(pos[l+2],pos[r+2]),v=Math.max(pos[l+2],pos[r+2])
    const y=Math.min(pos[l+1],pos[r+1]),h=Math.max(pos[l+1],pos[r+1])
    if(y>3.37 || h<.17)continue
    // All four sides of a decorative course had one solid top plate running
    // wall to wall. Keep its narrow exterior rim clear of the rooms.
    if(h===y && u-x>19 && v-z>26 && x<335){
      for(const [x0,x1,z0,z1] of [[x,x+.033,z,v],[u-.033,u,z,v],[x+.033,u-.033,z,z+.033],[x+.033,u-.033,v-.033,v]]){
        if(x0<335 && x1>440 && (z1<39||z0>65)){
          parts.push([k,x0,X-10.43,z0,z1],[k,X+10.43,x1,z0,z1])
        }else if(z1-z0>20){
          const a=x0<288 ? E-4.37 : 46.66, b=x0<288 ? E+4.37 : 69.15
          if(x0>440)parts.push([k,x0,x1,z0,z1])
          else {
            if(z0<a)parts.push([k,x0,x1,z0,a])
            if(z1>b)parts.push([k,x0,x1,b,z1])
          }
        }else parts.push([k,x0,x1,z0,z1])
      }
    }else if(z===v && u-x>106){
      if(y===0)portals++
      parts.push([k,x,X-10.43,z,v],[k,X+10.43,u,z,v])
      if(h>3.37)parts.push([k,X-10.43,X+10.43,z,v,3.37])
    }else if(x===u && v-z>26 && x<335){
      const ext=x<288,a=ext ? E-4.37 : 46.66,b=ext ? E+4.37 : 69.15
      if(y===0 && ext)portals++
      if(z<a)parts.push([k,x,u,z,a])
      if(v>b)parts.push([k,x,u,b,v])
      if(h>3.37)parts.push([k,x,u,a,Math.min(v,b),3.37])
    }else if(x>376.9 && u<397.9 && h<3.36 && (v<38.55||z>65.70)){
      // Both blank curtain walls below the two canopies.
    }else if(x>286.9 && u<287.25 && z>E-4.37 && v<E+4.37){
      // Two bays at the E entrance. Preserve the upper fanlights.
      if(h>4 && y!==h)parts.push([k,x,u,z,v,3.37])
    }else if(x>315.07 && u<315.4 && z>46.66 && v<69.15){
      // Glazing embedded in the wall between the low wing and E block.
    }else continue
    cuts.push(k)
    if(u-x<28 && v-z<26 && h<3.36)waste.push(id[k],id[k+1],id[k+2],id[k+5])
  }
  if(portals!==3 || waste.length<parts.length*4 || cuts.length<parts.length)return false
  let next=0
  for(const [k,x,u,z,v,y] of parts){
    const a=3*id[k],b=3*id[k+2],lo=[Math.min(pos[a],pos[b]),Math.min(pos[a+1],pos[b+1]),Math.min(pos[a+2],pos[b+2])]
    const hi=[Math.max(pos[a],pos[b]),Math.max(pos[a+1],pos[b+1]),Math.max(pos[a+2],pos[b+2])]
    const target=[x,y??lo[1],z],end=[u,hi[1],v]
    for(const j of [k,k+1,k+2,k+5]){
      const from=id[j],to=waste[next++]
      for(const attr of Object.values(g.attributes)){
        const n=attr.itemSize
        attr.array.copyWithin(n*to,n*from,n*from+n)
        attr.needsUpdate=true
      }
      for(let d=0;d<3;d++)pos[to*3+d]=pos[from*3+d]===lo[d]?target[d]:end[d]
      const uv=g.attributes.uv.array
      uv[2*to]=.62*pos[3*to+(x===u?2:0)]
      uv[2*to+1]=.62*(lo[1]===hi[1]?pos[3*to+2]:-pos[3*to+1])
    }
  }
  let keep=0,from=0
  for(const k of cuts){
    id.copyWithin(keep,from,k)
    keep+=k-from
    from=k+6
  }
  id.copyWithin(keep,from)
  keep+=id.length-from
  for(let j=0;j<next;j+=4){
    id.set([waste[j],waste[j+1],waste[j+2],waste[j],waste[j+2],waste[j+3]],keep)
    keep+=6
  }
  g.setIndex(new T.BufferAttribute(id.subarray(0,keep),1))
  return true
}

// One small text atlas. All screens and metal lettering are drawn locally.
function signs(T){
  if(typeof document==='undefined')return {}
  const image=document.createElement('canvas')
  image.width=image.height=1024
  const c=image.getContext('2d'),rect={}
  c.fillStyle='#fff'
  c.fillRect(0,0,1024,1024)
  c.textAlign='center'
  c.textBaseline='middle'
  function line(name,x,y,w,h,txt,bg,ink,size){
    c.fillStyle=bg
    c.fillRect(x,y,w,h)
    c.fillStyle=ink
    c.font='bold '+size+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText(txt,x+w/2,y+h*.515,w*.92)
    rect[name]=[(x+3)/1024,1-(y+h-3)/1024,(w-6)/1024,(h-6)/1024]
  }
  const blue='#19589a',cream='#f5f8f5'
  line('main',0,0,512,100,'明 德 楼','#514439','#ffdc98',75)
  line('east',512,0,512,100,'明 德 楼   4 号 门','#514439','#ffdc98',61)
  line('hall',0,100,512,96,'师 生 服 务 中 心',blue,cream,57)
  line('guide',512,100,512,96,'←   师生服务中心',blue,cream,53)
  line('reverse',0,196,512,96,'师生服务中心   →',blue,cream,53)
  line('kiosk',512,196,512,96,'自 助 服 务',blue,cream,55)
  for(let j=0;j<17;j++)line(1+j,192*(j%5),292+72*Math.floor(j/5),192,72,String(j+1).padStart(2,'0'),'#201c1b','#ff4a30',55)
  line('ticket',0,580,768,352,'',blue,cream,46)
  c.fillStyle=cream
  c.fillText('师生服务中心',384,635)
  c.font='30px CampusSans,CampusSong,sans-serif'
  for(let j=0;j<4;j++){
    c.fillStyle=j%2?'#226cb6':'#387cc1'
    c.fillRect(18,684+j*55,732,53)
    c.fillStyle=cream
    c.fillText(['服务窗口','01  —  04','05  —  10','11  —  17'][j],203,710+j*55)
    c.fillText(j===0?'等候信息':'—   —   —',546,710+j*55)
  }
  const texture=new T.CanvasTexture(image)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return {texture,rect}
}

export function ming51(T,root,i,nav,winter){
  if(i!==0)return
  const b=root.children.find(q=>q.userData.label==='明德楼')
  if(!b?.geometry?.index || b.userData.ming51 || !openings(T,b.geometry))return
  b.userData.ming51=true
  const {texture,rect}=signs(T)
  const cube=new T.BoxGeometry(),disc=new T.CylinderGeometry(.5,.5,1,12)
  const pos=[],cols=[],uv=[],indices=[],rgb=new T.Color()
  const blockers=[]
  const stone=0xe2dacf,wall=0xeeeae0,trim=0xb7a991,metal=0x454c51,steel=0x939da4,
    bronze=0x6c5948,glass=0x435d6e,white=0xf5f4ec,light=0xfff7e2,wood=0xd2ad7d,blue=0x637e91
  function block(x,z,w,d){
    blockers.push([x-w/2-.31,x+w/2+.31,z-d/2-.31,z+d/2+.31])
  }
  function box(x,y,z,w,h,d,color,a=0,label,geo=cube){
    const attr=geo.attributes,f=pos.length/3,c=Math.cos(a),s=Math.sin(a)
    rgb.setHex(color)
    for(let k=0;k<attr.position.count;k++){
      const dx=attr.position.getX(k)*w,dz=attr.position.getZ(k)*d
      const height=y+attr.position.getY(k)*h
      pos.push(x+dx*c+dz*s,height,z-dx*s+dz*c)
      const n=attr.normal,t=label && n.getZ(k)>.99 && rect?.[label]
      const lum=t ? 1.18 : color===light ? 1.84 : (.765+.20*n.getY(k)+.087*n.getX(k)+.059*n.getZ(k))*(height<.3?.77:1)
      cols.push(rgb.r*lum,rgb.g*lum,rgb.b*lum)
      if(t)uv.push(t[0]+t[2]*attr.uv.getX(k),t[1]+t[3]*attr.uv.getY(k))
      else uv.push(.936,.12)
    }
    for(const j of geo.index.array)indices.push(f+j)
  }
  function cylinder(x,y,z,w,h,d,color){box(x,y,z,w,h,d,color,0,null,disc)}
  // Use local +Z as the outside of an entrance.
  function frame(x,z,a){
    const c=Math.cos(a),s=Math.sin(a)
    return (u,y,v,w,h,d,t,l)=>box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,t,a,l)
  }
  function doorway(x,z,a,n){
    const p=frame(x,z,a),wing=n===2
    const r=wing?4.37:10.43,span=(r-1.7)/n
    p(0,2.875,.02,2*r+.12,1.03,.32,metal)
    p(0,2.87,.19,2*r-.04,.84,.068,glass)
    p(0,2.88,-.15,2*r-.04,.78,.06,glass)
    p(0,2.92,.245,wing?3.91:3.19,.645,.068,0xffffff,wing?'east':'main')
    p(0,2.924,-.241,3.2,.652,.139,metal)
    box(x-Math.sin(a)*.318,2.924,z-Math.cos(a)*.318,3.1,.57,.028,0xffffff,a+Math.PI,wing?'hall':'main')
    for(const j of [-1,1]){
      for(let k=0;k<n;k++){
        const u=j*(1.7+span*(k+.5))
        p(u,1.265,.014,span,2.207,.13,glass)
        p(u,.294,.019,span-.011,.22,.161,steel)
        p(u,1.08,.011,span-.017,.081,.153,steel)
        p(u,1.76,.011,span-.027,.039,.155,steel)
        p(j*(1.7+span*(k+1)),1.777,.014,.119,3.218,.354,metal)
        for(const side of [-1,1])p(u-j*(span*.5-.159),1.188,.16*side,.033,.535,.061,steel)
      }
      p(j*1.69,1.77,0,.144,3.23,.371,metal)
      p(j*1.656,1.274,.865,.106,2.19,1.548,metal)
      p(j*1.656,1.37,.864,.125,1.86,1.409,glass)
      p(j*1.656,1.056,.864,.134,.091,1.423,steel)
      p(j*1.50,1.16,1.491,.046,.814,.055,steel)
      for(const y of [.82,1.5])p(j*1.55,y,1.491,.143,.037,.045,steel)
      p(j*1.656,.324,.861,.139,.205,1.426,steel)
    }
    if(!wing)p(0,4.142,2.19,26.81,.068,4.446,bronze)
    for(const u of [-2.72,0,2.72])p(u,wing?4.15:4.091,2.48,1.26,.07,.188,light)
    if(wing){
      p(0,4.286,1.566,9.37,.274,3.298,bronze)
      p(0,4.467,1.59,9.61,.134,3.50,steel)
      p(0,.0825,1.206,9.46,.165,2.416,trim)
    }
  }
  doorway(X,65.6585,0,6)
  doorway(X,38.5935,Math.PI,6)
  doorway(east,E,-Math.PI/2,2)

  // Coordinate-matched floor pieces never coincide with the three stone sills.
  function slab(l,r,t,b,c){
    box((l+r)/2,.108,(t+b)/2,r-l,.114,b-t,c)
    box((l+r)/2,3.779,(t+b)/2,r-l,.15,b-t,white)
  }
  slab(376.98,397.84,38.8035,65.4485,stone)
  slab(331,376.98,49.7,54.55,stone)
  slab(287.287,298,46.79,55.53,stone)
  slab(298,331,46.82,68.93,0xe1c59b)
  // Recessed soffits, skirtings and inset panels, with pilasters framing lifts.
  function partition(x,z,length,a){
    const p=frame(x,z,a)
    p(0,1.963,0,length,3.61,.165,wall)
    p(0,.261,.099,length,.194,.064,trim)
    p(0,3.524,.189,length,.348,.29,stone)
    p(0,3.332,.127,length,.039,.152,bronze)
  }
  const half=Math.PI/2
  partition(397.77,Z,27.1,-half)
  partition(377.045,44.15,11.108,half)
  partition(377.045,60.10,11.11,half)
  partition(353.99,49.76,46,0)
  partition(353.99,54.49,46,Math.PI)
  partition(330.94,48.268,2.91,-half)
  partition(330.94,61.742,14.42,-half)
  partition(292.655,55.45,10.69,Math.PI)
  partition(298.07,62.22,13.54,half)
  partition(309.15,46.883,43.72,0)
  partition(314.52,68.855,33.09,Math.PI)
  for(const [x,z,w] of [[X,38.68,20.86],[X,65.58,20.86]])box(x,3.55,z,w,.406,.335,stone)
  box(287.37,3.55,E,.322,.416,8.76,stone)

  function lift(x,z,a){
    const p=frame(x,z,a)
    p(0,1.473,.167,2.37,2.618,.205,metal)
    for(const s of [-1,1]){
      p(s*.467,1.365,.295,.91,2.401,.092,steel)
      p(s*1.091,1.448,.291,.193,2.572,.179,trim)
    }
    p(0,2.67,.316,.62,.16,.052,0x23262c)
    p(0,2.672,.346,.031,.11,.02,0xff9c54)
    p(1.39,1.32,.154,.183,.396,.05,steel)
    for(const h of [1.255,1.395])p(1.39,h,.183,.055,.043,.026,metal)
  }
  for(const z of [45.7,50,54.3,58.6])lift(397.77,z,-half)
  for(const x of [291.9,295.6])lift(x,55.45,Math.PI)
  for(const side of [-1,1]){
    for(const z of [44.9,59.35]){
      const x=X+6.87*side
      box(x,1.946,z,.711,3.59,.734,stone)
      box(x,.313,z,.758,.292,.782,trim)
      box(x,3.459,z,.95,.478,.979,wall)
      block(x,z,.775,.82)
    }
    const z=Z+side*6.795
    box(X-10.22,1.73,z,.175,1.614,3.851,bronze)
    box(X-10.113,1.73,z,.087,1.48,3.712,stone)
    for(let j=-2;j<=2;j++)box(X-10.038,1.74,z+j*.683,.101,1.309,.624,j%2?0x697f88:0xbba56c)
    for(let j=0;j<6;j++){
      const x=335.6+7.117*j,p=frame(x,side<0?49.76:54.49,side<0?0:Math.PI)
      p(0,1.37,.139,1.564,2.402,.177,bronze)
      p(0,1.335,.245,1.369,2.342,.075,0x906a4d)
      p(-.309,1.767,.293,.294,1.016,.059,glass)
      p(.452,1.263,.341,.173,.045,.124,steel)
      p(1.017,1.86,.111,.333,.171,.08,blue)
    }
  }
  // Direct route from the central lobby to the E wing.
  box(377.108,3.181,Z,.186,.56,4.778,metal)
  box(377.218,3.181,Z,.035,.51,3.41,0xffffff,half,'hall')
  for(const s of [-1,1]){
    box(X,3.12,Z+s*2.255,3.291,.542,.128,0xffffff,s>0?0:Math.PI,s>0?'guide':'reverse')
    for(const q of [-1,1])box(X+q*1.463,3.55,Z+s*2.255,.026,.31,.026,metal)
  }
  // Long banks of white desks, dark red LED panels, high windows and
  // back-to-back computer terminals from the university's 2022 photo set.
  box(314.59,1.97,68.675,31.77,3.211,.204,metal)
  box(314.59,.592,65.627,30.93,.852,.773,white)
  box(314.59,.985,65.585,31.08,.103,.984,wall)
  box(314.59,3.204,65.471,31.167,1.045,.738,white)
  for(let j=0;j<17;j++){
    const x=300.126+j*1.808
    box(x,2,68.553,1.693,2.82,.102,j%3?0xbed7e1:0xcadce1)
    box(x,2.879,65.072,1.615,.446,.152,0xffffff,Math.PI,1+j)
    box(x,1.38,65.642,.064,.686,.069,metal)
    box(x,1.491,65.568,.535,.336,.076,metal)
    box(x-.638,1.204,65.447,.035,.377,.611,blue)
    box(x-.095,.409,64.61,.218,.494,.206,steel)
    box(x-.095,.642,64.61,.511,.095,.493,blue)
    box(x-.095,.91,64.39,.523,.477,.078,blue)
  }
  for(const x of [302.2,311.96,321.72,328.7]){
    for(const z of [48.6,62.69]){
      box(x,1.949,z,.56,3.599,.616,stone)
      box(x,.266,z,.618,.211,.682,trim)
      block(x,z,.646,.722)
    }
  }
  for(let j=0;j<9;j++){
    const x=300.68+3.381*j
    box(x,1.835,47.112,3.353,3.336,.132,metal)
    box(x,1.9,47.216,3.191,2.943,.092,glass)
    box(x,1.19,47.285,3.273,.071,.077,steel)
  }
  // Hall directory, queue display and freestanding self-service machines.
  box(299.909,2.696,58.746,.379,1.91,4.093,metal)
  box(299.67,2.696,58.746,3.842,1.73,.143,0xffffff,-half,'ticket')
  block(299.9,58.746,.59,4.108)
  for(const [x,z] of [[289.95,47.66],[291.18,47.66],[299.9,54.15],[301.26,54.15]]){
    const a=x<295?0:Math.PI,p=frame(x,z,a)
    p(0,.657,0,.793,.99,.621,white)
    p(0,1.476,-.071,.78,.724,.386,metal)
    p(0,1.50,.147,.642,.417,.063,0x4076af)
    p(0,1.86,-.012,.802,.181,.447,0xffffff,'kiosk')
    p(0,.916,.32,.541,.129,.059,metal)
    block(x,z,.836,.739)
  }
  for(const x of [308.12,317.67]){
    box(x,.589,57.51,5.073,.845,.153,white)
    box(x,.949,57.51,5.343,.098,1.58,wood)
    for(const s of [-1,1]){
      box(x+s*2.552,.551,57.51,.144,.776,1.473,white)
      for(let j=-1;j<=1;j++){
        const u=x+j*1.635
        box(u,1.155,57.51+s*.194,.065,.334,.08,metal)
        box(u,1.355,57.51+s*.233,.811,.519,.067,metal)
        box(u,1.355,57.51+s*.271,.761,.465,.022,0x7699ae)
        box(u,1.012,57.51+s*.568,.501,.04,.202,metal)
        box(u,.447,57.51+s*1.226,.291,.559,.284,steel)
        box(u,.619,57.51+s*1.226,.496,.093,.493,blue)
        box(u,.901,57.51+s*1.435,.493,.497,.081,blue)
      }
    }
    block(x,57.51,5.433,3.19)
  }
  for(const x of [324.43,328.02]){
    for(const z of [56.788,60.212]){
      cylinder(x,.938,z,1.39,.092,1.39,wood)
      cylinder(x,.542,z,.132,.76,.132,steel)
      cylinder(x,.205,z,.627,.08,.627,metal)
      for(const s of [-1,1]){
        box(x+s*.916,.385,z,.327,.447,.281,metal)
        box(x+s*.916,.625,z,.482,.093,.503,blue)
        box(x+s*1.114,.923,z,.1,.547,.521,blue)
      }
      block(x,z,2.42,1.5)
    }
  }
  for(const x of [306.61,316.55,326.24]){
    box(x,.634,48.057,4.375,.933,.6,white)
    for(let j=-7;j<=7;j++)box(x+.274*j,.777,48.387,.228,.471+(j%3)*.063,.19,[wood,trim,blue,bronze][(j+8)%4])
    block(x,48.057,4.426,.884)
  }
  for(const [x,z] of [[303.1,48.66],[323.03,48.67],[297.19,48.01],[395.55,41.59],[395.55,62.7],[379.39,56.36]]){
    cylinder(x,.525,z,.661,.712,.661,white)
    cylinder(x,.891,z,.604,.038,.604,bronze)
    for(let j=0;j<7;j++){
      const t=Math.PI*2*j/7
      box(x+.208*Math.cos(t),1.207+j%3*.093,z+.208*Math.sin(t),.103,.783+j%3*.191,.281,[0x4e793c,0x668547,0x345733][j%3],-t)
    }
    block(x,z,.816,.816)
  }
  for(const [x,n,z,m] of [[290.27,2,49.07,2],[301.15,7,49.39,5],[333.69,10,52.11,1],[379.94,4,41.95,6]]){
    for(let k=0;k<n;k++)for(let j=0;j<m;j++)box(x+k*4.94,3.694,z+j*4.074,1.268,.057,.454,light)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.setIndex(indices)
  g.computeBoundingSphere()
  const material=new T.MeshBasicMaterial({vertexColors:true,map:texture??null})
  material.onBeforeCompile=shader=>{
    const varying='varying vec3 mingPoint;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mingPoint=position;')
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=mingPoint;
      vec2 uvM=p.xz;
      vec2 sizeM=fwidth(uvM);
      float lumM=.963+.045*cos((p.x-301.15)*1.272)*cos((p.z-49.39)*1.543);
      if(p.y<.18 || abs(p.y-3.704)<.003){
        bool wood=p.x>298. && p.x<331. && p.y<.18;
        vec2 unitM=p.y>2.?vec2(.125):(wood?vec2(1.62,.153):vec2(.852));
        vec2 repeatM=uvM/unitM;
        vec2 aaM=max(sizeM/unitM,vec2(.0001));
        if(wood){
          repeatM.x+=floor(repeatM.y)*.327;
          float grainM=sin(p.z*235.+sin(p.x*4.38))*.03;
          lumM+=(grainM+.058*sin(floor(repeatM.y)*32.43))*(1.-smoothstep(.01,.129,sizeM.y));
        }
        vec2 seamM=abs(fract(repeatM+.5)-.5);
        vec2 groutM=(1.-smoothstep(vec2(.0),aaM+.003,seamM))*min(vec2(1.),(p.y>2.?.064:.008)/aaM);
        lumM*=1.-max(groutM.x,groutM.y)*(p.y>2.?.52:.24);
        if(wood){
          float bankM=length(max(vec2(abs(p.x-314.59)-15.5,abs(p.z-65.58)-.52),vec2(.0)));
          float seatsM=length(max(vec2(abs(abs(p.x-312.895)-4.775)-2.67,abs(p.z-57.51)-.85),vec2(.0)));
          lumM*=.61+.39*smoothstep(.0,1.34,min(bankM,seatsM));
        }
      }
      diffuseColor.rgb*=lumM;
    `)
  }
  const hall=new T.Mesh(g,material)
  hall.name='明德楼 · 中厅及 E 区师生服务中心'
  b.add(hall)
  const old=nav.level
  nav.level=(x,z)=>{
    if(x<284.87 || x>399.46 || z<35.7835 || z>68.96)return old(x,z)
    // Preserve the open court, warm link and the road at either long facade.
    if(x<375.36 && (z<46.43 || x>334.27 && (z<49.55 || z>54.7)))return old(x,z)
    if(x>=375.36){
      const u=Math.abs(x-X),v=Math.abs(z-Z)
      if(v>16.3425)return old(x,z)
      if(v>=11.673 && u>1.15 && u<2.092 && v<15.46)return 0
      if(v>=13.936)return 109
      if(v>12.936)return u<1.15?109:0
      if(x>396.915)return 0
    }
    if(x<=289.27 && z>46.43 && z<55.89){
      const d=Math.abs(z-E)
      if(x<285.31)return 109
      if(x<287.825)return d<1.15 || x<286.79 && d>2.1 ? 109 : 0
      if(d>3.74)return 0
    }else if(x<287.287)return old(x,z)
    if(x<298.57 && (z<47.615 || z>54.571))return 0
    if(x>=298.57 && x<=330.38 && (z<47.666 || z>63.95))return 0
    if(x>330.38 && x<=377.905 && (z<50.455 || z>53.792))return 0
    for(let k=0;k<blockers.length;k++){
      const r=blockers[k]
      if(x>=r[0] && x<=r[1] && z>=r[2] && z<=r[3])return 0
    }
    return 109
  }
}
