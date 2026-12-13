import * as T from 'three'
import {M,group,PI,box,cyl,round,rod,sphere,face,mesh,flat,sin,cos,rng,paint,light,v} from './art.js'
import {maps,finish} from './surfaces.js'
import {transfer,stencil} from './stencil.js'
import {pipe} from './machinery.js'
const H=PI/2
export const factory=finish(0xb8bdc2,.41,.58,maps.gantry,'HANGAR')
export const kiln=finish(0xadaca7,.083,.78,maps.kiln,'CEMENT')
export const runway=finish(0x969a9e,.07,.49,maps.kiln,'APRON')
const flood=flat(0xffedcd,15),clear=flat(0xe3f4ff,11)
const caution=transfer('caution-line',1024,128,({bands})=>bands(0,0,1024,128,119,'#232725','#e29724'),.012)
const code=transfer('gantry-code',960,1496,({label,rect,line,bands,frame})=>{
 const bg='#20282b',ink='#e8e1d2'
 rect(0,0,960,1496,bg)
 label('栈 湾',470,157,184,ink,'center')
 label('ZHANWAN     SPACEPORT',480,349,67,ink,'center')
 line(47,436,913,436,ink,16)
 label('07',478,867,743,ink,'center',876)
 rect(53,1216,854,92,'#df9c37')
 label('发 射 台    /    LAUNCH',474,1393,74,ink,'center')
},.237)
const terminal=transfer('transfer-bay',1792,448,({label,frame,line,bands,rect,barcode})=>{
  let f='#e6deca'
  rect(0,0,1792,448,'#25282a')
  frame(14,14,1764,420,f,7)
  rect(18,22,350,402,'#da9941')
  label('B',201,222,358,'#21272b','center')
  label('设备转运库',426,158,158,f)
  label('SERVICE   &   LOGISTICS',433,327,84,f)
  label('16',1549,237,312,f,'center')
  bands(1367,33,375,42,56)
},.28)
const gateBoard=transfer('road-signal',1536,492,({rect,frame,label,bands,barcode})=>{
 rect(0,0,1536,492,'#222a2c')
 frame(14,14,1508,464,'#bab9ac',5)
 rect(35,38,431,415,'#eeac46')
 label('07',252,244,331,'#1a2025','center',415)
 label('栈 湾   ·   南 门',527,168,139)
 label('ZHANWAN    /    SOUTH   GATE',532,327,61)
 bands(527,392,961,48,60)
},.39)
const tag=transfer('container-tag',512,256,({label,barcode,rect,frame})=>{
 rect(0,0,512,256,'#ebe7d8')
 label('ZHANWAN   /   LC07',18,54,51,'#1f272d')
 barcode(21,111,463,45);label('MSCU   541   281   2',18,208,40,'#1f272d')
})
export function roadGate(p){
 face(p,gateBoard,0,8.086,1.052,16.47,5.28)
 box(p,M.couplings,0,2.05,1,35,3.3,.29)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   box(p,M.dark,s*(10+j*2.131),7.88,1.15,1.93,6,.51)
   box(p,factory,s*(10+j*2.131),7.88,1.436,1.72,5.74,.111)
  }
  face(p,caution,s*13.439,1.203,1.188,7.26,.73)
 }
}
export function utilityTower(g,h){
 box(g,factory,0,h*.496,-.138,6.11,h*.992,6.12)
 for(let s of [-1,1]){
  for(let d of [-1,1])for(let j=0;j<3;j++){
   let x=(2.16-.67*j)*s
   cyl(g,[M.patina,M.chrome,M.strut][j],x,.46*h,3.668*d,.256,.917*h,12)
  }
  for(let k=1;k<Math.floor(h/14);k++){
   let a=group(g,0,14*k,5.2*s)
   box(a,M.iron,0,.06,0,10.88,.41,1.99)
   for(let j=0;j<11;j++)box(a,M.patina,-5+j,1,.86*s,.073,1.58,.08)
   for(let y of [.6,1.17,1.77])box(a,M.patina,0,y,.86*s,10.61,.076,.083)
   box(a,M.dark,-4.52,3.5,.087,1.28,6.53,1.11)
   for(let j=0;j<18;j++)box(a,M.chrome,-4.52,.38+j*.327,.678*s,1.08,.049,.23)
   box(a,M.lamp,2.58,-.636,.834*s,2.56,.14,.26)
  }
 }
 for(let j=0;j<4;j++){
  let a=group(g);a.rotation.y=j*H
  box(a,M.strut,0,h-16.854,5.78,9.81,14.94,.34)
  face(a,code,0,h-16.787,5.971,9.38,14.62)
  box(a,M.iron,0,h-9.25,5.98,10.14,.47,1.9)
  box(a,M.lamp,0,h-9.55,6.718,8.7,.211,.32)
  for(let d of [-1,1])box(a,M.iron,4.9*d,h-16.62,6.035,.17,15.91,.169)
 }
}
function floodlight(parent,x,h,z,tx,ty,tz,c){
 const lamp=group(parent,x,h,z)
 lamp.lookAt(tx,ty,tz)
 box(lamp,M.iron,0,0,0,8.64,3.48,.77)
 for(let i=-3;i<=3;i++)for(let j of [-1,1]){
  box(lamp,M.ablative,i*1.176,j*.791,.489,1.115,1.498,.52)
  box(lamp,c===0xffdcaf?flood:clear,i*1.176,j*.791,.791,.999,1.267,.163)
 }
 for(let k of [-1,1]){
  box(lamp,M.dark,k*4.071,0,-.68,.34,4.34,1.131)
  rod(lamp,M.strut,[0,0,-3.642],[4*k,.21,-1.035],.253)
 }
}
// Floods and terminal architecture remain anchored to the launch site as the floating origin moves.
export const pads=[[90,51,-70,13,13,-59,0xffdcaf],[-68,63,-81,-19,13,-73,0xcfecff],[80,54,66,19,14,41,0xcfecff],[-77,48,95,-14,19,52,0xffdcaf]]
export function station(root,p){
 const r=rng(41256)
 for(let [x,h,z,tx,ty,tz,c] of pads){
  floodlight(p,x,h,z,tx,ty,tz,c)
  if(z!==-70){
   const s=Math.sign(x)
   for(let j of [-1,1]){
    rod(p,M.strut,[x+s*1.1,h-.63,z+j*1.68],[x+s*6.8,h-.63,z+j*1.68],.29,16)
    rod(p,M.iron,[x+s*1.5,h-.64,z+j*1.68],[x+s*6.6,h-4.65,z+j*1.68],.203,16)
    cyl(p,M.iron,x+s*1.64,h-.44,z+1.68*j,.54,1.74,28)
   }
   box(p,M.strut,x+s*3.81,h-.44,z,3.14,.37,4.65)
  }
  if(z===-70){
   cyl(p,M.iron,x,h*.497,z,.78,h,12)
   cyl(p,M.basalt,x,5,z,1.049,10,16)
   for(let j=0;j<8;j++)cyl(p,M.patina,x,8+5*j,z,.938,.442,12)
   round(p,factory,x,2.337,z,6.41,4.75,5.12,.27)
  }
  const lamp=new T.SpotLight(c,17400,179,.719,.82,2)
  root.add(lamp,lamp.target);lamp.position.set(x,h,z)
  lamp.target.position.set(tx,ty,tz)
  lamp.userData.apron=true
 }
 for(let s of [-1,1]){
  const hall=group(p,226*s,0,-330)
  box(hall,kiln,0,21,0,130,42,71)
  box(hall,factory,0,46,0,136,18,79)
  box(hall,M.strut,0,56,0,140,2,82)
  for(let k of [-1,0,1]){
   const a=group(hall,k*41,0,35.9)
   box(a,M.dark,0,19,0,40.7,37.84,2.51)
   box(a,M.basalt,0,16.52,1.47,35,32.68,.833)
   for(let j=0;j<23;j++)box(a,M.iron,0,1.3+j*1.377,2.076,33.61,.17,.221)
   for(let u of [-1,1]){
    box(a,kiln,u*19.4,20,1.043,3.75,40,6.71)
    box(a,M.oxide,u*19.5,14.646,4.451,1.982,29,.32)
    for(let j=0;j<14;j++)box(a,M.dark,u*19.419,1.11+j*2.14,4.692,2.18,.553,.261,0,0,.47)
   }
   box(a,M.iron,0,35.91,4,40,1.82,7)
   for(let i=-2;i<=2;i++)box(a,flood,i*6,34.69,6.93,3.53,.527,.936)
  }
  face(hall,terminal,0,46,39.716,49,12.28)
  for(let i=0;i<7;i++){
   let x=-59+i*18
   box(hall,M.dark,x,59.6,-10,14,6.37,21)
   box(hall,M.couplings,x,59.61,1,13.8,6.25,.314)
   for(let z of [-14,-6])cyl(hall,M.iron,x,63.41,z,3.869,1.52,16)
  }
 }
}

