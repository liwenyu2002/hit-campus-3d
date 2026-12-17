// 西大直街 66 号土木楼。门廊按原模型七级踏步和三樘木门定位。
// https://cco.hit.edu.cn/xygh/tsjz.htm
// https://www.sohu.com/a/407358906_100246286
// 2004 年修缮照片可见铜像、线脚、暖气、盆栽与楼梯。门厅尺度、过道和照明为估算。
const axis=-669, floor=1.04

// Centre pair opens towards the portico. Keep collision clear of the folded
// panels, column plinths, radiators, stair cheek, planters and pedestal.
function inside(x,z) {
  const a=Math.abs(x)
  if (z>84.295 || z<58.8 || a>14.5) return null
  if (z>=77.53) {
    if (a>8.36) return null
    if ((Math.min(Math.abs(a-2.0545),Math.abs(a-6.1635)))**2+(z-81.69)**2<.97**2) return 0
    if (z<78.85 && a>1.045 && a<1.91) return 0
    return 101+Math.round(Math.min(7,1+Math.floor((84.295-z)/.358))*7.4)
  }
  if (z>75.35) return a<1.045 ? 153 : 0
  if (z<60.12 || a>13.45 || (z>63.37 && a>5.47)) return 0
  if (a>5.06 && (Math.abs(z-64.06)<.591 || Math.abs(z-71.46)<.591)) return 0
  if (z<61.17 && a<.88 || z<60.98 && Math.abs(a-2.52)<.65) return 0
  if (z>64.32 && z<67.86 && x>1.095) return 0
  return 153
}

function openDoor(T,root,g) {
  const p=g.attributes.position.array, a=g.index.array
  const corners=[], spare=new Set(), remove=[]
  // The historic stone face spans the full 30.7 m. Leave the four original
  // corners in place and reuse vertices of the removed panel for the opening.
  for (let j=0;j<a.length;j+=3) {
    const u=3*a[j], v=3*a[j+1], w=3*a[j+2]
    if (p[u+2]<76.39 || p[u+2]>77.28) continue
    if ([u,v,w].every(k=>Math.abs(p[k+2]-76.4)<.001 &&
        Math.abs(Math.abs(p[k]-axis)-15.35)<.001 &&
        (Math.abs(p[k+1])<.001 || Math.abs(p[k+1]-10.34)<.001))) {
      for (const k of [u,v,w]) corners[(p[k]>axis?1:0)+(p[k+1]>1?2:0)]=k/3
      remove.push(j)
    } else if ([u,v,w].every(k=>p[k+2]>76.46 && p[k+2]<77.28 &&
         p[k+1]>.86 && p[k+1]<6 && Math.abs(p[k]-axis)<1.70)) {
      for (const k of [u,v,w]) spare.add(k/3)
      remove.push(j)
    }
  }
  if (corners.length!==4 || corners.includes(undefined) || spare.size<8) return false
  const [bl,br,tl,tr]=corners, [l,r,L,R]=spare
  for (const [id,x,y] of [[l,-1.46,.96],[r,1.46,.96],[L,-1.46,4.09],[R,1.46,4.09]]) {
    const s=(x+15.35)/30.7,t=y/10.34
    for (const attr of Object.values(g.attributes)) {
      const b=attr.array,n=attr.itemSize
      for (let k=0;k<n;k++) {
        const low=b[n*bl+k]*(1-s)+b[n*br+k]*s
        const high=b[n*tl+k]*(1-s)+b[n*tr+k]*s
        b[id*n+k]=low*(1-t)+high*t
      }
      attr.needsUpdate=true
    }
  }
  let end=0,start=0
  for (const j of remove) {
    a.copyWithin(end,start,j)
    end+=j-start
    start=j+3
  }
  a.copyWithin(end,start)
  end+=a.length-start
  a.set([bl,br,r, bl,r,l, bl,l,L, bl,L,tl, r,br,tr, r,tr,R, L,R,tr, L,tr,tl],end)
  g.setIndex(new T.BufferAttribute(a.subarray(0,end+24),1))

  // A window instance originally hidden by the door would hang in midair.
  for (const o of root.children) {
    if (!o.isInstancedMesh || !o.name.includes('土木楼木窗')) continue
    const m=o.instanceMatrix.array
    for (let j=o.count-1;j>=0;j--) {
      const k=16*j
      if (Math.abs(m[k+12]-axis)>.001 || Math.abs(m[k+13]-2.54)>.001 || Math.abs(m[k+14]-76.41)>.001) continue
      o.count--
      m.copyWithin(k,16*o.count,16*(o.count+1))
      o.instanceMatrix.needsUpdate=true
      o.computeBoundingSphere()
    }
  }
  return true
}

