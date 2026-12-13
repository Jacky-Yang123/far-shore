import {M,PI,group,rng,box,round,rod,cyl,flat,loft,face,label,decal,sphere,batch,paint,sin,cos,abs,min,max} from './art.js'
const H=PI/2
export function finishing(root){
 let p=group(root),r=rng(702),sym=[-1,1]
 let paint1=paint(0x899094,.62,.37),paint2=paint(0x545758,.55,.42)
 let serial=decal('  DS  /  07      岱 山   ','#292a27','',1024,180)
 let window=flat(0xffd4a0,1.6),cold=flat(0xdceefa,1.8)
 for(let s of sym){
  // Armoured cheeks taper towards the bridge windscreen.
  loft(p,M.hullWarm,[[-112,s*11.25,16,6,.85],[-106,s*12.36,17.35,7.25,4.32],[-99,s*12.3,17.57,7.31,5.59]])
  loft(p,M.dark,[[-109,s*8.33,16.33,1,1.2],[-104,s*9,17.86,2.38,4.21],[-93,s*9,18,3.3,4.01]])
  box(p,M.iron,s*7.79,18,-107,.46,4.2,6.1)
  box(p,M.shell,s*12,13,-105,7,8,3)
  box(p,M.shell,s*11.34,15.86,-110,6.44,.64,2.1)
  for(let j=0;j<8;j++){
   let x=s*(.7+.83*j)
   box(p,M.hullWarm,x,15.9,-111,.59,.19,1.9)
   if(j%3===0)box(p,cold,x,15.92,-112,.295,.09,.1)
  }
  // longitudinal graphite gasket and a narrow observation deck.
  if(s<0)box(p,M.black,16.28*s,17.57,-80,.28,1.9,40)
  for(let j=0;j<53;j++){
   let z=-100+j*.75
   if(s<0)box(p,r()>.39?M.glass:r()>.4?window:cold,16.44*s,17.76,z,.13,.62,.63)
   if(!(j%6)){
    box(p,M.iron,s*16.37,17.53,z,.51,1.86,.24)
    box(p,M.iron,s*16.39,19.33,z,.71,1.51,.32)
   }
  }
  box(p,M.iron,16.33*s,16.43,-80,.46,.37,40)
  box(p,M.iron,16.33*s,18.65,-80,.46,.29,40)
  box(p,M.strut,s*16.55,12.27,-82,.24,.21,42)
  for(let k=0;k<6;k++){
    let x=s*(7.75+k*.84)
    let z=-119
    box(p,k%3?M.strut:M.iron,x,14.9,z,.41,.26,10.5,-.115,s*.03)
  }
  let f=group(p,s*7.8,11.6,-126)
  f.rotation.x=-.076;f.rotation.y=-s*.34
  for(let i=0;i<7;i++){
    box(f,M.black,s*3.55,0,i*1.79,.25,1.08,1.3)
    box(f,window,s*3.78,0,i*1.79,.29,.37,.84)
  }
  for(let i=0;i<3;i++){
   let z=-87+i*9.8
   box(p,M.iron,s*10.6,22.65+(z+87)*.047,z,1.64,.23,9,-.038)
   for(let j=0;j<12;j++)box(p,M.strut,s*10.6,22.9+(z+87)*.047,z-3.9+j*.69,1.5,.28,.32,-.24)
  }
  for(let i=0;i<66;i++){
   let z=-96+i*2.86
   let h= z < -59 ? 22.26+(z+96)*.045: z< -13?23.98+(z+59)*.185:32.8+min(3.14,(z+13)*.045)
   let a=group(p,0,h,z);a.rotation.x=z<-59?-.045:z<-13?-.19:-.04
   if(i%6===1)box(a,paint2,s*8.45,.07,0,9.1,.08,.16)
   box(a,paint2,s*12.6,.12,0,.59,.17,2.91)
   if(r()<.5)box(a,M.chrome,s*12.57,.25,0,.27,.16,1.9)
   if(i<34&&i>2){
    box(a,M.dark,s*4.7,.13,0,.21,.08,2.92)
    if(r()>.61)box(a,r()>.43?M.hullWarm:paint1,s*(6+r()*3),.08,0,2.1,.21,1.78)
   }
   if(z<-45)continue
   let bx=group(p,18*s,h-1.55,z)
   box(bx,M.couplings,0,0,0,5.41,1.25,2.73)
   for(let k=0;k<5;k++)box(bx,[M.iron,M.strut,M.dark,M.chrome][~~(r()*4)],s*(k-2)*.98,r()*.93,0,.31+r()*.62,.6+r(),2.26)
   if(i%5===0)box(bx,M.led,1*s,1.27,0,.81,.19,.36)
  }
  for(let j=1;j<7;j++){
   let z=-22+j*19,x=s*44.3,y=21.4+j*.54
   let m=group(p,x,y,z)
   box(m,M.iron,0,3.65,0,.23,.24,16.5)
   box(m,M.iron,0,-3.74,0,.29,.42,16.89)
   for(let k of sym){
    box(m,M.strut,0,0,k*7.55,.41,7.5,.78)
    box(m,M.iron,.36*s,-1,k*7.55,.46,3,.46)
    for(let i=0;i<6;i++)box(m,i===1?M.amber:M.dark,.46*s,-2+i*.9,6.38*k,.28,.45,.91)
    box(m,cold,s*.51,2.9,6.43*k,.25,.24,.79)
   }
   for(let i=0;i<16;i++){
    let X=31+r()*7,D=z-8.8+r()*4
    box(p,i%4===1?M.iron:M.strut,s*X,y+7.32,D,.94,.24,.52)
   }
  }
  for(let i=0;i<28;i++){
   let z=-24+i*5.06
   rod(p,i%4===3?M.chrome:M.strut,[s*41,9.4,z-2.4],[s*45.6,17,z+1],.34)
   box(p,M.iron,s*45.33,14.53,z,1.22,2.01,2.23)
   if(i%3===1)box(p,M.blue,s*45.99,14.53,z,.14,.25,1.4)
  }
  for(let z of [-31,82]){
    let x=z<0?29:37
    cyl(p,M.iron,s*x,26,z,2.72,1.2,20)
    cyl(p,M.strut,s*x,26.7,z,1.72,.42,20)
    cyl(p,M.chrome,s*x,27.4,z,.41,1.4,10)
    sphere(p,M.lamp,s*x,28.2,z,.22)
  }
  for(let j=0;j<11;j++){
    let z=-47+j*1.16, a=group(p,s*(26.8+j*.38),16.8,z)
    box(a,M.iron,0,0,0,.69,7,.46,0,0,-s*.21)
    if(j===8)box(a,M.lamp,s*.29,.3,0,.32,2.34,.44)
  }
 }
 
 round(p,M.strut,0,13.2,-131,9,.66,4.5,.28,-.11)
 for(let j=0;j<16;j++)box(p,M.dark,-4+j*.52,13.56,-131,.21,.12,3.8,-.11)
 batch(p)
}
