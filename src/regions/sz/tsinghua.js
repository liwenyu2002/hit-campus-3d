import {S,frame,wing,link,avenue,monument,chalk,zinc,glass,iron,purple} from './precinct.js'
import {field} from './sport.js'

// Proportions from the lake and courtyard photographs. Dimensions beyond
// the visible bays are estimates. One continuous podium carries the core,
// recessed atrium and projecting east window wall.
function information(k){
  const f=frame(k,261,201,-58),{box,part,pane,sign}=f
  const ivory='#e1e3df',liner='#9eabae',seal='#33444d',slate='#445661'
  const pitch=4.12,bottom=6.04,podium=bottom+pitch*6,roof=podium+12*pitch,cap=roof+6.85
  f.pave(0,0,45.1,45.1,'#a8a9a2',.116)
  part(0,3,-.25,36,6,34.2,slate,4)
  pane(0,3,16.98,35.8,5.67,22,2,0,.98,.963)
  for(const s of [-1,1]){
    pane(18.14*s,3,-.25,33.96,5.64,20,2,s*Math.PI/2,.965,.953)
    for(let i=0;i<7;i++){
      f.post(-18+i*6,s*19.52,6,.42,ivory)
      if(i&&i!==6)f.post(s*19.54,-18+i*6,6,.4,ivory)
    }
  }
  // Each facade uses metres along the wall and positive depth outwards.
  function screen(x,z,yaw,w,bays,y,floors,crown,inset){
    const c=Math.cos(yaw),s=Math.sin(yaw),bay=w/bays,H=floors*pitch
    const slab=(a,h,b,W,t,d,col,finish=3)=>box(x+c*a+s*b,h,z-s*a+c*b,W,t,d,col,finish,yaw)
    const lights=(a,h,b,W,t,n,m,wr,hr,col)=>pane(x+c*a+s*b,h,z-s*a+c*b,W,t,n,m,yaw,wr,hr,col)
    lights(0,y+H/2+.24,.095,w,H,bays,floors,.93,.707,'#273b48')
    for(let i=0;i<=floors;i++){
      if(!i&&crown)continue
      const group=i%3===0,level=y+i*pitch
      slab(0,level,.31,w+.16,group?1.14:.78,group?.91:.64,group?ivory:'#c1ccce')
      slab(0,level+(group?.581:.403),.39,w+.13,.066,group?.88:.63,liner,9)
      slab(0,level-(group?.59:.42),.28,w,.073,.51,seal,9)
    }
    const full=H+(crown?cap-roof:0)
    for(let i=0;i<=bays;i++){
      const u=(i-bays/2)*bay
      const end=i===0||i===bays
      slab(u,y+full/2,.515,end?.44:.324,full,.965,ivory)
      slab(u-.014,y+full/2,1.016,end?.384:.273,full,.063,'#f1f0eb')
    }
    if(crown){
      slab(0,cap-.215,.36,w+.58,.46,1.54,ivory)
      slab(0,cap+.034,.39,w+.74,.076,1.59,liner,9)
      slab(0,roof+.62,.43,w+.39,.216,1.22,liner,9)
    }
    if(inset){
      const [i,j,n]=inset,W=bay*n,u=(i+n/2-bays/2)*bay,h=y+(j+1.5)*pitch
      slab(u,h,1.08,W+.72,pitch*3+.6,.49,ivory)
      slab(u,h,1.365,W+.06,pitch*3,.173,'#20425a',9)
      lights(u,h,1.52,W-.09,3*pitch-.32,4,3,.966,.97,'#286397')
      for(const q of [-1,1])slab(u+q*(W/2+.19),h,1.47,.28,pitch*3+.5,.4,ivory)
    }
  }
  part(0,(bottom+podium)/2,0,40.86,podium-bottom,40.8,slate,9)
  box(0,bottom-.37,0,43.2,.56,43.25,liner,4)
  screen(0,20.4,0,40.86,28,bottom,6,false,[16,3,4])
  for(const s of [-1,1])screen(20.43*s,0,Math.PI*s/2,40.78,27,bottom,6,false)
  screen(0,-20.4,Math.PI,40.86,28,bottom,6,false)

  // White shear wall, a full-height slot with bridge landings, and the
  // narrower projecting wing. Top ribs are open to the sky above the roof.
  part(0,(podium+roof)/2,-2.14,40.86,roof-podium,36.52,slate,9)
  part(-15.53,(podium+cap)/2,18.79,9.82,cap-podium,5.28,ivory,3)
  box(-15.53,podium-.47,20.99,10.38,.83,2.38,'#a4aaa9',4)
  for(let i=1;i<13;i++)box(-15.53,podium+i*pitch,21.445,9.77,.035,.04,'#a9b0b0',9)
  for(let i=0;i<2;i++)sign('清華'[i],-15.56,cap-5.73-i*4.28,21.565,3.98,4.18,'#782267')
  part(7.5,(podium+roof)/2,18.5,25.86,roof-podium,4.77,slate,9)
  screen(7.5,20.885,0,25.84,18,podium,12,true)
  screen(-20.43,-2.14,-Math.PI/2,36.46,27,podium,12,true,[17,9,3])
  screen(20.43,.2,Math.PI/2,41.1,27,podium,12,true)
  screen(0,-20.4,Math.PI,40.85,27,podium,12,true)
  pane(-8.02,(roof+podium)/2,16.24,5.17,roof-podium,4,12,0,.969,.949,'#225272')
  for(const level of [podium+1.42,podium+pitch*6,roof-.18]){
    box(-8.02,level,18.36,5.29,.35,4.43,liner,9)
    box(-8.02,level+.76,20.51,5.21,1.16,.155,'#48728b',10)
    box(-8.02,level+1.38,20.52,5.22,.079,.17,iron,9)
  }
  box(0,roof+.12,-1,40.7,.26,38.81,liner,4)
  box(.6,roof+2.71,-4,23.2,5.07,16.84,'#bdc4c0',3)
  box(.6,roof+5.33,-4,23.78,.26,17.33,ivory)
  for(let i=0;i<5;i++){
    box(3.88*i-7.5,roof+1.16,9.61,2.74,2.09,3.38,'#848d8f',9)
    for(let j=0;j<7;j++)box(3.88*i-7.5,roof+.4+j*.234,11.35,2.45,.082,.14,iron,9)
  }
  // Stainless steel canopy with a recessed stair and glazed vestibule.
  box(4,5.08,20.25,18.49,.42,7.53,liner,9)
  box(4,4.82,20.25,18.1,.14,7.36,seal,9)
  for(const q of [-1,1]){
    f.post(4+q*7.61,23.31,5,.175,zinc)
    box(4+q*7.02,2.44,18.97,.23,4.61,4.11,iron,9)
  }
  sign('信 息 大 楼',4,4.42,21.52,5.3,.73,'#f1e9d3','#374451')
  for(let i=0;i<3;i++)f.pave(4,23.46-i*.49,13.8,.51,'#a8a7a5',.14+i*.119)
  f.pave(4,19.71,13.8,4.97,'#bebab5',.384)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=4+s*(1.21+2.31*i)
    box(u,2.14,21.3,2.19,3.45,.17,iron,9)
    pane(u,2.14,21.46,2.1,3.31,2,1,0,.967,.981)
    for(const l of [-1,1])box(u+.207*l,1.65,21.58,.037,.85,.07,zinc,9)
  }
}

