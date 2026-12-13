import * as T from 'three'
import {worlds} from './worlds.js'
import {M,mesh,PI,v,round,rod,cyl,flat,box,label,sphere,paint,group,batch,face,canvas,rng} from './art.js'
import {switchbank,chair} from './instruments.js'
const H=PI/2
const wood=M.wood,fabric=M.wool,cool=paint(0x65767c,.45,.49)
export function quarters(env){
 let {rooms,wall,sign,strip,block,interact,panel,inst}=env,p=rooms[1],y=11
 for(let s of [-1,1]){
  wall(p,s*5.9,y,-98,23,-H*s,4.73,s===1?wood:M.white)
  wall(p,s*5.9,y,-81.51,4.25,-H*s,4.73,s===1?wood:M.white)
  wall(p,s*10.75,y,-79.35,9.51,0,4.74,M.dark)
  sign(p,s*5.9,13.66,-84.97,-s*H,s===1?'船长室  /  CABIN':'地质勘测  /  LAB')
 }
 sign(p,0,13.61,-78.6,0,'02    /    船员餐叙区')
 sign(p,0,13.61,-78.71,PI,'升降厅   ↑   /   LIFT')
 for(let z of [-87,-94,-101]){
  let x=1.65
  round(p,wood,x,11.831,z,3.84,.126,1.46,.054)
  for(let s of [-1,1]){
   cyl(p,M.chrome,x+1.35*s,11.45,z,.091,.88)
   round(p,M.strut,x,11.116,z+s*1.26,4.02,.23,.645,.042)
   round(p,wood,x,11.58,z+s*1.73,4.291,1.15,.132,.038)
   round(p,M.iron,x,12.156,z+s*1.742,4.31,.036,.147,.016)
   for(let k of [-1,1])round(p,M.chrome,x+1.76*k,11.165,z+s*1.294,.14,.33,.58,.034)
   round(p,fabric,x,11.41,z+s*1.26,4.3,.42,.73,.119)
   round(p,fabric,x,11.862,z+s*1.65,4.3,.99,.251,.103)
   for(let j=-2;j<=2;j++)round(p,fabric,x+j*.831,11.873,z+s*1.5,.804,.62,.15,.061)
  }
  block(x,z,4.33,3.55,y)
  strip(p,x,13.48,z,3.46,.241)
  for(let j of [-1,1]){
   rod(p,M.iron,[x+1.21*j,13.52,z],[x+1.21*j,15.61,z],.023)
   cyl(p,M.dark,x+.81*j,11.91,z,.156,.031)
   cyl(p,M.ivory,x+.81*j,12.028,z,.089,.186)
   cyl(p,M.black,x+.81*j,12.123,z,.076,.005)
  }
 }
 box(p,M.strut,-1.05,11.61,-86.97,.14,1.22,.21)
 panel(p,-1.13,12.32,-86.97,-H,'餐区桌灯','dining')
 for(let j=0;j<7;j++){
  let z=-89-j*2.68
  round(p,M.iron,-5.08,11.53,z,1.47,1.06,2.648,.037)
  round(p,M.cream,-5,12.081,z,1.53,.08,2.614,.03)
  for(let k of [-1,1]){
   round(p,wood,-4.347,11.579,z+k*.631,.073,.78,1.205,.028)
   box(p,M.chrome,-4.28,11.76,z+k*.63,.061,.042,.621)
   round(p,wood,-5.457,13.47,z+k*.63,.739,.76,1.236,.028)
  }
  box(p,M.lamp,-5.127,13.068,z,.051,.062,2.48)
 }
 block(-5,-97,1.85,20,y)
 // Petrology bench and slotted specimen cabinets
 for(let z of [-84,-89,-94,-99,-104]){
  round(p,M.strut,-14.64,11.562,z,1.54,1.107,4.72,.042)
  round(p,M.white,-14.57,12.131,z,1.7,.063,4.7,.026)
  for(let k=0;k<5;k++){
   let Z=z-1.76+k*.88
   round(p,M.iron,-14.98,12.747,Z,.785,1.02,.839,.023)
   box(p,M.glass,-14.562,12.76,Z,.061,.674,.713)
   box(p,M.blue,-14.518,13.12,Z,.02,.028,.7)
   for(let i=0;i<4;i++)box(p,M.cream,-13.832,11.26+i*.21,Z,.1,.177,.812)
  }
  strip(p,-13.58,14.14,z,.36,3.87,M.blue)
 }
 block(-14.65,-95,1.95,27,y)
 panel(p,-13.59,12.52,-84,H,'样本入柜','sample')
 sign(p,-14.78,13.8,-84,H,'地质样本   /   01')
 env.samples=group(env.c)
 for(let w of worlds){
  const j=w.i,g=new T.IcosahedronGeometry(1,2),pos=g.attributes.position
  for(let k=0;k<pos.count;k++){
   let x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k),r=1+.17*Math.sin(x*4+j*83)*Math.cos(y*5-z*4)+.09*Math.sin(x*19+y*7+z*8)
   pos.setXYZ(k,x*r,Math.max(-.63,y*r),z*r)
  }
  g.computeVertexNormals()
  const ore=mesh(env.samples,g,paint(w.base,.18,.69),-14.167,12.57,-89-Math.floor(j/5)*5+(j%5-2)*.88)
  ore.scale.set(.132,.154,.191);ore.rotation.y=Math.sin(4*j)
 }
 // Crew sleeping alcoves and the captain's log station
 for(let z of [-84,-91,-98,-105]){
  round(p,wood,13.41,11.38,z,3.981,.73,2.417,.084)
  round(p,M.white,13.43,11.87,z,3.86,.28,2.326,.108)
  round(p,fabric,12.92,12.029,z,2.906,.299,2.321,.131)
  round(p,M.ivory,14.785,12.111,z,.754,.315,1.759,.14)
  box(p,wood,15.328,12.33,z,.251,2.632,2.897)
  block(13.36,z,4.092,2.48,y)
  for(let i of [-1,1])box(p,M.lamp,15.126,12.527,z+i,.191,.086,.381)
  for(let i=0;i<16;i++)box(p,i%2?M.dark:cool,11.21+Math.sin(i)*.037,12.561,z+.761+i*.041,.106,3.029,.047)
  strip(p,13.49,14.13,z,3.76,.1)
 }
 for(let x of [6.95,10.15])round(p,wood,x,11.42,-80.35,.26,.84,1.2,.07)
 round(p,wood,8.55,11.86,-80.35,3.77,.158,1.26,.042)
 block(8.55,-80.35,3.83,1.43,y)
 inst.panel(p,8.55,12.28,-80.42,2,1.27,PI,-.24)
 interact('查阅航行日志',8.55,12.28,-80.55,'log',2.2)
 panel(p,7.36,12.37,-80.46,PI,'阅读灯','reading')
 wall(p,0,11,-109.22,11.07,0,4.7,wood)
}
export function hold(env){
 const {rooms,wall,sign,strip,block,interact,panel,inst}=env,p=rooms[0],y=6
 sign(p,-6.94,8.58,-69,H,'01    /    左舷气闸  →')
 sign(p,-6.96,8.58,-69,-H,'升降厅    /    舰桥  ↑')
 box(p,M.amber,-9,6.012,-69,13.91,.012,.063)
 for(let i=0;i<11;i++){
  let x=-1-i*.89
  for(let s of [-1,1])box(p,M.ivory,x,6.019,-69+.152*s,.071,.021,.36,0,s*.84)
 }
 for(let z of [-72.65,-65.45]){
  wall(p,-10.85,y,z,9.639,z<-69?0:PI,4.69,M.iron)
  for(let i=0;i<6;i++){
   let x=-6.46-i*.757
   round(p,M.dark,x,7.31,z+(z<-69?.35:-.35),.7,2.56,.559,.047)
   box(p,M.iron,x,7.35,z+(z<-69?.66:-.66),.619,2.43,.069)
   for(let j=0;j<7;j++)box(p,M.black,x,8.1+j*.039,z+(z<-69?.7:-.7),.47,.016,.011)
   box(p,M.amber,x,7.97,z+(z<-69?.7:-.7),.589,.061,.024)
  }
  block(-8.24,z,4.8,1.41,y)
 }
 for(let s of [-1,1])for(let j=0;j<5;j++){
  let z=-82-5.42*j
  for(let k=0;k<3;k++){
   let x=s*(6.3+3.58*k),m=[cool,M.amber,M.iron,M.cream][(j+k)%4]
   round(p,m,x,7.39,z,3.24,2.78,4.97,.093)
   block(x,z,3.32,5,y)
   for(let h of [0,2.62])box(p,M.dark,x,6.08+h,z,3.39,.162,5.12)
   for(let n=0;n<13;n++)box(p,m,x-1.61*s,7.33,z-2.2+n*.36,.115,2.4,.18)
   for(let n of [-1,1]){
    box(p,M.dark,x+1.573*n,7.38,z, .153,2.69,5.038)
    box(p,M.rust,x,7.39,z+n*1.61,3.49,2.91,.119)
   }
   if(!k)label(p,'FS   /   0'+(j+1),x,7.461,z+2.554,2.31,.34)
  }
 }
 for(let z=-81;z>-105;z-=6){
  for(let s of [-1,1]){box(p,M.amber,3.62*s,6.021,z,.13,.02,5.76);strip(p,3.65*s,9.5,z,.27,4.9)}
 }
 for(let i=0;i<9;i++){
  let x=-9+i*2
  cyl(p,M.iron,x,8.16,-108,.71,4,24)
  for(let y of [6.72,8.06,9.53])cyl(p,M.amber,x,y,-108,.75,.114,24)
 }
 block(0,-108,21,1.65,y)
 round(p,M.dark,0,6.51,-102.9,3.12,1.041,1.21,.077)
 inst.panel(p,0,7.349,-102.9,3,1.71)
 switchbank(p,-1.06,7.1,-102.51,7)
 block(0,-102.9,3.2,1.3,y)
 panel(p,1.05,7.35,-102.67,0,'货舱照明','cargo')
 sign(p,0,9.04,-103.06,0,'机务观察台   /   ENG')
}
