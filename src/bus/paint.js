import * as T from 'three'

// A small shared atlas. All paint is drawn locally, including the line work
// around the planets. No photos, remote fonts or licence plate scans.
export function livery(){
 const sheet=document.createElement('canvas')
 sheet.width=2048;sheet.height=1024
 const c=sheet.getContext('2d')
 let seed=31
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(x,y,X,Y,col,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function dot(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function text(x,y,t,font,col){
  c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)
 }
 function planet(x,y,r,angle,alpha){
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha
  c.strokeStyle='#e6f6ff';c.lineWidth=2.4
  c.beginPath();c.ellipse(0,0,r*1.68,r*.34,0,0,Math.PI*2);c.stroke()
  const g=c.createRadialGradient(-r*.45,-r*.39,0,0,0,r*1.04)
  g.addColorStop(0,'#ffffff');g.addColorStop(.62,'#b7d4ee');g.addColorStop(1,'#487cbb')
  dot(0,0,r,g)
  c.save();c.clip()
  for(let i=-.93;i<1;i+=.058){
   c.beginPath();c.ellipse(0,r*i,1.4*r,.24*r,0,0,Math.PI)
   c.strokeStyle='rgba(45,92,153,'+random()*.53+')';c.lineWidth=r*.05;c.stroke()
  }
  c.restore()
  for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(0,0,r*(1.65-i*.07),r*(.34-i*.026),0,0,Math.PI)
   c.strokeStyle='#d6effa';c.lineWidth=2;c.stroke()
  }
  c.restore()
 }
 rect(0,0,2048,1024,'#ffffff')
 c.save();c.beginPath();c.rect(0,0,1700,754);c.clip()
 let g=c.createLinearGradient(0,0,0,754)
 g.addColorStop(0,'#101f35');g.addColorStop(.5,'#263f67')
 g.addColorStop(.59,'#273f74');g.addColorStop(1,'#0c204e')
 rect(0,0,1700,754,g)
 for(let i=0;i<412;i++){
  const x=random()*1700,y=random()*770,r=1+random()**4*4.8
  if(y<360&&x<600)continue
  c.globalAlpha=(.24+random()*.7)*(y<342?.46:1)
  dot(x,y,r,'#d7eaff')
  if(i%9===0){line(x-3*r,y,x+3*r,y,'#d3e7ff',1.36);line(x,y-4*r,x,y+4*r,'#fff',1.36)}
 }
 c.globalAlpha=1
 for(let j=0;j<27;j++){
  const path=new Path2D()
  path.moveTo(-20,518-j*2.68)
  path.bezierCurveTo(280,334-j*.9,425,414+j*2.1,655,326-j*1.05)
  path.bezierCurveTo(950,220-j*.47,970,699-j*2.3,1283,610-j*2.85)
  path.bezierCurveTo(1446,563-j*.1,1507,374+j*9.9,1720,392+j*9)
  c.strokeStyle='hsla('+(185+j*1.46)+',83%,'+(74-j*.99)+'%,'+(j<8?.9:.7)+')'
  c.lineWidth=j===1?4.6:2.48;c.stroke(path)
 }
 planet(1486,152,95,-.42,.93);planet(921,672,45,.63,.95)
 planet(165,509,28,-.53,.76);planet(534,639,48,-.9,.64)
 planet(885,178,32,-.28,.4);planet(1358,341,25,.5,.68)
 const school=document.querySelector('svg.schoolname path')
 if(school){
  c.save();c.fillStyle='#e5f6ff';c.translate(538,469);c.scale(.149,.149)
  c.fill(new Path2D(school.getAttribute('d')),'evenodd');c.restore()
 }else text(695,496,'哈尔滨工业大学','bold 42px CampusBrush,CampusSans,STKaiti,KaiTi,serif','#deefff')
 text(693,550,'HARBIN INSTITUTE OF TECHNOLOGY','600 15px Arial','#daeeff')
 for(const t of [502,510,525]){
  c.beginPath();c.arc(478,509,t-474,0,2*Math.PI)
  c.strokeStyle='#daeeff';c.lineWidth=t===525?4:1;c.stroke()
 }
 text(478,504,'HIT','bold 23px Georgia','#fff');text(478,524,'1920','12px Arial','#fff')
 for(let j=0;j<21;j++){
  const x=random()*1650,y=385+random()*317,l=random()*6+5
  line(x-l,y,x+l,y,'#cbe7f8',1.8);line(x,y-l*1.42,x,y+l*1.42,'#cbe7f8',2)
 }
 for(let j=0;j<6;j++)rect(0,718+j*5,1700,1.5,'#9bc5f140')
 c.restore()
 // Plate, LED destination panel, fleet emblem and rear lettering.
 rect(0,780,492,134,'#076856');rect(6,786,480,122,'#a4d8c3');rect(9,789,474,116,'#0c7462')
 text(246,851,'校园巴士 · 008','bold 68px CampusSans,CampusSong,sans-serif','#f4fff5')
 rect(516,780,836,137,'#081419')
 text(934,854,'师生优先乘车','bold 101px CampusSans,CampusSong,sans-serif','#52f8b3')
 for(let j=520;j<1352;j+=6)rect(j,780,2,137,'#061019ab')
 for(let j=782;j<917;j+=6)rect(516,j,836,2,'#061019ab')
 rect(1372,779,656,151,'#10223f')
 text(1700,834,'校园巴士','bold 82px CampusSans,CampusSong,sans-serif','#eff6ff')
 text(1700,901,'C A M P U S     S H U T T L E','bold 26px Arial','#badffc')
 rect(1720,0,328,765,'#162b4d')
 for(let j=0;j<80;j++)dot(1720+326*random(),760*random(),random()*2.4,'#b1cff9')
 planet(1957,562,47,-.8,.72)
 for(let j=0;j<12;j++){
  c.beginPath();c.moveTo(1718,646+j*5);c.bezierCurveTo(1810,495+j*2,1950,864-j*4,2050,618+j*5)
  c.strokeStyle='#268ed1';c.lineWidth=2;c.stroke()
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
