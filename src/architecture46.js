// Main Building, first campus. Keep the existing eave heights and the mast
// registration shared by the night lights. The two setbacks have 2 + 3 rows
// of windows, with three bays on each face. See docs/教学区参考.md.
export function mainTower46(T, root) {
  const building = root.children.find(o => o.userData.label === '主楼')
  if (!building || building.userData.crown46) return
  const wall = building.children.find(o => o.material?.name === '建筑与景观')
  if (!wall?.geometry.index) return
  building.userData.crown46 = true

  // Use the original glass and window batches, including their night shader.
  // Adding one floor per setback this way needs no new material or draw call.
  for (const o of root.children) {
    if (!o.isInstancedMesh || !/^窗框·三大楼[012]/.test(o.name)) continue
    const m = o.instanceMatrix.array, add = []
    for (let j = 0; j < 16 * o.count; j += 16) {
      const y = m[j+13]
      if (y < 37 || Math.abs(m[j+12]) > 7 || Math.abs(m[j+14] - 24) > 8.1) continue
      const lower = Math.abs(y - 37.721) < .002
      const upper = Math.abs(y - 44.741) < .002
      if (!lower && !upper && Math.abs(y - 48.539) > .002) continue
      m[j+13] = lower ? 36.89 : upper ? 43.83 : 46.86
      m[j+5] = lower ? .85 : .826
      if (lower || upper) {
        const row = m.slice(j,j+16)
        row[13] = lower ? 40.02 : 49.89
        add.push(...row)
      }
    }
    if (!add.length) continue
    const next = new Float32Array(m.length + add.length)
    next.set(m); next.set(add,m.length)
    o.instanceMatrix = new T.InstancedBufferAttribute(next,16)
    o.count = next.length / 16
    o.computeBoundingSphere()
  }

  // Discard the old conical ornaments, sill bands and the stepped cap.
  // This submesh is unique to the tower. Keep the parapet, spire, balcony
  // and gold centre star. Work on indices only, without moving shared vertices.
  const geom = wall.geometry, p = geom.attributes.position.array
  const idx = geom.index.array
  const onRib = h => Math.abs(h-35.52) < .002 || Math.abs(h-36.67) < .002
  const onCap = h => Math.abs(h-36.797) < .002 || Math.abs(h-36.95) < .002
  let end = 0
  for (let j = 0; j < idx.length; j += 3) {
    const a = 3*idx[j], b = 3*idx[j+1], c = 3*idx[j+2]
    const y = (p[a+1]+p[b+1]+p[c+1])/3
    // The original rectangular ribs and cap cross the new carved fan.
    if (y > 35.51 && y < 36.96 && Math.min(p[a+2],p[b+2],p[c+2]) > 37.6) {
      const lo = Math.min(p[a+1],p[b+1],p[c+1]), hi = Math.max(p[a+1],p[b+1],p[c+1])
      if ((onRib(lo) && onRib(hi)) || (onCap(lo) && onCap(hi))) continue
    }
    if (y > 36.36 && y < 58.32) {
      const x = Math.abs(p[a]+p[b]+p[c])/3, z = (p[a+2]+p[b+2]+p[c+2])/3
      if (y > 53.363 || (y > 43.38 && y < 45.68 && (x > 5 || Math.abs(z-24) > 6))) continue
      if ((y > 37.38 && y < 37.58 || y > 44.4 && y < 44.6) &&
          Math.max(p[a+1],p[b+1],p[c+1])-Math.min(p[a+1],p[b+1],p[c+1]) < .2) continue
    }
    idx[end++] = idx[j]; idx[end++] = idx[j+1]; idx[end++] = idx[j+2]
  }
  geom.setIndex(new T.BufferAttribute(idx.subarray(0,end),1))

  // One vertex-coloured batch for the folded flags, fluting and lantern.
  const xyz = [], tint = [], color = new T.Color()
  const stone = 0xc2a38b, light = 0xdbc4ac, recess = 0x8d705b
  const face = (a,b,c,rgb) => {
    color.setHex(rgb)
    xyz.push(...a,...b,...c)
    for (let i=0; i<3; i++) tint.push(color.r,color.g,color.b)
  }
  const quad = (a,b,c,d,rgb) => {
    face(a,b,c,rgb); face(a,c,d,rgb)
  }
  const box = (x,y,z,w,h,d,rgb) => {
    const ring = k => [[x-w/2,k,z+d/2],[x+w/2,k,z+d/2],[x+w/2,k,z-d/2],[x-w/2,k,z-d/2]]
    const lo = ring(y), hi = ring(y+h)
    for (let i=0;i<4;i++) {
      const j=(i+1)%4
      quad(lo[i],lo[j],hi[j],hi[i],rgb)
    }
    quad(...hi,rgb); quad(...lo.reverse(),rgb)
  }
  // The two slim central piers continue uninterrupted between the sills.
  for (const [y,top,w,d,pitch] of [[36.358,42.47,6.73,8.065,2.46],[43.378,52.454,4.36,4.985,1.953]]) {
    for (const side of [-1,1]) for (const j of [-1,1]) {
      const span = pitch > 2 ? .55 : .395
      box(j*pitch/2,y,24+side*(d+.05),span,top-y,.12,stone)
      box(side*(w+.05),y,24+j*pitch/2,.12,top-y,span,stone)
    }
  }
  // Raised corner badges. The stone drapery wraps round the corner, with a
  // small gold star above the fold, repeated at smaller scale on the top tier.
  function star(x,y,z,r) {
    const pt = i => {
      const a = i*Math.PI/5, h = i%2 ? r*.425 : r
      return [x+h*Math.sin(a),y+h*Math.cos(a),z]
    }
    for (let i=0;i<10;i++) {
      const u=pt(i), v=pt(i+1)
      face(v,u,[x,y,z+.43*r],i%2 ? 0xffce59 : 0xba7622)
      face(u,v,[x,y,z-.43*r],i%2 ? 0xba7622 : 0xffce59)
    }
  }
  for (const side of [-1,1]) {
    box(7.37*side,36.358,36.99,5.985,.633,.29,stone)
    box(7.37*side,36.991,36.99,6.05,.077,.413,light)
    box(10.2*side,36.358,24.55,.29,.633,24.58,stone)
    box(10.2*side,36.991,24.55,.413,.077,24.48,light)
  }
  box(0,36.358,12.1,20.72,.633,.29,stone)
  box(0,36.991,12.1,20.782,.077,.413,light)
  for (const [base,w,d,s] of [[43.378,6.03,7.36,1],[53.362,3.5,4.12,.67]]) {
    for (const k of [-1,1]) {
      box(0,base,24+k*d,2*w+.3,.42*s,.245,stone)
      box(0,base+.42*s,24+k*d,2*w+.34,.085,.325,light)
      box(k*w,base,24,.245,.42*s,2*d-.245,stone)
      box(k*w,base+.42*s,24,.325,.085,2*d-.326,light)
      for (const j of [-1,1]) {
        const x=k*w, z=24+j*d, y=base+.5*s
        box(x,base,z,1.59*s,.61*s,1.59*s,light)
        box(x,y+.05*s,z,1.36*s,1.47*s,1.36*s,recess)
        box(x,y+.11*s,z,.148*s,1.86*s,.148*s,stone)
        star(x,y+2.07*s,z,.316*s)
        for (let turn=0;turn<4;turn++) {
          const u=[1,0,-1,0][turn], v=[0,-1,0,1][turn]
          const pt=(a,b,c)=>[x+s*(a*u-c*v),y+s*b,z+s*(a*v+c*u)]
          for (const h of [-1,1]) {
            // Three nested U folds. Stop each course at the next reveal,
            // so that no triangles overlap at the corners in a grazing view.
            const point=(u,v,k)=>pt(h*(.032+u*.742),.19+v+Math.pow(u,3)*.285,
                                      .865-.096*u*u+k)
            for (let f=0;f<3;f++) {
              const low=f*.36
              for (let n=0;n<5;n++) {
                const a=n/5,b=(n+1)/5
                const upper=u=>f===2?1.39+.09*u-.12*u*u*u:low+.36
                quad(point(a,low,0),point(b,low,0),point(b,upper(b),-.072),point(a,upper(a),-.072),stone)
                quad(point(a,low,0),point(b,low,0),point(b,low,-.072),point(a,low,-.072),recess)
                if(f===2)quad(point(a,upper(a),-.072),point(b,upper(b),-.072),
                  pt(h*(.032+b*.742),1.54,.62),pt(h*(.032+a*.742),1.54,.62),light)
              }
            }
          }
        }
      }
    }
  }

  // Fluted, white, octagonal crown. The distinct setbacks are visible from
  // the walking view and separate the light cap from the dark service gallery.
  const profile = [[53.362,2.25],[54.99,2.23],[55.13,2.38],[55.18,2.38],
    [55.37,2.59],[55.52,2.59],[55.98,2.06],[56.11,1.5],[56.74,1.43],
    [56.81,1.72],[56.94,1.72],[57.49,1.26],[57.62,.93],[58.323,.56]]
  const ring = (i,j) => {
    const [y,r]=profile[i], t=Math.PI*j/16
    const rad = r * (j%4===0 ? 1.074 : j%4===2 ? .915 : .953)
    return [rad*Math.cos(t),y,24+rad*Math.sin(t)]
  }
  for(let i=1;i<profile.length;i++) for(let j=0;j<32;j++) {
    quad(ring(i-1,j),ring(i,j),ring(i,j+1),ring(i-1,j+1),
      [2,4,9].includes(i) ? 0xb1aba3 : j%4===1 ? 0xd7d7d1 : 0xf2f1eb)
  }

  // Fan-shaped relief behind the main gold star. Lower edges turn up
  // towards both sides. Use separate ridges rather than overlaying a decal.
  for (const s of [-1,1]) for (let j=0;j<5;j++) {
    const x=1.135+j*.77, h=37.14-j*.122
    const pt=(t,k,r=0)=>{
      const low=35.515+.225*t*t+.012*j
      return [s*(x+.79*t-.412+.223*k),low+k*(h-.184+.167*t-low),38.625-.203*t+r]
    }
    for(let i=0;i<5;i++) {
      const a=i/5,b=(i+1)/5
      for(const [k,l] of [[0,.208],[.208,.449],[.449,1]]) {
        quad(pt(a,k),pt(b,k),pt(b,l,-.057),pt(a,l,-.057),stone)
        quad(pt(a,k),pt(b,k),pt(b,k,-.057),pt(a,k,-.057),recess)
      }
      quad(pt(a,1,-.057),pt(b,1,-.057),pt(b,1,-.423),pt(a,1,-.423),light)
    }
    quad(pt(0,0),pt(0,1,-.057),pt(0,1,-.423),pt(0,0,-.423),recess)
  }
  for (const x of [-2.77,0,2.77]) for (let row=1;row<=5;row++) {
    for(const dir of [-1,1]) for(let j=0;j<3;j++) {
      box(x+dir*(.538+j*.148),10.05+row*4.04,37.312,.065,1.042,.15,light)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  g.computeVertexNormals()
  const mesh = new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  mesh.name='主楼 · 角旗星饰、塔冠与窗间浮雕'
  mesh.receiveShadow = true
  root.add(mesh)
}