export function umbilical(arm){
 for(let d of [-1,1]){
  for(let k=0;k<4;k++){
   cyl(arm,k===3?M.patina:k===0?M.silver:M.iron,27.5,-.61-k*.342,1.42*d,.171,60.26,12,0,H)
  }
  for(let k=0;k<16;k++){
   let x=k*3.75
   box(arm,M.iron,x,-1,1.4*d,.279,2.11,.673)
   box(arm,M.patina,x,.953,d*2.21,.116,1.986,.084)
   box(arm,M.lamp,x,.21,d*2.327,.672,.094,.149)
   if(k%3===0)box(arm,M.couplings,x,1.359,d*2.03,3.47,2.211,.11)
  }
  for(let h of [1.054,1.858])box(arm,M.patina,27.48,h,d*2.26,60.22,.089,.092)
  pipe(arm,M.black,[[0,3,1.98*d],[6,1.81,1.98*d],[12,1.044,1.98*d],[24,2.468,2*d],[41,1.214,2*d],[50,2.81,2*d],[57,2.697,1.84*d]],.111,38)
 }
 let a=group(arm,55,.622,0)
 round(a,M.hullWarm,0,1,0,6.116,4.69,5.75,.28)
 for(let s of [-1,1]){
  box(a,M.couplings,0,.83,2.904*s,5.67,3.81,.18)
  face(a,caution,0,2.72,3.05*s,5.502,.489,0,s<0?PI:0)
  box(a,M.lamp,1.93,.648,s*3.042,.137,2.57,.174)
 }
}
export function cargoBox(p,X,Z,i){
 let a=group(p,X,1.49,Z)
 a.rotation.y=i%5?0:.48
 const skin=[M.basalt,M.hullWarm,M.oxide,M.patina][i%4]
 box(a,skin,0,0,0,2.52,2.93,6.61)
 box(a,M.dark,0,1.487,0,2.68,.127,6.73)
 for(let s of [-1,1]){
  for(let j=0;j<16;j++)box(a,skin,s*1.297,.019,-2.87+j*.382,.087,2.589,.176)
  for(let d of [-1,1]){
   box(a,M.strut,1.234*d,.017,s*3.25,.267,2.949,.251)
   box(a,M.strut,.501*d,0,s*3.353,.078,2.82,.067)
  }
  face(a,tag,0,.484,3.408*s,.821,.419,0,s===1?0:PI)
 }
}
export function tractor(a){
 for(let s of [-1,1]){
  for(let j=0;j<8;j++)box(a,M.black,s*1.413,1.079,.38+j*.097,.05,.352,.059,.26)
  box(a,M.couplings,s*1.422,.928,-.418,.027,.311,.93)
  round(a,M.iron,1.411*s,1.976,-1.172,.018,.341,.429,.008)
  face(a,tag,1.459*s,1.195,1.619,.436,.238,0,H*s)
  rod(a,M.chrome,[1.482*s,.77,.612],[1.482*s,.77,-.582],.037)
  for(let k of [-1,1])rod(a,M.iron,[1.197*s,.916,.58*k],[1.49*s,.742,.58*k],.038)
  pipe(a,M.strut,[[1.327*s,2.721,-2.192],[1.463*s,2.69,-2.295],[1.475*s,1.113,-2.33],[1.203*s,.78,-2.41]],.031)
  for(let z of [-1.69,1.69]){
   cyl(a,M.strut,1.642*s,.647,z,.159,.08,16,0,H)
   cyl(a,M.patina,1.689*s,.647,z,.134,.035,16,0,H)
   cyl(a,M.iron,1.71*s,.647,z,.087,.026,10,0,H)
  }
  box(a,M.chrome,s*1.311,2.178,-1.465,.107,1.041,.068)
  rod(a,M.strut,[1.34*s,2.718,.548],[1.284*s,1.812,.692],.053)
  box(a,M.black,s*1.157,2.391,.661,.034,.128,.196)
  box(a,M.glass,s*1.61,2.354,.677,.163,.316,.075)
  for(let k=0;k<3;k++)cyl(a,M.iron,s*(.69+.244*k),2.93,.584,.112,.14,12,H)
 }
 face(a,caution,0,.69,2.878,2.118,.19)
 box(a,M.couplings,0,1.254,-2.627,1.62,.578,.119)
 cyl(a,M.dark,0,.569,2.912,.167,.44,14)
 for(let x of [-.78,-.42,.422,.78])cyl(a,M.lamp,x,2.936,.678,.087,.076,14,H)
}
