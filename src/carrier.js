import {M,PI,group,box,round,loft,rod,face,cyl,batch,label} from './art.js'
const H=PI/2,sides=[-1,1]
// 15 m pressurised utility shuttles in the service hangar.
function launch(p,x,y,z,id){
 const a=group(p,x,y,z),stripe=id%2?M.oxide:M.amber
 loft(a,M.ablative,[[-7.6,0,1.32,1.35,.46],[-5,0,1.21,3.4,1.24],[4.8,0,1.28,3.85,1.42],[6.4,0,1.36,3.18,1.05]])
 loft(a,M.panel,[[-7.54,0,1.59,1.34,.23],[-5,0,1.85,3.38,.87],[-2.8,0,2.08,3.92,1.52],[4.6,0,2.04,3.84,1.83],[6.72,0,1.91,3.08,1.45]])
 loft(a,M.glass,[[-5.51,0,2.12,2.6,.24],[-3.28,0,2.64,3.46,1.1],[-1.76,0,2.58,3.48,1.24]])
 loft(a,M.hullWarm,[[-2.24,0,3.1,3.39,.24],[-1.64,0,2.77,3.59,1.05],[3.7,0,2.84,3.33,.88],[5.92,0,2.51,2.97,.67]])
 for(let i=-1;i<=1;i++)rod(a,M.strut,[i*1.19,2.24,-5.52],[i*1.58,3.22,-3.2],.052)
 for(let s of sides){
  loft(a,M.shell,[[-3.5,1.77*s,1.69,.11,.22],[.76,s*2.59,1.63,2.23,.67],[5.4,s*2.78,1.68,2.53,.67],[6.6,s*2.87,1.75,1.66,.43]])
  loft(a,stripe,[[1,s*3.67,1.75,.26,.31],[4.9,s*3.89,2.38,.37,2.21],[6.51,s*3.7,2.36,.21,1.63]])
  for(const [Z,r,d,m] of [[3.78,.71,5.42,M.hullWarm],[1,.63,.34,M.iron],[.8,.51,.11,M.grid],[6.64,.65,.67,M.iron],[7.12,.54,.39,M.carbon],[7.32,.46,.025,M.grid]]){
   cyl(a,m,s*2.64,1.82,Z,r,d,16,H)
  }
  for(let i=0;i<4;i++)cyl(a,M.strut,s*2.64,1.82,5.2+i*.36,.729,.087,16,H)
  box(a,M.dark,1.953*s,2.02,-.26,.065,1.41,2.44)
  box(a,M.hullWarm,1.996*s,2.02,-.26,.067,1.29,2.32)
  box(a,stripe,2.038*s,1.74,-.26,.019,.152,2.31)
  for(let j=0;j<3;j++)round(a,M.glass,s*2.05,2.294,-.99+j*.72,.078,.419,.568,.037)
  box(a,M.iron,s*1.16,3.29,.56,.31,.1,3.96)
  box(a,M.red,3.88*s,3.49,4.88,.12,.07,.24)
  for(let j of [-4.1,3.82]){
   const X=j<0?1:2.25
   cyl(a,M.chrome,s*X,.598,j,.084,1.08)
   rod(a,M.iron,[s*X,.17,j],[s*(X-.48),.98,j-.68],.074)
   box(a,M.rubber,s*X,.092,j,.55,.18,.84)
   {
    for(let k of sides)box(a,M.amber,s*X,.083,j+.485*k,.6,.144,.144)
    rod(a,M.harness,[s*X,.43,j],[s*(X+.71),.042,j+.68],.025)
   }
  }
  {
   for(let j=0;j<13;j++)box(a,M.iron,1.936*s,1.62,1.14+j*.233,.042,.223,.102)
   label(a,'SD   /   0'+id,s*1.78,2.72,-1.58,.76,.17,s*H)
   for(let i=0;i<6;i++)box(a,M.black,s*1.5,1.675,-5.36+i*.15,.064,.089,.067)
  }
 }
 box(a,M.grid,0,3.32,1.21,1.57,.11,2.59)
 for(let i=0;i<7;i++)box(a,M.iron,0,3.413,.18+i*.34,1.6,.068,.133)
 label(a,'0'+id,0,1.43,-7.61,.72,.29,PI)
}
export function hangar(e){
 const {block,slab,sign}=e,p=group(e.c)
 e.hangar=p
 slab(p,-9,11,-54,3.96,12)
 slab(p,0,11,-10,24,76)
 box(p,M.strut,0,19.59,-10,24.4,.38,76)
 box(p,M.dark,-9,14.55,-54,4.21,.26,12)
 for(const s of sides){
  box(p,M.cream,-9+s*1.99,12.72,-54,.17,3.68,12)
  box(p,M.iron,-9+s*1.86,12.04,-54,.12,.16,12)
  for(let j=0;j<5;j++){
   const z=-59.36+j*2.58
   box(p,M.strut,-9+s*1.847,12.69,z,.21,3.49,.22)
   box(p,M.lamp,-9+s*.98,14.36,z,.14,.065,2.08)
   box(p,M.amber,-9+s*1.34,11.014,z,.071,.018,2.24)
  }
 }
 sign(p,-9,13.78,-60.25,PI,'穿梭机库  ↑')
 sign(p,-9,13.77,-47.76,0,'升降厅  ↑')
 for(const [x,w] of [[-11.5,1],[2.5,19]])box(p,M.iron,x,15.3,-48,w,8.6,.22)
 box(p,M.iron,-9,16.95,-48,4,5.1,.22)
 box(p,M.dark,0,15.3,28,24,8.6,.28)
 for(let i=0;i<19;i++)box(p,M.iron,0,11.22+i*.37,27.78,22,.326,.12)
 label(p,'07   /   TRANSFER',0,16.47,27.66,10,1.32,PI)
 for(const s of sides){
  box(p,M.dark,11.99*s,15.27,-10,.22,8.54,76)
  for(let i=0;i<12;i++){
   const z=-44.84+i*6.32
   box(p,M.iron,11.76*s,15.18,z,.41,8.38,.42)
   box(p,M.cream,11.829*s,14.96,z+2.99,.14,7.43,5.72)
   box(p,M.oxide,11.69*s,14.92,z+2.99,.15,.55,5.69)
   box(p,M.rack,11.63*s,12.75,z+2.89,.23,2.69,3.98)
   rod(p,M.strut,[s*11.54,16.92,z],[s*8.55,19.17,z],.166)
   box(p,M.strut,5.87*s,19.1,z,11.83,.44,.39)
   box(p,M.iron,s*8.34,18.66,z,.39,.44,6.33)
   for(const x of [2.36,9.33]){
    box(p,M.dark,s*x,18.73,z,.57,.26,4.8)
    box(p,i%3?M.blue:M.lamp,s*x,18.58,z,.351,.055,4.43)
   }
   for(let k=0;k<3;k++)cyl(p,k===1?M.rust:M.iron,11.39*s,15.75+k*.36,z,.135,6.33,10,H)
   box(p,M.amber,1.57*s,11.013,z,.103,.02,6.17)
   for(let k=0;k<5;k++){
    const Z=z-2.4+k*1.28
    box(p,M.strut,s*1.82,11.012,Z,.29,.02,1.22)
    cyl(p,M.chrome,s*1.82,11.027,Z,.07,.014,8)
   }
  }
  for(let j=0;j<3;j++){
   const z=-32+22*j,x=s*6.23
   launch(p,x,11.016,z,j+1+(s===1?3:0))
   block(x,z-4.63,4.12,6,11,3.8)
   block(x,z+2.89,8.16,9.46,11,4)
   for(const k of sides)box(p,M.ivory,x,11.023,z+k*8.42,8.45,.016,.071)
   label(p,'B   /   0'+(j+1+(s===1?3:0)),s*11.485,14.91,z,2.39,.377,-s*H)
   // Mobile power cart, locking casters and service cabinet.
   const cart=group(p,s*5.74,11,z+9.73)
   block(s*5.74,z+9.73,2.23,1.29,11,1.67)
   round(cart,M.oxide,0,.72,0,2.15,1.09,1.12,.083)
   box(cart,M.carbon,0,1.283,0,2.24,.095,1.15)
   for(let k of sides){
    for(let u of sides)cyl(cart,M.rubber,.8*k,.154,.43*u,.148,.11,12,0,H)
    for(let i=0;i<4;i++){
     box(cart,M.iron,0,.392+.218*i,.568*k,1.95,.198,.047)
     box(cart,M.chrome,0,.436+.218*i,.606*k,1.54,.037,.047)
    }
   }
   box(cart,M.rack,0,1.469,0,1.16,.29,.779)
  }
 }
 for(const z of [-19,8]){
  box(p,M.amber,0,17.92,z,18.5,.88,1.38)
  box(p,M.dark,0,17.44,z,18.51,.12,1.41)
  box(p,M.strut,2.4,17.13,z,2.63,.54,1.5)
  for(let k of sides)cyl(p,M.chrome,2.4+.41*k,16.11,z,.041,1.86,8)
  box(p,M.amber,2.4,15.21,z,1.18,.44,.5)
 }
 batch(p)
}
