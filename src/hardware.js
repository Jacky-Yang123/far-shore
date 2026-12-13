import * as T from 'three'
import {M,box,round,face,PI,tau,group,v,mesh,rod,cyl,cos,sin,paint,decal,canvas,batch,flat,clamp} from './art.js'
const H=PI*.5
const etchCache=new Map()
export function engrave(p,t,x,y,z,w,h,color='#cdc8b7',bg='',angle=0){
 const key=t+'|'+color+'|'+bg
 if(!etchCache.has(key)){
   const tex=decal(t,color,bg,Math.min(1024,Math.max(128,Math.round(52*w/h))),56,600)
   tex.alphaTest=.103;tex.toneMapped=false;tex.color.multiplyScalar(.58)
   etchCache.set(key,tex)
 }
 return face(p,etchCache.get(key),x,y,z,w,h,0,0,angle)
}
export function screw(p,x,y,z,r=.007,dark=false){
 cyl(p,M.black,x,y,z,r*1.28,r*.36,12,H)
 cyl(p,dark?M.strut:M.iron,x,y,z+r*.23,r,r*.31,12,H,0,.83)
 cyl(p,M.carbon,x,y,z+r*.399,r*.47,r*.036,6,H)
}
export function rotary(p,x,y,z,r=.017,ix=0,paint=M.dark){
 cyl(p,M.black,x,y,z,r*1.38,r*.21,24,H)
 cyl(p,M.iron,x,y,z+r*.41,r*1.12,r*.56,24,H)
 cyl(p,paint,x,y,z+r*1.01,r,r*1.24,24,H,0,.93)
 for(let a=0;a<14;a++){
  let k=a*tau/14
  box(p,M.rubber,x+cos(k)*r*.971,y+sin(k)*r*.971,z+r*1.05,r*.098,r*.14,r*.98,0,0,k)
 }
 cyl(p,M.strut,x,y,z+r*1.621,r*.823,r*.079,24,H)
 let k=ix*.56
 box(p,M.white,x+sin(k)*r*.47,y+cos(k)*r*.47,z+r*1.67,r*.128,r*.828,r*.092,0,0,-k)
}
const labels=['ENG','PFD','NAV','ECS']
export function bezel(a,id,display){
 round(a,M.dark,0,-.004,-.075,.731,.482,.128,.026)
 round(a,M.strut,0,0,-.038,.722,.48,.098,.021)
 round(a,M.carbon,0,0,-.012,.71,.468,.062,.016)
 round(a,M.dark,0,.012,.016,.615,.393,.026,.009)
 round(a,M.black,0,.012,.025,.603,.377,.014,.006)
 face(a,display,0,.012,.033,.585,.358)
 for(let j of [-1,1]){
  box(a,M.strut,.299*j,.012,.032,.0026,.37,.002)
  box(a,M.iron,0,.012+j*.185,.031,.594,.0014,.003)
  for(let k of [-1,1])screw(a,j*.339,k*.214,.02,.0077,true)
  for(let k=0;k<6;k++){
   let y=.151-.056*k,x=.327*j
   round(a,M.black,x,y,.022,.039,.044,.013,.005)
   round(a,M.strut,x,y,.032,.034,.038,.021,.006)
   engrave(a,(j<0?'L':'R')+(1+k),x,y+.001,.0431,.026,.011,'#e1dbd1')
   box(a,(k+id+j)%4===0?M.cyan:M.iron,x-j*.021,y,.029,.003,.011,.006)
  }
  rotary(a,.313*j,-.191,.025,.015,j)
 }
 for(let i=0;i<9;i++){
  let x=(i-4)*.0615
  round(a,M.black,x,-.204,.022,.059,.04,.012,.004)
  round(a,M.dark,x,-.204,.031,.054,.036,.018,.005)
  engrave(a,['SYS','ENG','PFD','NAV','ECS','MSG','CHG','ACK','BRT'][i],x,-.205,.0405,.043,.013)
  if(i===id+1)box(a,M.cyan,x,-.181,.023,.024,.0017,.002)
 }
 engrave(a,'FS   /   MFD   '+('0'+(1+id)), -.23,.218,.0205,.124,.012,'#8f9391')
 engrave(a,'DS · 07   '+labels[id]+'    '+['A','B','C','D'][id],.23,.218,.0205,.121,.012,'#a2a396')
 for(let i=-5;i<=5;i++){
  box(a,M.black,i*.024,.219,.02,.018,.004,.003)
  box(a,i===0?M.cyan:M.iron,i*.024,.219,.022,.013,.002,.002)
 }
}
