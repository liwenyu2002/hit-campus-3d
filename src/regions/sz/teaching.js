import * as T from 'three'

// One diffuse atlas for bounced daylight, desk contact and the ceiling lights.
// The local grid is only generated for the walkable T5 classroom.
function studyLight(k,pt,b) {
  const N=512, rgba=new Uint8Array(N*N*4)
  const sq=x=>x*x, fade=(x,t)=>Math.exp(-sq(x/t))
  const row=z=>-2.77+2.54*Math.min(2,Math.max(0,Math.round((z+2.77)/2.54)))
  let seed=127
  for(let j=0;j<N;j++)for(let i=0;i<N;i++) {
    // The top half wraps the ceiling. The lower half is the terrazzo floor.
    const top=j>=N/2, z=6.7-(j%(N/2)+.5)*13.4/(N/2),x=(i+.5)*19.2/N-9.6
    const a=Math.abs(x),dx=a-1.9-2.34*Math.max(0,Math.min(2,Math.round((a-1.9)/2.34)))
    const dz=z-row(z), d=Math.min(9.6-a,6.7-Math.abs(z))
    const strip=fade(Math.max(0,Math.abs(a-3.79)-2.5),1.25)*fade(dz,.71)
    const daylight=fade(x+8,4.1)*fade(z,5)
    let brightness=(top?.84:.88)+.19*daylight+(top?.37:.065)*strip-.25*fade(d,.36)-.11*fade(d,1.35)
    if(!top) {
      brightness-=.24*fade(Math.max(0,Math.abs(dx)-.78),.39)*fade(dz,.65)
      brightness-=.2*fade(Math.abs(dx)-.46,.4)*fade(dz-.7,.45)
      brightness-=.37*fade(Math.abs(dx)-.73,.107)*fade(Math.max(0,Math.abs(dz)-.26),.12)
      brightness-=.2*fade(Math.max(0,Math.abs(x-1.7)-.9),.29)*fade(z+5.34,.66)
    } else brightness-=.09*fade(dz,.14)*fade(Math.max(0,Math.abs(a-3.79)-2.8),.12)
    if(j%16===0||i%24===0)brightness*=top?.88:.93
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const n=(seed/4294967296-.5)*(top?4:13),p=(j*N+i)*4
    rgba[p]=Math.min(255,(top?212:193)*brightness+n)
    rgba[p+1]=Math.min(255,(top?211:186)*brightness+n)
    rgba[p+2]=Math.min(255,(top?205:170)*brightness+n+daylight*10)
    rgba[p+3]=255
  }
  const tex=new T.DataTexture(rgba,N,N)
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.anisotropy=4
  tex.needsUpdate=true
  const mesh=new T.BufferGeometry(), xyz=[], uv=[]
  for(const [h,base] of [[.126,0],[4.772,.5]]) {
    for(const [x,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]) {
      xyz.push(...pt(x*9.6,h,z*6.7))
      uv.push(x===-1?.002:.998,base+(z===1?.002:.498))
    }
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex([0,1,2,0,2,3,4,6,5,4,7,6])
  mesh.computeVertexNormals()
  const slab=new T.Mesh(mesh,new T.MeshLambertMaterial({map:tex,emissive:'#303030',emissiveMap:tex}))
  slab.name='T5 · 日光与桌椅投影'
  slab.receiveShadow=true
  k.mesh(slab)
  // Recesses in the writing wall, chalk rail, projector and suspended lamps.
  b(0,2.52,-6.5,10.15,3.54,.063,'#817c6e')
  b(0,2.52,-6.45,9.97,3.35,.052,'#edf0e9')
  b(0,4.28,-6.31,10.8,.14,.56,'#b3b0a3')
  for(const x of [-2.7,2.7]) {
    b(x,4.2,-6.18,4.89,.06,.2,'#fffada')
    b(x,2.48,-6.412,.013,3.33,.012,'#bfbdaf')
  }
  for(const q of [-1,1]){
    for(let i=0;i<11;i++) b(q*(5.72+i*.32),2.46,-6.57,.246,4.46,.21,i%3?'#ac8662':'#ba9978')
    b(q*7.52,.23,-6.4,4.08,.22,.21,'#6e5847')
    for(let i=0;i<3;i++){
      const z=-2.77+i*2.54
      b(q*3.79,4.715,z,5.75,.096,.53,'#797a75')
      b(q*3.79,4.545,z,5.5,.032,.333,'#fffae5',false,11)
    }
    b(q*8.15,4.724,0,1.01,.09,12.41,'#b7b1a3')
    for(let i=0;i<7;i++) b(q*(7.79+i*.12),4.666,0,.055,.04,12.34,'#707978')
  }
  b(0,4.36,-1.4,.08,.75,.08,'#767a7c')
  b(0,3.94,-1.4,.59,.19,.44,'#e1e3dc')
  b(-.15,3.94,-1.63,.18,.12,.038,'#344757')
  k.sign('y = A sin (ω t + φ)',...pt(-.37,3.38,-6.409),2.87,.42,0,'#354e59')
  const wave=t=>pt(t,2.27+.54*Math.sin(t*2.05),-6.4)
  for(let n=-30;n<30;n++) k.beam(wave(n*.115),wave((n+1)*.115),.012,'#34667b',4)
  b(0,2.27,-6.386,7.44,.015,.022,'#646b62')
  b(0,2.27,-6.38,.015,1.7,.022,'#646b62')
  for(let i=-6;i<=6;i++)b(i*.57,2.3,-6.375,.013,.067,.017,'#77796c')
  for(const [x,col] of [[-2.5,'#964939'],[-2.2,'#3b6088'],[2.36,'#455054']])b(x,.89,-6.38,.21,.038,.06,col)
}
// The arcades close the south and west sides of the activity centre court.
// Wing alignment follows the official plan. See docs/深圳校区.md for sources.
const m=1.84, ceramic='#f5efe5',alum='#c6cdcb',glass='#476275',timber='#ad8260'
const sides=[-1,1]
export function build(k) {
  function wing(label,from,to,room=false) {
    const [x,z]=from, [u,v]=to
    const a=-Math.atan2(v-z,u-x), c=Math.cos(a),s=Math.sin(a)
    const w=m*Math.hypot(u-x,v-z)
    const n=Math.round(w/5.6)
    const pt=(i,y,j)=>[(x+u)*m/2+c*i+s*j,3+y,(z+v)*m/2-s*i+c*j]
    const b=(i,y,j,l,h,d,col,solid=false,finish)=>{
      const p=pt(i,y,j)
      k.box(...p,l,h,d,col,a,finish)
      if(solid)k.block(p[0],p[2],l,d,p[1]-h/2,p[1]+h/2,a)
    }
    const sign=(t,i,y,j,l,h,side=1,bg='#28435b')=>k.sign(t,...pt(i,y,j),l,h,a+(side<0?Math.PI:0),'#ffffff',bg)
    const at=pt(0,0,0)
    b(0,0,0,w,.24,21.6,'#cfcbc2')
    k.floor(at[0],at[2],w,21.6,3.12,a)
    b(0,17.26,0,w,23.12,20.8,glass,true)
    b(0,5.25,0,w,.9,21.1,'#936d51')
    for(let i=0;i<6;i++) {
      const y=5.52+i*4.64
      b(0,y,0,w+.12,1.3,21.68,ceramic)
      b(0,y+.61,0,w+.33,.14,22.28,alum)
      b(0,y+.83,0,w+.64,.21,22.46,'#fffefa')
      if(i<5) b(0,y+3.46,0,w-.12,.19,21.88,ceramic)
    }
    for (const q of sides) {
      for(let i=0;i<n;i++) {
        const axis=w*((i+.5)/n-.5)
        b(axis,2.52,q*9.36,.62,4.8,1.02,'#dedcd0',true)
        b(axis,17.48,q*10.56,.36,22.6,.65,ceramic)
        for(const sub of [-.333,.333]) b(axis+sub*w/n,17.46,q*10.49,.095,22.52,.22,alum)
        if(i%2===0) b(axis,4.76,q*8.15,2.2,.12,.19,'#fffbe6')
      }
      b(q*(w/2-.11),17.26,0,.42,23.12,21,ceramic)
      const [endX,endY,endZ]=pt(q*(w/2+.19),17.82,0)
      k.windows(endX,endY,endZ,15.92,22.58,5,5,a+q*Math.PI/2,'#34586a',.91,.56)
      b(q*(w/2-.28),29.87,0,.42,1.5,21.26,alum)
      b(0,29.87,q*10.44,w,.92,.38,ceramic)
      b(q*w*.255,30.23,.7,7.2,2.04,5.7,'#c7c7bd')
      b(q*w*.255,31.28,.7,7.44,.22,5.97,ceramic)
      for(let i=0;i<5;i++)b(q*w*.255,29.7+i*.23,3.57,5.42,.1,.24,'#7c807c')
      const d=(w-(room?20:8))*.5
      b(q*(w-d)/2,2.46,0,d,4.88,13.7,'#89705d',true)
      for(const f of sides) {
        b(q*(w-d)/2,2.55,f*6.86,d-.8,4.28,.2,'#354954')
        for(let i=0;i<d/2.5;i++) b(q*(w*.5-i*2.5),2.52,f*6.99,.16,4.51,.32,timber)
      }
      sign(label,0,4.23,q*7.42,3.36,.95,q)
      b(0,4.21,q*7.37,3.8,1.16,.08,'#28435b')
      b(0,4.58,q*8.55,9,.32,4.8,'#d7c3ab')
    }
    if(!room) return
    // A public study space inspired by the documented writing-wall classrooms.
    b(0,2.4,-6.76,20,4.68,.22,'#d7c9b3',true)
    b(0,2.5,-6.58,10,3.4,.15,'#faf9ef',true,12)
    for(const side of sides){
      b(side*5,2.5,-6.502,.06,3.45,.063,alum,false,9)
      b(side*1.68,2.5,-6.497,.018,3.34,.023,'#aeb7b9',false,9)
      for(let i=0;i<10;i++)b(side*(5.65+i*.21),2.43,-6.59,.131,4.44,.258,'#b49170',false,0)
    }
    b(0,4.2,-6.487,10.06,.065,.067,alum,false,9)
    b(0,4.39,-5.89,9,.085,.31,'#59616b',false,9)
    b(0,4.34,-5.89,8.86,.025,.24,'#fffbe9',false,11)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.48
      b(x,.893,-6.37,.205,.042,.036,'#eae9e2')
      b(x+.115,.893,-6.37,.053,.044,.037,['#29447e','#912f26','#2d343f','#44736d'][j])
    }
    b(-1.43,.904,-6.39,.29,.067,.108,'#414b54')
    b(0,.82,-6.38,10,.1,.25,'#606f79')
    b(1.7,.67,-5.34,2,1.08,.88,'#927152',true)
    b(1.7,1.25,-5.34,2.2,.12,1.03,'#e1c59a')
    b(1.6,1.51,-5.25,.78,.45,.11,'#3c4651')
    b(0,2.46,6.8,12,4.83,.21,'#cfc4b0',true)
    for(const side of sides) {
      b(side*9.63,2.46,0,.18,4.86,13.6,'#dfd5c7',true)
      b(side*9.42,2.39,0,.26,2.94,9,'#49647a')
      for(let i=0;i<5;i++)b(side*9.29,2.39,2*i-4,.16,3.05,.11,alum)
      for(const t of [6.1,9.34])b(side*t,2.34,6.88,.18,4.6,.27,'#404a51',true)
      b(side*7.72,4.07,6.88,3.14,1.35,.27,'#5e7d8b')
      for(let row=0; row<3; row++){
        const j=-2.77+row*2.54
        b(side*3.79,4.65,j,5.63,.18,.4,alum,false,9)
        for (let l=0;l<3;l++) {
          const i=side*(1.9+l*2.34)
          b(i,.88,j,1.94,.095,.85,(row+l)%2?'#d8b581':'#cfa977')
          b(i,.845,j+.426,1.91,.039,.018,'#916842')
          if((row+l+side)%3===0) {
            b(i-.41,.949,j,.31,.043,.23,'#354955')
            b(i-.41,.973,j,.29,.008,.21,'#f1ebda')
            b(i-.3,.987,j,.016,.018,.167,'#435c83')
          }
          b(i,.654,j-.25,1.62,.332,.054,'#b29b7e',false,0)
          b(i,.78,j,1.52,.065,.49,'#677078',false,9)
          for(const d of sides) {
            b(i+.73*d,.48,j,.059,.75,.095,'#78838b',false,9)
            b(i+.73*d,.157,j,.073,.066,.71,'#545d61',false,9)
            const pull=j+.7+.085*Math.sin(13*i+2*row+d)
            b(i+.45*d,.53,pull,.53,.13,.46,'#7096a5')
            b(i+.45*d,.77,pull+.25,.53,.51,.1,'#54768a')
            for(const e of sides){
              b(i+.45*d+e*.198,.302,pull,.032,.357,.045,'#788692',false,9)
              b(i+.45*d+e*.198,.156,pull,.041,.055,.412,'#4c575d',false,9)
            }
          }
          const [px,,pz]=pt(i,0,j+.31)
          k.block(px,pz,1.94,1.41,3.1,4.04,a)
        }
      }
    }
    studyLight(k,pt,b)
    k.stop('T5 · 自习教室',pt(.75,1.81,4.47),pt(.22,1.72,-5.8),
      '教务部资料介绍了书写墙教室和 T5 自习安排。这里将两者组合呈现，座次与楼层均为估绘。')
  }
  wing('T3   教学楼 Ⅲ',[518,624],[503,646])
  wing('T4   教学楼 Ⅳ',[503,646],[503,672])
  wing('T5   教学楼 Ⅴ',[508.72,672],[573,672],true)
  wing('T6   教学楼 Ⅵ',[573,672],[605,694])
}
