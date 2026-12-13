import {M,PI,group,box,round,rod,cyl,face,label,rng} from './art.js'
import {switchbank} from './instruments.js'
const H=PI/2,sides=[-1,1]
function cabinet(e,k,x,z,dir,count){
 const y=6+5*k,a=group(e.rooms[k],x,y,z);a.rotation.y=dir
 e.block(x,z,.97,count*1.06,y,2.9)
 box(a,M.carbon,0,1.46,0,count*1.06,2.92,.82)
 for(let i=0;i<count;i++){
  const X=(i-(count-1)/2)*1.06
  box(a,M.iron,X,1.51,.412,1.013,2.71,.078)
  face(a,M.rack,X,1.414,.464,.91,2.21)
  box(a,M.strut,X,2.675,.458,.925,.235,.039)
  box(a,i%3?M.cyan:M.led,X-.314,2.671,.484,.122,.035,.013)
  for(const s of sides){
   cyl(a,M.chrome,X+s*.461,1.589,.509,.015,1.83,8)
   for(const h of [.68,2.48])box(a,M.iron,X+s*.461,h,.484,.061,.056,.067)
  }
  for(let j=0;j<4;j++)box(a,M.dark,X,.566+.49*j,.481,.819,.018,.012)
 }
 box(a,M.blue,0,2.948,.39,count*.98,.036,.069)
}
function watch(e,x,z,side){
 const a=group(e.rooms[2],x,16,z)
 a.rotation.y=side*H
 e.block(x,z,2.66,4.49,16,2.21)
 for(const k of sides){
  round(a,M.strut,1.85*k,.53,-.43,.41,1.02,1.27,.058)
  face(a,M.grid,1.85*k,.54,.21,.318,.66)
  rod(a,M.iron,[1.76*k,.95,-.99],[1.76*k,2.33,-.99],.055)
  box(a,M.iron,1.76*k,2.32,-.819,.096,.123,.502)
 }
 round(a,M.carbon,0,1.014,-.43,4.37,.136,1.48,.047)
 box(a,M.iron,0,.28,-1,3.67,.16,.14)
 box(a,M.dark,0,2.31,-.58,3.86,.123,.318)
 box(a,M.lamp,0,2.24,-.53,3.57,.022,.102)
 for(let j=-1;j<2;j++){
  const u=1.128*j
  box(a,M.strut,u,1.57,-.86,.126,1.03,.14)
  e.inst.panel(a,u,1.62,-.695,j+1,1.66,-j*.105,-.118)
  round(a,M.iron,u,1.112,-.038,.875,.043,.317,.017)
  for(let i=-5;i<=5;i++)for(let r=0;r<4;r++)
   box(a,r===0&&i===-5?M.rust:M.black,u+i*.072,1.141,-.142+.069*r,.065,.024,.057)
 }
 for(let i of sides){
  switchbank(a,i*1.929,1.138,-.343,5,-H)
  const X=i*.94
  cyl(a,M.dark,X,.122,.87,.333,.142)
  cyl(a,M.chrome,X,.348,.87,.091,.378)
  round(a,M.wool,X,.545,.87,.698,.216,.675,.079)
  round(a,M.rubber,X,1.015,1.148,.649,.974,.161,.072,.09)
  round(a,M.wool,X,1.029,1.056,.61,.748,.155,.069,.09)
  for(let s of sides)box(a,M.iron,X+s*.195,.754,1.22,.053,.544,.062,.095)
 }
}
function mess(e){
 const p=e.rooms[1],a=group(p,-6.37,11,-72.54)
 e.block(-6.37,-72.54,5.91,3.13,11,1.49)
 for(const side of sides){
  const b=group(a,0,0,side*1.166)
  b.rotation.y=side<0?PI:0
  round(b,M.wood,0,.268,0,5.81,.516,.744,.06)
  box(b,M.iron,0,.081,.015,5.89,.077,.74)
  round(b,M.seat,0,.916,.281,5.85,1.121,.27,.083,.074)
  for(let j=-2;j<=2;j++){
   round(b,M.wool,j*1.147,.564,-.085,1.13,.223,.71,.079)
   round(b,M.wool,j*1.147,1.04,.074,1.13,.862,.26,.074,.117)
   box(b,M.wood,j*1.147,.296,.382,1.117,.277,.039)
  }
  box(b,M.iron,0,1.46,.335,5.82,.037,.17)
 }
 for(let j=-1;j<=1;j++){
  const x=j*1.91
  cyl(a,M.strut,x,.383,0,.121,.769)
  round(a,M.wood,x,.791,0,1.77,.1,.978,.045)
  round(a,M.dark,x+.15,.859,.092,.532,.053,.376,.023,0,j*.25)
  box(a,M.cream,x+.132,.889,.09,.412,.009,.288,0,j*.25)
  cyl(a,M.chrome,x-.48,.957,-.121,.093,.228)
  cyl(a,M.black,x-.48,1.072,-.121,.081,.009)
  cyl(a,M.carbon,x,3.51,0,.023,2.23)
  cyl(a,M.iron,x,2.412,0,.321,.239,20,0,0,.38)
  cyl(a,M.lamp,x,2.292,0,.283,.017)
 }
}
function pallets(e,x,z,n){
 const p=e.rooms[0],random=rng(n*630)
 e.block(x,z,2.62,2.13,6,1.72)
 const a=group(p,x,6,z)
 box(a,M.iron,0,.104,0,2.62,.191,2.13)
 for(const s of sides){
  for(const k of sides){
   const X=.622*s,Z=.464*k
   const h=.68+random()*.79
   round(a,k===s?M.hullWarm:M.iron,X,.21+h*.5,Z,1.19,h,.887,.069)
   round(a,M.dark,X,h+.256,Z,1.214,.111,.901,.027)
   for(let j of sides){
    box(a,M.harness,X+j*.382,h*.5+.27,Z,.08,h+.17,.903)
    box(a,M.chrome,X+j*.382,.55,Z+k*.468,.112,.15,.044)
   }
   box(a,M.ivory,X,h+.023,Z+k*.45,.339,.123,.014)
  }
  box(a,M.amber,s*1.26,.12,0,.068,.067,2.06)
 }
}
export function deckLife(e){
 const {rooms,block}=e
 // Keep the lift, staircase landings and the port exit connected by clear aisles.
 for(let k=0;k<3;k++){
  const p=rooms[k],y=k*5+6
  for(let s of sides){
   let a=group(p,s*3.03,y,-64.06)
   block(s*3.03,-64.06,1.44,.892,y,2.7)
   round(a,M.iron,0,1.374,0,1.37,2.74,.77,.074)
   box(a,M.dark,0,1.431,-.396,1.212,2.46,.068)
   for(let j=0;j<2;j++){
    let X=j*.587-.294
    round(a,j?M.cream:M.oxide,X,1.46,-.463,.559,2.298,.079,.029)
    face(a,M.grid,X,.587,-.509,.478,.297,0,PI)
    box(a,M.black,X+.133,1.31,-.521,.092,.412,.049)
    cyl(a,M.chrome,X+.131,1.32,-.557,.014,.315,8)
    box(a,M.carbon,X,2.309,-.512,.49,.127,.017)
    box(a,j?M.cyan:M.lamp,X+.176,2.307,-.527,.043,.042,.013)
   }
   box(a,M.iron,0,2.716,-.44,1.388,.115,.285)
   box(a,M.lamp,0,2.651,-.49,1.199,.019,.108)
   for(let i=0;i<3;i++)cyl(a,i===1?M.rust:M.iron,-.28+i*.281,k===2?3.185:3.714,0,.091,k===2?.946:1.99)
   for(const z of [-77.8,-85.3,-91.3]){
    const h=k===2?3.51:4.42
    box(p,M.strut,s*2.78,y+h-.65,z,.292,1.38,.288)
    rod(p,M.iron,[s*2.75,y+h-1.26,z],[s*1.51,y+h-.57,z],.079)
    box(p,M.iron,0,y+h-.488,z,5.8,.179,.27)
    box(p,M.lamp,0,y+h-.588,z,2.11,.039,.138)
   }
  }
 }
 watch(e,-4.19,-79.53,1)
 watch(e,5.11,-86.14,-1)
 cabinet(e,2,-14.81,-78,H,8)
 cabinet(e,2,-14.81,-88,H,6)
 cabinet(e,2,9.16,-70,-H,6)
 cabinet(e,1,14.61,-70,-H,8)
 cabinet(e,1,-14.61,-70,H,9)
 cabinet(e,0,12.93,-70,-H,8)
 mess(e)
 pallets(e,-3.41,-76.97,1);pallets(e,9.69,-76.28,2)
 pallets(e,-2.81,-90,3);pallets(e,2.77,-98.3,4)
 // Equipment spine and raised service rails alongside the watch stations.
 for(let z of [-82.87,-73.84,-68.86]){
  const a=group(rooms[2],-8.74,16,z)
  block(-8.74,z,2.33,3.28,16,2.81)
  round(a,M.carbon,0,.171,0,2.21,.323,3.14,.064)
  for(let s of sides)for(let j of [-1,0,1]){
   const b=group(a,s*.543,.347,j*.997)
   box(b,M.iron,0,1.084,0,1.04,2.17,.948)
   face(b,M.rack,.528*s,1.107,0,.906,1.982,0,s*H)
   box(b,M.oxide,0,2.184,0,1.057,.117,.956)
   box(b,M.lamp,s*.536,2.032,0,.026,.023,.622)
  }
  for(let s of sides)cyl(a,M.chrome,0,3.127,.82*s,.138,1.19)
 }
}
