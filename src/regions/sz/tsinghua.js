import {S,frame,wing,link,avenue,monument,chalk,zinc,glass,iron,purple} from './precinct.js'
import {field} from './sport.js'

// The upper floors step back from the white west core. Varying the depth
// and pitch of the two screens keeps the corner glazing visible from below.
function information(k){
  const f=frame(k,261,201),{part,box,pane,sign}=f
  f.pave(0,0,58,57)
  for(const [x,z,w,d,h] of [[-11,1.6,22,35,99.6],[11.3,-1.7,22.4,36,95.3]]){
    part(x,h/2,z,w,h,d,'#718289',9)
    for(const s of [-1,1]){
      const v=z+s*d/2
      pane(x,h*.5,v+s*.09,w-.6,h-1.6,8,22,s===1?0:Math.PI,.97,.9,'#284a67')
      for(let j=0;j<=8;j++){
        box(x+(w-.68)*(j/8-.5),h*.5,v+s*.51,.69,h,1.14,chalk,3)
      }
      for(let j=1;j<=6;j++)box(x,h*j/6-.64,v+s*.62,w+.04,1.03,1.11,chalk,4)
    }
    const s=Math.sign(x)
    pane(x+s*(w/2+.1),h/2,z-3,d-9,h-1,8,22,s*Math.PI/2,.87,.85)
    for(let i=0;i<8;i++)box(x+s*(w/2+.38),h/2,z-14.4+i*3.1,.98,h,.58,chalk,3)
    box(x,h+.43,z,w+.96,.86,d+1.6,chalk)
    box(x,h+1.67,z,12,2.38,11,zinc,9)
    box(x,h+2.9,z,13,.26,12,chalk)
  }
  part(-20.3,50,17,7.9,100,9.1,chalk,3)
  for(let i=0;i<2;i++){
    sign('清华'[i],-20.34,94-i*6.4,21.61,5.63,5.63,purple)
    sign('清华'[i],-24.31,94-i*6.4,17,5.6,5.6,purple,null,-Math.PI/2)
  }
  box(.52,49,20.04,3.8,98,1.2,'#304f68',10)
  box(2,6.43,21,24,.82,8.35,zinc,9)
  sign('信 息 大 楼',2,6.41,25.24,6.23,.7,purple)
  for(const s of [-1,1])f.post(2+s*9.5,23,6.3,.52)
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
    [[194,135],[206,152],[205,164]],[[279,263],[300,269],[324,289],[340,306]],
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
