import * as T from 'three'
import {M,PI,group,box,round,cyl,rod,sphere,loft,mesh,face,paint,flat,decal,label,batch,sin,cos,min,max,rng,v,tau,clamp} from './art.js'
const H=PI/2
// Closed annular cross-sections. The lathe's local +Y axis is the exhaust axis.
function ring(p,m,y,r,w,h,taper=0){
 const profile=[[r-w,y],[r,y],[r+taper,y+h],[r-w+taper,y+h],[r-w,y]].map(a=>new T.Vector2(...a))
 return mesh(p,new T.LatheGeometry(profile,48),m)
}
function exhaust(p,x,y,z,r,burn){
 const a=group(p,x,y,z)
 a.rotation.x=H
 const alloy=paint(0x938b79,.81,.31)
 ring(a,M.strut,-2,r*1.03,r*.18,2.3,-.34)
 ring(a,M.works,.3,r*1.01,r*.14,1.44,-.05)
 ring(a,M.chrome,1.74,r*1.01,.19,.24,-.1)
 ring(a,M.dark,1.98,r*.966,.9,.91,-.37)
 ring(a,alloy,2.89,r*.921,.25,.08,-.03)
 ring(a,M.works,-.11,r*.735,.69,1.12,-.18)
 ring(a,M.iron,1.01,r*.692,.53,.32,-.06)
 ring(a,M.carbon,.01,r*.55,.63,.45)
 ring(a,burn,.54,r*.51,.144,.07)
 ring(a,burn,.21,r*.63,.094,.067)
 for(let i=0;i<36;i++){
  let f=group(a);f.rotation.y=tau*i/36
  box(f,i%6===1?M.hullWarm:i%2===1?alloy:M.iron,0,1.17,r*.989,r*.153,3.81,.136,-.075)
  box(f,M.black,0,2.04,r*.966,r*.106,1.22,.079,-.073)
  box(f,M.strut,0,1.54,r*.762,r*.14,2.27,.19,.22)
  if(i%3===0){
   cyl(f,M.chrome,0,.71,1.037*r,.109,2.52,8)
   box(f,M.iron,0,2.01,1.021*r,.37,.4,.33)
   box(f,M.amber,0,2.17,1.025*r,.32,.115,.328)
  }
  box(f,i%3?M.strut:M.iron,0,.13,.578*r,.16,.42,.119*r,0,.32)
 }
}
// Tube bundles leave their conduits and turn back into flush bulkhead glands.
export function pipe(p,m,pts,r,segments=14){
 const curve=new T.CatmullRomCurve3(pts.map(a=>v(...a)),false,'centripetal')
 mesh(p,new T.TubeGeometry(curve,segments,r,7,false),m)
}
function underside(p,s){
 for(let [z,w,h] of [[-82,6.38,4.69],[5,18.56,6.66],[95,18.56,6.66]]){
  let a=group(p,s*w,h,z);a.rotation.x=PI
  let r=z<0?3.3:5.15
  ring(a,M.strut,z<0?-.91:-1.2,r+.43,.49,z<0?1.32:1.61,-.19)
  ring(a,M.iron,.41,r+.24,.44,.35)
  ring(a,M.works,.12,r-.38,.85,.38)
  for(let i=0;i<16;i++){
   let b=group(a);b.rotation.y=tau*i/16
   box(b,M.strut,0,.56,r*.79,r*.215,.58,.56,.23)
   if(i%2===0)box(b,M.amber,0,.851,r*.79,.16,.024,.36)
  }
 }
 for(let k=0;k<25;k++){
  let z=-49+k*6.1
  let a=group(p,s*31,8.9,z)
  box(a,M.couplings,0,0,0,9.51,.65,5.9)
  for(let i=0;i<4;i++){
   let x=(i-1.5)*1.6
   cyl(a,i===2?M.iron:M.dark,x,-.52,0,.28,6.13,10,H)
   box(a,M.strut,x,-.71,-2.69,.71,.31,.52)
  }
  box(a,k%5===3?M.amber:M.strut,0,-.11,-2.71,10.62,1.59,.46)
 }
}
function forebody(p,s){
 // Shoulder armour, the exposed scan heads and bevelled chined bow.
 let rot=H*s
 loft(p,M.strut,[[-138.8,s*6,9.62,2.47,2.17],[-130,s*9.9,10.05,4.6,4.91],[-110,s*13.42,11.11,6.2,7.8],[-100,s*14,11.67,4.5,7.1]])
 loft(p,M.works,[[-136.2,s*9.3,10.6,1.9,1.71],[-123,s*15.4,11.15,1.61,3.17],[-109.6,s*16.69,11.64,1.35,4.1],[-103,s*16.85,11.1,1.3,3.41]])
 for(let j of [-1,1]){
  loft(p,j<0?M.strut:M.hullWarm,[[-136.3,s*8.5,10.38+j*.91,3.9,.58],[-123,s*14.2,11.13+j*1.76,5.07,.83],[-109,s*15.8,11.6+j*2.17,3.98,1.29],[-102,s*15.86,11.1+j*2.26,3.39,1.16]])
 }
 for(let i=0;i<14;i++){
  let z=-133+2.16*i
  let x=z<-123?11.9+(z+133)*.454:16.44+(z+123)*.071
  let a=group(p,s*x,10.8+(z+133)*.035,z)
  a.rotation.y=s*(z<-123?.44:.072)
  box(a,M.iron,.22*s,0,0,.53,1.8+i*.168,.325)
  if(!(i%4))box(a,M.lamp,.51*s,.15,.15,.109,.295,.53)
 }
 for(let z of [-100,-95.3,-90.6,-85.9,-81.2,-76.5,-63.7]){
  const a=group(p,s*16.33,7.64,z)
  round(a,M.strut,0,0,0,.68,3.24,4.58,.125)
  box(a,M.works,s*.336,.04,0,.22,2.79,4.27)
  round(a,M.shell,s*.46,.24,-.77,.31,2.2,2.65,.15)
  for(let j=0;j<3;j++){
   cyl(a,j===1?M.chrome:M.iron,s*.52,-.18,.84+j*.39,.115,1.87,10)
   cyl(a,M.black,s*.52,-.94,.84+j*.39,.135,.246,10)
  }
  box(a,M.strut,s*.65,.73,1.2,.34,.29,1.57)
  for(let h of [-1,1]){
   box(a,M.iron,s*.57,h*1.31,0,.39,.16,4.39)
   box(a,M.dark,s*.62,h*.83,-.81,.094,.137,1.69)
  }
  box(a,M.lamp,s*.73,-1.16,1.26,.046,.095,.548)
 }
 for(let j=0;j<8;j++){
  let z=-100.42+5.2*j
  for(let d of [-1,1]){
   round(p,M.dark,s*16.5,14.05,z+d*1.97,.147,1.5,.31,.04)
   for(let y of [13.52,14.41])cyl(p,M.chrome,s*16.58,y,z+d*1.97,.06,.15,8,0,H)
   box(p,M.works,s*16.56,19.51,z+d,.36,1.26,2.54)
  }
  for(let i=0;i<6;i++)box(p,M.strut,s*16.59,10.61,z-1.81+i*.7,.61,1.75,.204,-.25)
  box(p,M.iron,s*16.62,9.72,z,.52,.22,5.05)
  if(j%2===0)box(p,M.blue,s*16.91,9.68,z-1.52,.171,.117,.69)
 }
 let a=group(p,s*16.87,7.48,-69)
 for(let j of [-1,1]){
  round(a,M.strut,0,.01,j*2.407,1.283,4.11,1.374,.169)
  box(a,M.works,.66*s,.04,j*2.4,.082,3.71,1.07)
  cyl(a,M.iron,.76*s,-.33,j*2.26,.177,2.71,16)
  for(let h of [-1,0,1])cyl(a,M.amber,.76*s,-.36+h*1.05,j*2.26,.195,.087,12)
  box(a,M.lamp,s*.66,.63,1.72*j,.077,.982,.065)
  pipe(a,M.chrome,[[.27*s,1.58,j*1.93],[1.06*s,1.16,j*2.18],[1.29*s,.67,j*2.65],[1.03*s,-.71,j*2.65],[.53*s,-1.12,j*2.56]],.063)
 }
 box(a,M.carbon,.11*s,1.91,0,1.16,.629,4.61)
 box(a,M.lamp,.17*s,1.59,0,.16,.033,2.86)
 label(a,'01   /   AIRLOCK',.71*s,1.92,0,2.24,.278,rot,'#ffdd88')
 for(let i=0;i<3;i++){
  let x=3.4+i*1.25
  cyl(p,M.strut,x*s,10.22,-138.27,.59,.8,16,H)
  cyl(p,M.iron,x*s,10.22,-138.72,.48,.144,16,H)
  cyl(p,i===0?M.blue:M.glass,x*s,10.22,-138.81,.36,.081,16,H)
 }
}
function shoulders(p,s){
 let r=rng(123)
 loft(p,M.basalt,[[-61,s*19,10.8,3,3.64],[-52,s*24,12.33,9.37,7.88],[-33,s*31,14.73,14.85,14.6],[-13,s*32,15.44,17.2,16.8]])
 loft(p,M.couplings,[[-54,s*27.2,13.2,3,3.17],[-44,s*31.81,14,4.68,6.74],[-25,s*37.65,16.4,5.45,8.92],[-12,s*39,16.66,3.81,8.34]])
 for(let i=0;i<20;i++){
  let t=i/19,z=-55+t*36,x=28.13+t*13.02,y=13.54+t*3.46
  let a=group(p,s*x,y,z)
  a.rotation.y=s*.345
  let h=3.72+6.61*t
  box(a,M.iron,0,.11,0,1.185,h,.61,0,0,-s*.23)
  box(a,M.strut,-s*.69,h*.46,0,2.4,1.23,1.585)
  if(i%4===1)box(a,M.lamp,.36*s,h*.41,0,1.001,.31,.75)
 }
 for(let j=0;j<6;j++){
  let a=group(p,s*45.1,16.13,-6+j*19.11)
  box(a,M.couplings,0,0,0,1.52,5.77,18.69)
  for(let i=0;i<3;i++){
   let y=-1.69+i*.43
   cyl(a,i===2?M.iron:M.chrome,s*1.02,y,0,.17,19.27,9,H)
   for(let k of [-1,1])cyl(a,M.strut,s*1.02,y,7.55*k,.235,.56,12,H)
  }
  for(let i=0;i<9;i++){
   box(a,M.strut,.94*s,1.17,i*2.03-8.3,1.18,2.94,.48,.41)
   box(a,i===3?M.amber:M.iron,1.53*s,1.13,i*2.03-8.31,.29,1.536,.39,.41)
  }
  for(let k=0;k<4;k++)box(a,M.lamp,1.45*s,-2.28,k*4.61-6.52,.19,.231,1.31)
 }
 for(let i=0;i<28;i++){
  let z=-25+4.78*i,y=29.65+i*.18
  let g=group(p,s*22.18,y,z)
  box(g,M.works,0,0,0,5.01,1.26,4.71)
  for(let j=0;j<4;j++){
   cyl(g,j%3===0?M.iron:M.strut,s*(j-1.5)*.94,.73,0,.26,4.79,10,H)
   box(g,r()>.69?M.amber:M.iron,s*(j-1.5)*.94,.92,.76,.77,.41,.29)
  }
  if(i%3===0)box(g,M.hullWarm,0,.93,-.89,4.87,.64,1.57)
 }
}
export function machinery(outer){
 const g=group(outer)
 let burn=flat(0x97ceff,.05)
 for(let s of [-1,1]){
  forebody(g,s);underside(g,s);shoulders(g,s)
  exhaust(g,10*s,19,193.81,8.5,burn)
  exhaust(g,32*s,20,187.81,7.75,burn)
 }
 batch(g)
 return burn
}