export function civil51(T,root,i,nav) {
  if (i!==0) return
  const building=root.children.find(o=>o.userData.label==='土木楼')
  const shell=building?.isMesh ? building : building?.children.find(o=>o.material?.name==='建筑与景观')
  if (!shell?.geometry.index || building.userData.civil51 || !openDoor(T,root,shell.geometry)) return
  building.userData.civil51=true
  const old=nav.level
  nav.level=(x,z)=>z<58.8 || z>84.295 || x<axis-14.5 || x>axis+14.5 ? old(x,z) : inside(x-axis,z)??old(x,z)

  const pos=[],col=[],idx=[],uv=[],rgb=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
  const boxGeo=new T.BoxGeometry(1,1,1),roundGeo=new T.SphereGeometry(1,12,8)
  const poleGeo=new T.CylinderGeometry(.5,.5,1,10),leafGeo=new T.SphereGeometry(1,6,4)
  const mat=new T.Matrix4(),normal=new T.Matrix3(),quat=new T.Quaternion()
  // Store the diffuse room light in the vertices, avoiding realtime light
  // sources and extra shadow passes when flying over the campus.
  function solid(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,sign=false) {
    mat.compose(p.set(x,y,z),quat.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),n.set(w,h,d))
    normal.getNormalMatrix(mat)
    const base=pos.length/3,attr=geo.attributes
    rgb.setHex(c)
    for (let k=0;k<attr.position.count;k++) {
      p.fromBufferAttribute(attr.position,k).applyMatrix4(mat)
      n.fromBufferAttribute(attr.normal,k).applyNormalMatrix(normal)
      const light=.69+.25*n.y+.115*n.z-.075*n.x
      const f=c===0xfff7dd ? 1.75 : light
      pos.push(axis+p.x,p.y,p.z)
      col.push(rgb.r*f,rgb.g*f,rgb.b*f)
      if (sign && n.z>.9) uv.push(attr.uv.getX(k)*.96+.02,attr.uv.getY(k)*.85+.03)
      else uv.push(.5,.96)
    }
    for (const k of geo.index.array) idx.push(k+base)
  }
  const box=(...a)=>solid(boxGeo,...a), egg=(...a)=>solid(roundGeo,...a), pole=(...a)=>solid(poleGeo,...a)
  const plaster=0xf6f1e3,stone=0xbdb5a6,skirt=0x736c63,oak=0x604236,walnut=0x382b24,
    pane=0x354858,brass=0xcdac71,cream=0xeee7d8

  // Threshold meets the back edge of the existing top tread at z=77.085.
  const sill=Math.hypot(1.085,.004)
  solid(new T.PlaneGeometry(1,1),0,(floor+1.036)/2,76.5425,11.94,sill,1,stone,
    -Math.PI/2+Math.atan2(.004,1.085))
  box(0,4.82,76.746,3.378,1.55,.63,walnut)
  box(0,4.746,77.091,2.91,1.19,.073,pane)
  box(0,4.749,77.138,.084,1.21,.07,oak)
  box(0,4.037,76.56,2.952,.145,1.22,oak)
  for (const s of [-1,1]) {
    box(s*1.565,3.29,76.50,.265,4.52,1.189,walnut)
    box(s*1.493,3.276,77.113,.162,4.485,.11,oak)
    box(s*1.436,2.51,77.865,.116,2.905,1.432,oak)
    for (const face of [-1,1]) {
      const x=s*1.436+face*.067
      box(x,2.87,77.865,.025,1.925,1.211,pane)
      box(x,1.499,77.865,.024,.562,1.139,walnut)
      pole(x+face*.066,2.36,78.394,.036,.799,.036,brass)
      for (const y of [2.02,2.70]) box(x+face*.037,y,78.394,.079,.035,.036,brass)
    }
    for (const y of [1.39,2.49,3.56]) pole(s*1.403,y,77.176,.064,.147,.064,brass)
    box(s*3.67,3.282,76.161,4.416,4.526,.365,cream)
    box(s*3.67,2.687,75.939,2.97,3.29,.122,walnut)
    for (const q of [-1,1]) {
      const x=s*3.67+q*.697
      box(x,2.673,75.856,1.343,3.22,.114,oak)
      box(x,2.971,75.785,1.119,2.06,.042,pane)
      box(x,1.526,75.78,1.125,.584,.039,walnut)
      pole(s*3.67+q*.178,2.318,75.707,.037,.706,.037,brass)
    }
  }
  box(0,4.803,76.074,2.927,1.509,.281,cream)
  box(0,4.74,75.908,2.891,1.12,.068,walnut)
  for (const s of [-1,1]) box(s*.689,4.74,75.86,1.29,.939,.062,pane)

  // Lateral corridor intersects the foyer just beyond the stair.
  box(0,.971,69.86,11.94,.138,12.28,stone)
  box(0,.971,61.58,28,.138,4.28,stone)
  box(0,5.561,69.86,11.968,.139,12.28,plaster)
  box(0,5.561,61.58,28,.139,4.28,plaster)
  box(0,3.27,59.38,28.04,4.529,.18,plaster)
  box(0,1.135,59.492,27.865,.19,.065,skirt)
  box(0,2.244,59.519,27.87,.086,.105,cream)
  box(0,2.30,59.524,27.87,.026,.141,plaster)
  function pairedDoors(x,z,angle=0) {
    const u=Math.cos(angle),v=-Math.sin(angle)
    function trim(dx,y,dz,w,h,d,c) {
      box(x+u*dx-v*dz,y,z+v*dx+u*dz,w,h,d,c,0,angle)
    }
    trim(0,2.442,0,2.047,2.801,.129,walnut)
    for (const s of [-1,1]) {
      trim(s*.478,2.433,.074,.923,2.725,.053,oak)
      trim(s*.478,2.702,.111,.738,1.392,.033,pane)
      trim(s*.478,1.534,.112,.749,.569,.035,walnut)
      trim(s*.11,2.111,.165,.031,.298,.065,brass)
      trim(s*.478,3.613,.108,.735,.201,.036,pane)
    }
  }
  for (const s of [-1,1]) {
    box(s*5.934,3.27,69.85,.149,4.538,12.311,plaster)
    box(s*5.849,1.137,69.85,.067,.194,12.257,skirt)
    box(s*5.844,2.234,69.85,.095,.084,12.257,cream)
    box(s*9.987,3.27,63.795,8.04,4.526,.169,plaster)
    box(s*9.979,1.135,63.69,8.002,.19,.063,skirt)
    box(s*14.049,3.27,61.58,.152,4.526,4.344,plaster)
    pairedDoors(s*13.919,61.58,-s*Math.PI/2)
    for (const x of [6.742,11.036]) pairedDoors(s*x,59.589)
    for (const z of [64.06,71.46]) {
      box(s*5.718,3.166,z,.484,4.258,.446,cream)
      box(s*5.701,1.169,z,.612,.256,.568,skirt)
      box(s*5.705,5.146,z,.687,.19,.673,plaster)
    }
    for (let j=0;j<3;j++) {
      const x=s*(1.421+j*3.059)
      for (const w of [1.067,1.163]) {
        const h=1.123+(w-1.067)
        for (const q of [-1,1]) {
          box(x+w*q,3.778,59.496,.047,h*2,.061,cream)
          box(x,3.778+h*q,59.497,w*2+.046,.047,.066,cream)
        }
      }
    }
    for (const x of [4.116,8.926]) {
      box(s*x,1.679,59.669,2.045,.666,.173,cream)
      for(let j=-8;j<=8;j++) box(s*x+.112*j,1.693,59.777,.059,.567,.062,plaster)
      box(s*x,2.039,59.693,2.076,.052,.309,plaster)
    }
    box(s*5.113,1.047,69.568,.101,.014,12.197,skirt)
    box(s*9.39,1.047,63.403,8.646,.014,.101,skirt)
    box(s*9.39,1.047,59.972,8.646,.014,.101,skirt)
  }
  for (const z of [64.06,71.46]) box(0,5.357,z,11.71,.343,.422,cream)
  for (const x of [-10,-5,0,5,10]) lamp(x,61.52)
  for (const z of [67.84,73.649]) for (const x of [-3.39,0,3.39]) lamp(x,z)
  function lamp(x,z) {
    pole(x,5.43,z,.586,.162,.586,skirt)
    pole(x,5.32,z,.518,.097,.518,0xfff7dd)
  }
  // Short visible flight terminates within the east stairwell.
  const run=.316,rise=.167
  for(let j=0;j<13;j++) {
    const x=1.63+run*j
    box(x,1.024+(j+1)*rise/2,66.1,run,(j+1)*rise,2.464,0xada69a)
    box(x-.017,1.026+(j+1)*rise,66.1,.335,.042,2.472,0xd4cfc4)
  }
  box(5.726,3.192,66.1,.291,.041,2.471,0xd4cfc4)
  box(5.829,4.303,66.1,.088,2.188,2.017,walnut)
  for (const s of [-1,1]) {
    box(5.769,4.29,66.1+s*.474,.066,2.13,.927,oak)
    box(5.721,4.506,66.1+s*.474,.039,1.255,.744,pane)
    pole(5.657,4.186,66.1+s*.105,.03,.29,.03,brass)
  }
  const slope=Math.atan2(rise,run)
  for (const z of [64.82,67.38]) {
    box(3.721,2.39,z,4.634,1.213,.162,cream,0,0,slope)
    box(3.721,3.113,z,4.63,.044,.186,plaster,0,0,slope)
    pole(3.721,3.247,z,.094,4.627,.094,0x41413c,0,0,slope-Math.PI/2)
    for (let j=0;j<5;j++) pole(1.784+j*.901,2.151+j*.901*rise/run,z,.036,.149,.036,skirt)
  }
  // Bronze bust with turned head on the speckled granite plinth. The frame,
  // radiator and planting follow the visible objects in the 2004 photograph.
  const bronze=0x685044,dark=0x43342e,rock=0xa09990,black=0x292522,z=60.286
  box(0,1.111,z,1.095,.149,.923,black)
  box(0,1.195,z,.988,.04,.849,skirt)
  box(0,1.837,z,.835,1.249,.747,rock)
  box(0,2.511,z,.817,.109,.748,black)
  box(0,2.594,z,.711,.06,.589,walnut)
  box(0,2.064,z+.385,.479,.201,.027,0xffffff,0,0,0,true)
  egg(0,2.823,z,.481,.237,.226,bronze)
  egg(0,2.989,z,.276,.237,.213,dark)
  egg(-.021,3.121,z,.145,.217,.128,bronze)
  for (const s of [-1,1]) {
    box(s*.159,2.89,z+.192,.116,.47,.068,bronze,-.13,0,-s*.527)
    box(s*.152,3.021,z+.192,.128,.162,.078,0x81604e,.011,0,s*.812)
  }
  box(0,2.894,z+.212,.055,.399,.031,black)
  egg(0,3.052,z+.212,.044,.042,.034,black)
  egg(-.054,3.396,z+.028,.189,.261,.217,bronze,-.06,-.39)
  egg(-.101,3.219,z+.131,.127,.131,.092,bronze)
  egg(-.057,3.542,z-.017,.199,.151,.221,dark,-.17,-.39)
  for (const s of [-1,1]) {
    egg(-.051+.177*s,3.364,z+.067*s,.04,.077,.043,bronze)
    egg(-.131+.077*s,3.414,z+.215+.032*s,.05,.023,.012,dark,0,-.39)
    egg(-.132+.082*s,3.447,z+.22+.032*s,.081,.025,.027,bronze,0,-.39)
    egg(-.138+.048*s,3.287,z+.223+.021*s,.072,.028,.034,dark,.06,-.39,-s*.273)
  }
  egg(-.149,3.359,z+.238,.035,.077,.045,bronze,-.33,-.39)
  for (const s of [-1,1]) {
    const x=s*2.52
    pole(x,1.255,60.106,.386,.43,.386,0x864c36)
    pole(x,1.459,60.106,.434,.082,.434,0xb27855)
    pole(x,1.506,60.106,.381,.027,.381,walnut)
    for (let j=0;j<14;j++) {
      const angle=j*2.4, d=.14+j%4*.039
      solid(leafGeo,x+d*Math.cos(angle),1.842-j%4*.068,60.106-d*Math.sin(angle),.081,.39,.047,
        [0x225331,0x47733c,0x244a35][j%3],0,angle,-.357-(j%4)*.267)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeBoundingSphere()
  const material=new T.MeshBasicMaterial({vertexColors:true})
  if (typeof document!=='undefined') {
    const c=document.createElement('canvas')
    c.width=512;c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,512,256)
    ctx.fillStyle='#3b302a';ctx.fillRect(0,26,512,230)
    ctx.strokeStyle='#c5b496';ctx.lineWidth=3;ctx.strokeRect(19,39,474,201)
    ctx.textAlign='center'
    ctx.fillStyle='#f5dcaf'
    ctx.font='39px CampusSong,CampusSans,serif'
    ctx.fillText('彼得·谢·斯维利道夫',256,127,419)
    ctx.font='28px Georgia,serif'
    ctx.fillText('1889 – 1971',256,184)
    material.map=new T.CanvasTexture(c)
    material.map.colorSpace=T.SRGBColorSpace
    material.map.anisotropy=4
  }
  material.onBeforeCompile=shader=>{
    const declaration='varying vec3 civilPoint;\n'
    shader.vertexShader=declaration+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n civilPoint=position+vec3(669.,0.,0.);')
    shader.fragmentShader=declaration+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=civilPoint;
      vec2 plan=p.xz;
      float edges=min(abs(p.z-59.47),abs(p.z-75.97));
      edges=min(edges,abs(abs(p.x)-(p.z>63.71?5.86:13.96)));
      float d=length(vec2(p.x,p.z-60.286));
      float speckle=fract(52.982*fract(dot(floor((plan+p.yy)*160.),vec2(.06711,.005837))))-.5;
      vec2 tile=plan/.819;
      vec2 footprint=max(fwidth(tile),vec2(.0001));
      float glow=.04+.09*cos(p.x*1.81)*cos((p.z-61.52)*1.047);
      float E=.95+glow-.16*(1.-smoothstep(0.,.44,edges));
      if(p.y<1.051 && p.z<76.08) {
        vec2 seam=abs(fract(tile+.5)-.5);
        vec2 joint=(1.-smoothstep(vec2(0.),footprint+.004,seam))*min(vec2(1.),.004/footprint);
        E*=1.-.42*max(joint.x,joint.y);
        E*=.6+.4*smoothstep(.46,1.32,d);
        float stair=length(max(abs(plan-vec2(3.65,66.1))-vec2(2.15,1.36),vec2(0.)));
        float pillar=length(max(abs(vec2(abs(p.x)-5.72,abs(p.z-67.76)-3.7))-vec2(.26,.25),vec2(0.)));
        E*=.64+.36*smoothstep(.0,.55,min(stair,pillar));
        E+=.16*speckle*(1.-smoothstep(.004,.023,footprint.x));
      }
      if(d<.58 && p.y<2.466 && p.y>1.21) E+=.31*speckle*(1.-smoothstep(.004,.023,footprint.x));
      diffuseColor.rgb*=E;
    `)
  }
  const mesh=new T.Mesh(g,material)
  mesh.name='土木楼 · 入口、门厅与纪念像'
  building.add(mesh)
}
