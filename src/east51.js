// 黄河路南侧香榭丽苑。裙房保留 OSM 340068565、340068566 的轮廓。
// 哈工大电子地图主楼图集第十张校核前后次序，房天下实拍核对起伏窗带、
// 角部和冠顶。层数和背面转折为估算。仅替换这两处原有的通用楼房。
const facades = `
 if(layoutTown.z>20.5){
   float id=layoutTown.z;
   vec3 wall=vec3(.49,.374,.292);
   vec3 ashlar=vec3(.637,.601,.506);
   float reveal=1.-smoothstep(.02,.052+w.y,abs(abs(t.y)-.478));
   float rail=1.-smoothstep(.037,.068+w.x,.5-abs(t.x));
   float sash=1.-smoothstep(.008,.021+w.x,abs(t.x+.095));
   float lite=1.-smoothstep(.007,.018+w.y,abs(t.y-.22));
   float tone=hashTown(grid+vec2(11.,key));
   vec3 inside=mix(vec3(.025,.043,.059),vec3(.11,.164,.181),tone);
   float mask=0.;
   if(id<21.5){
     // Flanking apartment windows.
     wall*=1.-.17*reveal*fine;
     float trim=roomRect(t,vec2(.343,.344),w);
     wall=mix(wall,ashlar,trim);
     mask=roomRect(t,vec2(.293,.293),w)*(1.-.83*max(lite,sash)*fine);
   }else if(id<22.5){
     // The scalloped bank of enclosed balconies has a continuous stone edge.
     wall=ashlar*(1.-.34*smoothstep(.35,.478,t.y));
     inside*=vec3(.62,.73,.74);
     float back=1.-smoothstep(.22,.255+w.y,abs(t.y));
     mask=(1.-reveal)*(.915+.081*back-.28*max(rail,lite)*fine);
   }else if(id<23.5){
     wall=ashlar;
     inside=mix(vec3(.02,.037,.071),vec3(.06,.105,.163),tone);
     mask=.96-.33*rail*fine;
   }else if(id<24.5){
     wall*=.89;
     mask=roomRect(t,vec2(.432,.422),w)*(.977-.41*max(lite,sash)*fine);
   }else if(id<25.5)wall=ashlar;
   else if(id<26.5)wall=vec3(.079,.081,.073);
   else if(id<27.5)wall=vec3(.031,.086,.079);
   else if(id<28.5)wall=vec3(.176,.168,.151);
   else wall*=.99-.115*reveal*fine;
   glassMask=mask;
   float low51=smoothstep(.01,6.2,townPoint.y);
   wall*=mix(.67,1.,low51)*(.987+.024*rng);
   wall=mix(wall,vec3(.677,.748,.81),.85*winterBlock*layoutTown.w);
   diffuseColor.rgb=mix(wall,inside,mask);
   emissionTown=mix(vec3(1.,.583,.278),vec3(.71,.839,.95),step(.68,rng))
       *step(.82,tone)*mask*(skyBlue+.14*duskBlock)*(.27+.11*rng);
 }else `

