import {stern} from './stern.js'
import {liftPods,trimPods} from './lift.js'
import {dressShip,legHardware,insignia} from './aeroshell.js'
import {engines} from './optics.js'
import {machinery} from './machinery.js'
import {finishing} from './fittings.js'
import * as T from 'three'
import {M,v,min,rng,PI,tau,sin,cos,group,box,round,face,flat,paint,cyl,rod,sphere,decal,label,mesh,loft,batch,clamp} from './art.js'
import {feet} from './geology.js'
export {feet}
const H=PI/2
function engine(p,x,y,z,r){
 const a=group(p,x,y,z)
 for(const [d,w,l,m,t] of [[-11,1.26,9,M.shell,.96],[-6,1.1,2,M.black,1],[-4,1.07,2,M.iron,1],[-1,.87,5,M.strut,1.1],[1,.89,.6,M.black,1],[1.41,.76,.32,M.grid,1],[1.59,.49,.06,M.iron,1],[1.68,.42,.09,M.black,1]]){
 cyl(a,m,0,0,d,w*r,l,96,H,0,t)}
 for(let i=0;i<32;i++){
  let b=group(a);b.rotation.z=i*tau/32
  box(b,i%4===2?M.chrome:M.iron,0,r*.939,-1.5,r*.146,.32,6.7,-.08)
  box(b,M.carbon,0,r*1.082,-5,.24,.45,2.7)
  if(i%2===0)box(b,M.dark,0,r*.65,1.6,.11,r*.22,.17)
 }
}
function landingGear(p,x,z){
 let foot=group(p,x,0,z),front=z===-92
 let s=Math.sign(x)
 legHardware(foot,s,z)
 for(let j of [-1,1]){
  round(foot,M.carbon,0,.24,2.25*j,5.8,.45,4.32,.18)
  round(foot,M.iron,0,.52,2.25*j,5.45,.35,4,.16)
  for(let i of [-1,1]){
   rod(foot,M.strut,[1.8*i,.65,2.9*j],[.85*i,1.85,0],.28)
   rod(foot,M.chrome,[1.8*i,.65,2.9*j],[1.3*i,1.3,1.4*j],.304)
   cyl(foot,M.black,1.8*i,.85,2.9*j,.38,.9,16,0,H)
  }
 }
 cyl(foot,M.strut,0,1.42,0,1.15,3.5,16,0,H)
 cyl(foot,M.chrome,0,front?3.43:3.9,0,.72,front?4.1:5,24)
 for(let y of (front?[2.2,2.55,4.3,4.65,5.4]:[2.2,2.55,4.3,4.65,5.4,6.9]))cyl(foot,y===4.3?M.amber:M.iron,0,y,0,1.04,.25,20)
 cyl(foot,M.dark,0,front?5.1:6.9,0,.94,front?1.26:4.8,24)
 for(let i of [-1,1]){
  rod(foot,M.iron,[0,2.1,i],[-1.6*s,front?5.28:7.25,i*4.5],.37)
  rod(foot,M.chrome,[0,2.1,i],[-.86*s,4.89,i*2.87],.39)
  rod(foot,M.dark,[.8*s,4.8,0],[1.6*s,2.92,i*1.3],.11)
 }
 batch(foot)
 // Move each shoe as a rigid assembly. Only the exposed stroke between the
 // lower hinge and the wheel well shortens. Keep the upper anchors fixed.
 const well=front?5.73:8.4,stroke=well-1.86
 const members=foot.children.map(o=>{
  const a=o.geometry.attributes.position,amount=new Float32Array(a.count)
  for(let k=0;k<a.count;k++)amount[k]=clamp((a.getY(k)-1.67)/(well-1.67))
  a.setUsage(T.DynamicDrawUsage)
  return [a,a.array.slice(),amount]
 })
 let last=0
 foot.userData.stroke=(deployment,contact)=>{
  const u=1-deployment,y=stroke*u*u*(3-2*u)+contact
  if(Math.abs(y-last)<.0001)return
  for(const [a,rest,amount] of members){
   for(let k=0;k<a.count;k++)a.array[k*3+1]=rest[k*3+1]-y*amount[k]
   a.needsUpdate=true
  }
  foot.position.y=last=y
 }
 return foot
}
export function createShip(scene){
 let root=group(scene),outer=group(root),p=group(outer),random=rng(7531)
 scene.userData.exterior=outer
 const sym=[-1,1]
 let id=decal('07','#20242a','',512,320),hullText=decal('岱 山   /   DS – 07','#e6dfcc','',1024,128),stripes=decal('///////','#ecad42','',320,90)
 loft(p,M.shell,[[-138,0,10,14,4],[-132,0,10,23,7],[-111,0,10.6,31.8,10.7],[-105,0,10.6,32,10.7]])
 loft(p,M.ablative,[[-119,0,6.1,20,1],[-105,0,4.93,31,1.8],[-58,0,4.93,32,1.8],[-30,0,8,39,5]])
 loft(p,M.shell,[[-60,0,14.7,32,19],[-43,0,16,40,24],[-8,0,17.5,46,26],[61,0,19.1,46,28],[105,0,18.5,40,26],[123,0,18,33,21]],true)
 loft(p,M.dark,[[-109,0,19.95,16,.8],[-97,0,20.8,32,2],[-61,0,21.3,33,2.65],[-14,0,30.1,31,3],[93,0,33,28,3]])
 loft(p,M.shell,[[-108,0,20.5,15,.6],[-94,0,21.7,29,1.5],[-59,0,22.65,31,2.8],[-13,0,31,28,3.6],[68,0,34,27,4],[106,0,29,25,2]])
 loft(p,M.shell,[[-63,0,23.2,7,2],[-20,0,32.8,10,4],[29,0,36,11,6],[48,0,38,10,6],[76,0,37,12,7],[102,0,32,11,5]])
 loft(p,M.iron,[[7,0,35,5,1],[39,0,40,5,7],[57,0,40,5,6],[79,0,38,5,4]])
 for(let z=-18;z<81;z+=5.7)box(p,M.grid,0,z<36?35+(z+18)*.138:42.6,z,3,.5,4,-.12)
 for(let a of [[20,39,10],[28,41,8],[49,43,13],[55,43,9],[58,43,6],[71,41,9]]){
  let [z,y,h]=a;cyl(p,M.iron,0,y+h*.25,z,.5,h*.5,8);cyl(p,M.chrome,0,y+h*.65,z,.112,h*.7,8)
  sphere(p,M.red,0,y+h,z,.18)
 }
 // Pressure hull, actual openings line up with the traversable decks.
 for(let s of sym){
  let Y=s*H,side=s*15.98
  box(p,M.shell,side,12.95,-83,.36,6.3,46)
  box(p,M.iron,side,9.42,-83,.42,.42,46)
  if(s===1)box(p,M.shell,side,7.79,-83,.37,3.6,46)
  else{box(p,M.shell,side,7.79,-88.4,.37,3.6,35.2);box(p,M.shell,side,7.79,-63.6,.37,3.6,7.2)}
  if(s===-1)box(p,M.shell,side,18.3,-80,.37,4.6,40)
  else{
   for(let [y,h] of [[16.3,.95],[19.95,1.9]])box(p,M.shell,side,y,-80,.37,h,40)
   for(let z=-100;z<=-60;z+=4)box(p,M.iron,side,17.94,z,.47,2.4,.34)
  }
  for(let z=-103;z<-61;z+=5.2){
   box(p,M.iron,s*16.24,12.7,z,.24,5.7,.26)
   box(p,M.grid,s*16.27,10.9,z+2.57,.22,1.35,4.76)
   box(p,M.hullWarm,s*16.31,14.1,z+2.57,.34,2.88,4.74)
   box(p,M.patina,s*16.5,14.7,z+2.57,.04,.58,4.73)
  }
  // forward sensor housings
  loft(p,M.dark,[[-136,s*8,10,3,2.3],[-124,s*13.4,11.5,4,4],[-109,s*14.8,12,5,6.2],[-103,s*14.8,11,4,5]])
  for(let i=0;i<4;i++){box(p,M.blue,s*(7.3+i*.42),9.84,-136.1,.31,.44,.14)}
  for(let i=0;i<14;i++)box(p,M.iron,s*(10.42+i*.5),11,-134+i*1.75,.39,2.5,1.14,0,.28*s)
  // Outboard sponsons with recessed machinery between the pressure shell and each nacelle.
  loft(p,M.ablative,[[-55,s*20,13,8,9],[-21,s*28,17,22,18],[69,s*28,18,24,20],[117,s*27,20,17,17]])
  loft(p,M.shell,[[-53,s*24,14,7,7],[-32,s*29,17,14,15],[-18,s*32,18,17,19],[45,s*33,18,18,21],[87,s*34,19,21,24],[112,s*34,21,19,21],[122,s*32,21,17,18]])
  loft(p,M.iron,[[-31,s*34,14,3,5],[4,s*40,14,5,8],[77,s*43,16,5,9],[104,s*42,16,5,9]])
  for(let j=0;j<7;j++){
   let z=-22+j*19,x=s*(j===0?30:33.6),y=26+j*.54
   let b=group(p,x,y,z)
   b.rotation.x=-.035
   loft(b,j===2?M.oxide:j%4===1?M.hullWarm:M.shell,[[-8.94,0,0,14,3],[-7.6,0,.58,16,4.1],[7.86,0,.58,16,4.1],[9.12,0,0,14,3]])
   box(b,M.dark,0,2.72,2,9,.3,7.8)
   for(let k=0;k<9;k++)box(b,M.iron,0,2.99,-1.24+k*.84,8.7,.36,.48,.23)
   for(let u of sym){
    box(b,M.iron,u*6.4,2.69,0,.28,.19,14)
    box(b,M.lamp,u*6.4,2.83,5,.25,.14,1.55)
   }
   if(j>0){
    loft(b,j===2?M.oxide:M.panel,[[-8.92,s*8.62,-4.4,2.2,8],[-6.8,s*9.31,-4.6,3.5,10],[7.9,s*9.31,-4.6,3.5,10],[8.85,s*8.3,-4.4,2.9,8]])
    face(b,j===4?id:stripes,s*11.08,-4.4,0,j===4?9:4,j===4?5:1.2,0,Y)
   }
   for(let k=0;k<3;k++)cyl(b,k===0?M.amber:M.iron,s*(-10+k*1.05),-1,k*.01,.44,18.92,10,H)
  }
  for(let j=0;j<67;j++){
   let z=-20+j*1.88,x=24.5+random()*3
   box(p,[M.iron,M.chrome,M.dark,M.strut][j%4],x*s,26+random()*1.7,z,2+random()*3,1.4+random()*3,1.36)
   box(p,M.dark,43.4*s,16,z,2+random()*2.8,1.8+random()*4,1.46)
   if(j%4===0)box(p,j%3?M.lamp:M.red,45.35*s,16,z,.24,.24,1.25)
  }
  for(let i=0;i<29;i++){
   const z=8+i*3
   box(p,M.strut,14.1*s,34.2,z,1.2,1.15,2.6)
   box(p,M.couplings,10*s,36,z,6,.24,2.83)
   if(i%6===3)box(p,M.led,14.32*s,34.9,z,.65,.15,1.48)
  }
  loft(p,M.shell,[[50,s*34,30,3,2],[87,s*37,34,4,14],[103,s*37,38,4,20],[109,s*37,34,4,22],[116,s*36,30,4,9]])
  box(p,M.red,37*s,48.1,103,.4,.33,1.7)
  face(p,id,39.1*s,39.2,98,8,5,0,Y)
  for(let i=0;i<3;i++){
    let x=(i===0?11:32)*s,z=[-92,-5,85][i]
    let y=i===0?6:8
    for(let j=0;j<5;j++)box(p,j===2?M.amber:M.dark,x+s*3,i===0?5.28:y+.65,z-6+j*3,1.7,i===0?.97:1.9,2.2)
  }
  engine(p,10*s,19,192,8.5);engine(p,32*s,20,186,7.75)
  for(let z=-64;z<103;z+=17){
    let yy=z<-50?21.8:z<-13?23+(z+60)*.185:33+(z+13)*.025
    box(p,M.dark,s*10,yy,z,.52,1.34,12,-.04)
    box(p,M.lamp,s*10,yy+.71,z+4,.48,.15,1.03)
  }
  for(let k=0;k<50;k++)box(p,M.strut, s*16.5,11.72,-102+.81*k,.16,.39,.45)
  insignia(p,s)
 }
 face(p,id,0,3.98,-118,12,7,H)
 face(p,id,0,3.96,-91,9,5,H)
 box(p,M.patina,0,15.89,-112.3,26,.07,.71)
 for(let j=0;j<32;j++){
  let z=-51+5*j,h=z<-13?24.3+(z+52)*.19:32.8+min(3,(z+13)*.055)
  for(let s of sym)box(p,M.iron,7*s,h,z,.54,.64,4.9,z<-13?-.185:-.04)
 }
 stern(p)
 const moveFans=liftPods(p,outer);trimPods(p)
 batch(p)
 finishing(outer)
 dressShip(outer)
 const rim=machinery(outer),jets=engines(outer)
 let legs=feet.map(([x,z])=>landingGear(outer,x,z))
 const landing=flat(0xffedd5,0),shoeLamps=group(outer)
 for(let [x,z] of feet){
  const y=z===-92?3.73:6.91
  const fixture=group(shoeLamps,x,y,z-6.2)
  round(fixture,M.strut,0,.47,0,2.22,1.19,1.23,.165)
  round(fixture,M.carbon,0,-.119,0,2.02,.22,1.09,.091)
  for(let j of [-1,0,1]){
   cyl(fixture,M.iron,j*.565,-.245,0,.258,.09,24)
   cyl(fixture,landing,j*.565,-.295,0,.213,.02,24)
  }
 }
 batch(shoeLamps)
 const flares=group(outer),burn=flat(0x87d9ff,4)
 for(let s of sym)for(let [x,y,z] of [[10,19,194],[32,20,188]])cyl(flares,burn,s*x,y,z,3.9,.25,72,H)
 const headlamps=sym.map(s=>{
  let lamp=new T.SpotLight(0xffedd8,0,850,.36,.6,1.65)
  root.add(lamp,lamp.target);lamp.position.set(s*8,10,-137);lamp.target.position.set(s*30,-4,-300)
  return lamp
 })
 return {root,outer,legs,headlamps,update(gear,thrust,lights,state){
  legs.forEach((o,i)=>{
   const contact=state?.foot?.stroke?clamp(1-state.agl/8)*state.foot.stroke[i]:0
   o.userData.stroke(gear,contact)
  })
  landing.color.setRGB(5.1,4.29,3.27).multiplyScalar(state?.gearLights||0)
  moveFans(state);jets(thrust,state)
  let energy=state?.main??thrust
  flares.visible=energy>.02; burn.color.set(0x87d9ff).multiplyScalar(.13+energy*1.35)
  rim.color.set(0xa8daff).multiplyScalar(.045+energy*5)
  headlamps.forEach(l=>l.intensity=lights?112000:0)
 }}
}