function ocean(k){
  const f=frame(k,473,243,33)
  const {box,part,pane,sign}=f
  part(0,29.9,0,50,59.8,20,'#508098',10)
  for(const s of [-1,1]){
    pane(0,30,10.1*s,49,59.5,17,14,s===1?0:Math.PI,.95,.93)
    for(let i=1;i<=14;i++){
      const deep=i===3||i===7||i===11
      box(0,4.27*i,s*10.86,51.32,.37,deep?4.7:2.17,chalk,4)
      if(deep){
        box(0,4.27*i+.82,s*13.11,51,1.35,.17,'#508ba6',10)
        box(0,4.27*i+1.52,s*13.11,51.2,.09,.19,iron,9)
      }
    }
    box(s*25.18,30,0,.68,60,21.64,chalk)
    // The circles are actual inset disks with slim metal surrounds.
    for(let i=0;i<12;i++)for(const v of [-6.6,-2.2,2.2,6.6]){
      if(i%3===0&&v===-2.2)continue
      const u=s*25.58,y=6.9+i*4.29
      f.beam([u-.13*s,y,v],[u+.04*s,y,v],1.29,zinc,20)
      f.beam([u,y,v],[u+.08*s,y,v],1.105,glass,20)
    }
  }
  box(0,60.21,0,52.4,.74,24.3,chalk)
  box(1,61.9,-1,29,2.84,11,zinc,9)
  sign('海洋大楼',0,9.82,12.32,10.2,1.56,purple,chalk)
}