// Runs once before terrain subdivision. Reuse the existing district material,
// hide/show, depth pass, lighting, and antenna/roof height lookup.
export function east51(city,blocks,mapRoof){
 const base=blocks.geometry.attributes, detail=city.children.find(o=>o!==blocks&&o.material===blocks.material)
 const seeds=[7365,7366], rows=[]
 const plan=base.sectionPlan.array,uv=base.uv.array,pos=base.position.array
 const height=10.68
 for(let j=0;j<plan.length;j+=4){
   const row=seeds.indexOf(plan[j])
   if(row<0)continue
   const n=j/4, k=3*n
   if(!rows[row])rows[row]=base.outline.array.slice(j,j+4)
   if(pos[k+1]>0)pos[k+1]=height
   if(plan[j+2]===0){
     plan[j+2]=24
     if(uv[2*n+1]>0)uv[2*n+1]=2
   }else{
     plan[j+2]=28
     plan[j+3]=1
   }
 }
 if(!rows.length)return
 const mat=blocks.material,old=mat.onBeforeCompile,prior=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>prior+'-huanghe51'
 mat.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('if(layoutTown.z>.5){',facades+'if(layoutTown.z>.5){')
 }
 mat.needsUpdate=true
 const data={position:[],uv:[],sectionPlan:[],outline:[]}
 let edge,seed
 function vertex([x,y,z],u,v,kind,cap){
   data.position.push(x,y,z);data.uv.push(u,v)
   data.sectionPlan.push(seed,1,kind,cap);data.outline.push(...edge)
 }
 function quad(a,b,c,d,kind,u=0,v=1,w=1,cap=0){
   vertex(a,u,0,kind,cap);vertex(b,w,0,kind,cap);vertex(c,w,v,kind,cap)
   vertex(a,u,0,kind,cap);vertex(c,w,v,kind,cap);vertex(d,u,v,kind,cap)
 }
 // Outward +Z first. The projected rear wings are open to the main volume.
 function box(x,z,w,d,lo,hi,kind,count=1,top=kind){
   const A=[x-w/2,lo,z+d/2],B=[x+w/2,lo,z+d/2],C=[x+w/2,lo,z-d/2],D=[x-w/2,lo,z-d/2]
   const a=[A[0],hi,A[2]],b=[B[0],hi,B[2]],c=[C[0],hi,C[2]],e=[D[0],hi,D[2]]
   const nx=Math.max(1,Math.round(w/3.08)),nz=Math.max(1,Math.round(d/3.08))
   quad(A,B,b,a,kind,0,count,nx);quad(B,C,c,b,kind,0,count,nz)
   quad(C,D,e,c,kind,0,count,nx);quad(D,A,a,e,kind,0,count,nz)
   quad(a,b,c,e,top,0,1,1,1)
   if(lo>height+.01)quad(D,C,B,A,26)
 }
 function round(x,z,y,r,h,t,kind,m=14){
   const point=(j,d,H)=>[x+d*Math.cos(j*2*Math.PI/m),H,z+d*Math.sin(j*2*Math.PI/m)]
   for(let j=0;j<m;j++)quad(point(j+1,r,y),point(j,r,y),point(j,t,y+h),point(j+1,t,y+h),kind)
 }
 function tower(x,z,n){
   const crown=height+3.04*n,roof=crown+11.16
   box(x,z,30.8,21.6,height,crown,21,n)
   box(x,z+17.67,15.64,13.82,height,crown,21,n)
   // Glazed return at each side of the projecting staircase wing.
   for(const s of [-1,1]){
     box(x+s*9.75,z+13.21,4,5.05,height+.68,crown,22,n)
     box(x+s*14.27,z-10.82,1.21,.46,height,crown,29,n)
   }
   // Continuous U along the curved glazing, so mullions do not restart
   // at each segment. White slab edges follow the same sine profile.
   const front=(t,y)=>[x+22.45*t,y,z-11.73-.48*Math.cos(4*Math.PI*t)]
   const a=20
   for(let j=0;j<a;j++){
     const t=j/a-.5,b=(j+1)/a-.5
     quad(front(b,height),front(t,height),front(t,crown),front(b,crown),22,20*b,n,20*t)
   }
   for(const s of [-1,1]){
     const at=y=>[x+s*11.225,y,z-10.68]
     quad(front(.5*s,height),at(height),at(crown),front(.5*s,crown),22,0,n,1)
   }
   // Three-stage limestone head, a glazed attic and the small green cupola.
   for(const [lo,hi,d,m] of [[crown-.31,crown,.5,25],[crown,crown+.42,1.16,26],[crown+.42,roof,0,25],[roof,roof+.39,.86,26],[roof+.39,roof+.98,1.33,25]]){
     box(x,z,30.8+d,21.6+d,lo,hi,m,1,28)
     box(x,z+17.69,15.64+d,13.83+d,lo+.018,hi+.017,m,1,28)
   }
   box(x,z-11.07,26.2,.9,crown+.1,roof-.38,23,1)
   for(const dx of [-13.23,-8.55,-5.63,0,5.63,8.55,13.23]){
     box(x+dx,z-11.26,.73,1.13,crown+.43,roof-.17,25)
   }
   for(const s of [-1,1]){
     box(x+s*15.43,z-4.5,.24,4,crown+.38,roof-.42,23)
     box(x+s*7.87,z+15.6,.19,5.27,crown+.38,roof-.42,23)
   }
   box(x,z+24.65,10,.3,crown+.49,roof-.25,23)
   const peak=[x,roof+3.48,z-11.71]
   vertex([x+7,roof+.41,z-11.71],1,0,25,0);vertex([x-7,roof+.41,z-11.71],0,0,25,0);vertex(peak,.5,1,25,0)
   box(x,z,11.4,10.1,roof+.94,roof+3.29,25)
   round(x,z,roof+3.28,4.39,1.87,4.39,25)
   round(x,z,roof+5.15,4.6,.43,4.08,26)
   let r=4.08,y=roof+5.58
   for(let j=1;j<=5;j++){
     const t=Math.PI*j/10,R=4.08*Math.cos(t),Y=roof+5.58+3.87*Math.sin(t)
     round(x,z,y,r,Y-y,R,27)
     r=R;y=Y
   }
   round(x,z,y-.13,.138,2.48,.078,26,6)
 }
 for(const [j,e] of rows.entries()){
   if(!e)continue
   edge=e;seed=seeds[j]+.11
   const x=167.2-3.54*j,z=154+72.56*j
   tower(x-23.46,z+14.32,j?22:15)
   seed+=.34
   tower(x+27.23,z+14.47,j?22:15)
   // Retail arcade at Huanghe Road. No current tenant is inferred from old signs.
   box(x,z-.47,93.69,1.62,4,4.52,26)
   box(x,z-.73,94.81,2.31,9.57,10.15,25)
   box(x,z-.8,94.36,2.4,10.15,10.76,27)
   for(let k=0;k<=18;k++){
     const u=x-46.1+k*5.12
     round(u,z-.9,4.5,.46,4.98,.389,25,8)
     round(u,z-.9,9.47,.41,.18,.64,25,8)
   }
   for(const d of [-41.9,0,41.9]){
     box(x+d,z-.22,8.24,3.46,10.73,12.69,29)
     box(x+d,z-.22,8.56,3.86,12.69,13.06,25)
   }
 }
 // Replace procedural roof geometry for these parcels in the existing batch.
 // mapRoof consumes unindexed triangles, including those of every other block.
 const g=detail?.geometry||new blocks.geometry.constructor()
 const attrs=detail?.geometry.attributes
 const keep=[]
 if(attrs)for(let n=0;n<attrs.position.count;n+=3)if(!seeds.includes(attrs.sectionPlan.getX(n)))keep.push(n)
 for(const key of Object.keys(data)){
   const a=base[key],k=3*a.itemSize,add=data[key]
   const out=new Float32Array(keep.length*k+add.length)
   if(attrs){
     const src=attrs[key].array
     let at=0
     for(const n of keep)for(let j=0;j<k;j++)out[at++]=src[n*a.itemSize+j]
   }
   out.set(add,keep.length*k)
   g.setAttribute(key,new a.constructor(out,a.itemSize))
 }
 g.deleteAttribute('normal')
 g.computeVertexNormals();g.computeBoundingSphere()
 if(!detail){
   const mesh=new blocks.constructor(g,mat)
   mesh.name='黄河路 · 香榭丽苑'
   mesh.customDepthMaterial=blocks.customDepthMaterial;mesh.castShadow=mesh.receiveShadow=true
   city.add(mesh)
 }
 mapRoof(1,g.attributes.position.array)
}