// A continuous open canopy follows the bend of the academic promenade.
// There is no collision box across the pedestrian path.
function walk(k){
  const route=[[241,176],[313,176],[385,218],[443,251],[488,277]]
  avenue(k,route,8.3,true)
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[X,Z]=route[i]
    const len=S*Math.hypot(X-x,Z-z)
    const f=frame(k,(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)*180/Math.PI)
    f.box(0,4.93,0,len-.08,.21,6.9,'#b2c7ca',10)
    const bays=Math.ceil(len/6.4)
    for(const s of [-1,1]){
      f.box(0,4.83,3.59*s,len,.46,.39,chalk)
      for(let j=0;j<bays;j++){
        const u=(j/bays-.5)*len
        f.post(u,3*s,4.9,.15,'#afbbbc')
        f.beam([u,3.8,3*s],[u,4.79,1.21*s],.09,iron)
        f.box(u,4.74,1.58*s,.18,.27,3.46,chalk)
      }
    }
  }
}

export function tsinghua(k){
  information(k);ocean(k)
  // Three linked segments turn from the waterfront to the central grove.
  for(const [label,x,z,w,d,a,n] of [
    ['C1',343,324,31,14,0,5],['C2',366,311,26,14,-45,5],['C3',383,285,32,14,90,5],
    ['A',453,310,26,13,44,5],['B',440,277,28,13,90,5],['',444,263,12,10,-45,5],
    ['D',438,222,31,11,30,5],['E',398,237,34,13,31,5],
    ['F',393,196,35,11,30,6],['H',354,211,33,12,32,5],['J',344,168,45,14,26,6],
    ['K',302,187,19,10,0,4],['Q',329,195,18,10,23,4]
  ])wing(frame(k,x,z,a),0,0,w*S,d*S,n,'white',label)
  const l=frame(k,286,154)
  for(const s of [-1,1])wing(l,0,s*15.3,48,15,4,'white',s===1?'L':'')
  l.part(0,9,0,11,14,18,glass,10)
  for(const args of [[349,324,362,314],[375,302,383,297],[440,289,450,307],[334,188,340,175],[368,211,383,202]])link(k,...args)
  for(const [i,x,z] of [[1,230,232],[2,193,212],[3,180,189],[4,191,155],[5,225,139]]){
    const f=frame(k,x,z)
    wing(f,0,0,29,15.2,11,'home','荷园 '+i,0,3.23)
    for(const s of [-1,1]){
      f.part(0,17.55,s*10.9,11.36,35.1,6.57,'#dad0ba',3)
      f.pane(0,18,14.32*s,10,31.5,4,10,s===1?0:Math.PI,.73,.64)
    }
  }
  wing(frame(k,210,179),0,0,53,35,3,'white','荷园一食堂')
  wing(frame(k,218,158),0,0,27,29,3,'white','社康中心')
  wing(frame(k,214,225),0,0,31,28,3,'white','荷园二食堂')
  field(k,204,294,267,315,'清华大学',purple)
  for(const p of [
    [[242,128],[308,127],[443,205],[493,237],[496,288],[447,341],[241,341],[242,128]],
    [[242,242],[232,244],[232,347],[172,347],[163,327],[163,208],[167,161],[181,137],[242,128]],
    [[242,216],[277,216],[277,182],[278,130]],[[242,280],[276,280]],
    [[392,341],[392,310],[399,292],[403,254],[409,245]]
  ])avenue(k,p)
  for(const p of [
    [[277,196],[311,199],[365,226],[398,255],[386,263],[368,267],[366,283],[340,306],[278,306],[277,196]],
    [[249,225],[266,224],[278,226],[293,232]],
    [[194,135],[206,152],[205,164]],[[279,263],[286,272],[298,282],[310,289],[324,292],[340,306]],
    [[278,259],[245,259]],[[324,340],[324,308]],[[458,326],[478,286],[482,272]]
  ])avenue(k,p,4.1,true)
  walk(k)
  monument(frame(k,398,335),'清华大学深圳国际研究生院','TSINGHUA SHENZHEN INTERNATIONAL GRADUATE SCHOOL',purple)
  // Tree-shaped solar collectors on the lawn by the water.
  for(let i=0;i<7;i++){
    const f=frame(k,349+2.01*i,298-2.18*i,-42)
    f.post(0,0,4.1,.11)
    for(const s of [-1,1]){
      f.beam([0,2.6,0],[0,4.34,1.56*s],.088,chalk)
      f.box(0,4.45,1.36*s,4.27,.13,2.42,chalk)
      for(const u of [-1.57,-.52,.52,1.57])f.box(u,4.539,1.36*s,.97,.039,2.26,'#49647b',10)
    }
  }
}