// Garden axis. Hollow, fluted lanterns are visible from both directions.
// https://map.hit.edu.cn/upload/photos/202306051427381824013979.jpg
// https://www.sohu.com/a/904432485_121106822
// The red lectern is still in the 2026-10-29 shot at 00:12.6.
// https://tv.hit.edu.cn/2026/1029/c32a2230/page.htm
// https://news.hit.edu.cn/2022/0602/c1510a231334/page.htm
export function garden51(T,root){
 const old=root.children.find(o=>o.userData.label==='花园雕塑')
 const g=old?.geometry
 if(!g?.index||old.userData.lamps51)return
 old.userData.lamps51=true
 const p=g.attributes.position,faces=g.index.array
 const post=j=>Math.abs(Math.abs(p.getX(j)+4)-3.91)<.21&&
    Math.min(Math.abs(p.getZ(j)+103.83),Math.abs(p.getZ(j)+129.41))<.17
 let end=0
 for(let j=0;j<faces.length;j+=3){
   if(post(faces[j])&&post(faces[j+1])&&post(faces[j+2]))continue
   faces[end++]=faces[j];faces[end++]=faces[j+1];faces[end++]=faces[j+2]
 }
 g.setIndex(new T.BufferAttribute(faces.slice(0,end),1))
 // Preserve shared meshes; square off the privet canopy only in the four
 // clipped beds. Both the opaque centre and leaf instances follow the edit.
 for(const hedge of root.children){
   if(!hedge.isInstancedMesh||!hedge.name.startsWith('后广场绿篱'))continue
   const m=hedge.instanceMatrix.array
   for(let k=0;k<16*hedge.count;k+=16){
     const x=m[k+12],z=m[k+14]
     if(Math.abs(x+4)>20.1||Math.abs(z+116)>31)continue
     m[k+5]*=1.27+.029*Math.sin(5*x+6*z)
     m[k]*=1.044;m[k+2]*=1.044
     m[k+8]*=.94;m[k+10]*=.94
   }
   hedge.instanceMatrix.needsUpdate=true
   hedge.computeBoundingSphere()
 }
 // One small atlas, with a neutral gutter for all solid faces.
 const cvs=document.createElement('canvas')
 cvs.width=512;cvs.height=320
 const ctx=cvs.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,512,320)
 ctx.fillStyle='#ca1831';ctx.fillRect(0,0,512,261)
 ctx.fillStyle='#ffdc65';ctx.textAlign='center'
 ctx.font='bold 31px CampusSong,CampusSans,"Songti SC","SimSun",serif'
 ctx.fillText('红色校园行  见学微党课',256,70,437)
 ctx.fillRect(43,84,426,3)
 ctx.font='900 62px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
 ctx.fillText('重器之志',256,141)
 ctx.fillRect(110,151,292,4)
 ctx.beginPath()
 ctx.moveTo(62,199);ctx.bezierCurveTo(230,247,283,155,448,193)
 ctx.lineTo(423,203);ctx.lineTo(448,225)
 ctx.bezierCurveTo(295,186,243,263,62,225)
 ctx.lineTo(93,215);ctx.fill()
 const map=new T.CanvasTexture(cvs)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const xyz=[],cols=[],indices=[],uv=[],c=new T.Color()
 const boxGeo=new T.BoxGeometry(1,1,1)
 const shape=boxGeo.attributes.position
 function box(x,y,z,w,h,d,tint){
   const n=xyz.length/3
   c.setHex(tint)
   for(let j=0;j<shape.count;j++){
     xyz.push(x+w*shape.getX(j),y+h*shape.getY(j),z+d*shape.getZ(j))
     cols.push(c.r,c.g,c.b);uv.push(.5,.077)
   }
   for(const k of boxGeo.index.array)indices.push(n+k)
 }
 for(const z of [-103.83,-129.41])for(const x of [-7.91,-.09]){
   const iron=0x4b5059
   box(x,1.017,z,.302,2.034,.216,iron)
   box(x,2.778,z,.308,.114,.219,iron)
   box(x,3.187,z,.257,.71,.158,0xc8c7bc)
   box(x,3.578,z,.317,.067,.228,iron)
   for(const s of [-1,1]){
     box(x+s*.141,2.805,z,.042,1.51,.22,iron)
     for(let j=-1;j<=1;j++)box(x+j*.063,3.178,z+s*.102,.028,.754,.042,iron)
     for(let j=-3;j<=3;j++)box(x+j*.039,1.106,z+s*.113,.017,1.817,.018,0x686c72)
   }
 }
 const x=-8.58,z=-100.53
 box(x,.05,z,1.22,.1,.703,0xc28a27)
 box(x,.152,z,1.112,.116,.591,0xf4b73a)
 box(x,.317,z,.971,.221,.514,0x9f1021)
 // Swept sheet with two bent returns. Both faces are closed at the ends.
 const rail=(u,v,rear)=>[x+(u-.5)*(1-.047*Math.sin(v*Math.PI)),
   .424+v*(.475+.03*Math.cos(6.3*u))-.044*rear,
   z+.281-.55*v-.067*Math.sin(v*3.14159)-.033*rear]
 function panel(a,b,c,d,tex){
   const start=xyz.length/3
   for(const q of [a,b,c,d]){
     xyz.push(...q)
     if(tex)cols.push(1,1,1)
     else cols.push(.37,.006,.018)
   }
   if(tex)uv.push(...tex)
   else uv.push(.5,.077,.5,.077,.5,.077,.5,.077)
   indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 for(let j=0;j<8;j++)for(let k=0;k<8;k++){
   const a=j/8,b=(j+1)/8,h=k/8,t=(k+1)/8
   const A=rail(a,h,0),B=rail(b,h,0),C=rail(b,t,0),D=rail(a,t,0)
   const E=rail(a,h,1),F=rail(b,h,1),G=rail(b,t,1),H=rail(a,t,1)
   const T0=.206+.78*h,T1=.206+.78*t
   panel(A,B,C,D,[a,T0,b,T0,b,T1,a,T1]);panel(E,H,G,F)
   if(!j)panel(E,A,D,H)
   if(j===7)panel(B,F,G,C)
   if(!k)panel(A,E,F,B)
   if(k===7)panel(D,C,G,H)
 }
 const mesh=new T.BufferGeometry()
 for(const [key,data,size] of [['position',xyz,3],['uv',uv,2],['color',cols,3]])mesh.setAttribute(key,new T.Float32BufferAttribute(data,size))
 mesh.setIndex(indices);mesh.computeVertexNormals()
 const o=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,map,roughness:.58,metalness:.09,side:T.DoubleSide}))
 o.name='二校区花园 · 透空格栅灯与重器之志见学点'
 o.receiveShadow=true;o.castShadow=true;old.add(o)
}
