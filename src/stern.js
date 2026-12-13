import {M,PI,box,group,loft,rod,cyl,face,decal,rng} from './art.js'
const H=PI/2,sides=[-1,1]
// Pressure compartments terminate before the engine cradles. The docking
// collars occupy the shoulders, above the aft pair of lift ducts.
function collar(p,x,y,z,s,id){
 const a=group(p,x,y,z)
 a.rotation.z=-s*H
 for(const [h,r,d,m] of [[.3,6.25,1.2,M.basalt],[1,5.33,1.43,M.hullWarm],[1.82,5.12,.37,M.iron],[2.06,4.68,.23,M.carbon],[2.23,4.13,.32,M.chrome],[2.426,3.88,.12,M.dark],[2.53,3.25,.19,M.iron],[2.64,2.86,.08,M.ablative]])cyl(a,m,0,h,0,r,d,48)
 for(let j=0;j<24;j++){
  const b=group(a);b.rotation.y=PI*j/12
  box(b,j%6?M.strut:M.oxide,0,1.83,5.18,.97,.83,1.15)
  box(b,M.chrome,0,2.24,4.89,.52,.136,.77)
  box(b,j%3?M.iron:M.lamp,0,2.57,3.62,.38,.12,.229)
  if(j%4===0){
   box(b,M.basalt,0,2.29,5.99,1.27,1.39,.89)
   box(b,M.amber,0,3.01,5.99,1.09,.12,.43)
  }
 }
 box(a,M.iron,0,2.69,0,5.42,.041,.11)
 face(p,id,x+s*2.74,y+.71,z,2.43,.88,0,s*H)
}
export function stern(p){
 const r=rng(3197)
 const emblem=decal('DS  /  07','#d7d4cd','',512,144)
 const hatch=decal('LOCK','#e6bd75','',256,94)
 loft(p,M.ablative,[[98,0,18,36,22],[115,0,20,50,25],[147,0,21,55,26],[171,0,20,46,23],[185,0,19,35,20]])
 loft(p,M.hullWarm,[[84,0,29.2,24,8],[110,0,31.2,37,13],[148,0,33,38,17],[163,0,31,34,16],[179,0,27,28,11],[183,0,24,23,7]])
 loft(p,M.dark,[[85,0,33,11,3],[118,0,38,15,5],[146,0,41,14,4],[168,0,36,10,4],[178,0,31,7,2]])
 for(let i=0;i<14;i++){
  const z=112+i*3.17,h=z<146?40+(z-112)*.089:43-(z-146)*.22
  box(p,M.iron,0,h,z,10.66,.91,2.86)
  box(p,M.grid,0,h+.55,z,8.91,.31,2.54)
  for(let j of sides)box(p,i%4===0?M.oxide:M.shell,j*5.49,h+.17,z,.81,.81,2.62)
 }
 for(const s of sides){
  // Wrapped engine nacelle, aft pressure pods and reinforced thermal breaks.
  loft(p,M.strut,[[95,s*32,19.5,16,19],[118,s*32,21,23,23],[143,s*32,21,24,24],[171,s*32,20,20,20],[181,s*32,20,17,17]])
  loft(p,M.shell,[[95,s*40,21,6,10],[116,s*42,24,17,21],[138,s*42,25,18,22],[156,s*39,24,14,18],[171,s*37,21,8,13]])
  loft(p,M.iron,[[103,s*23,28,17,6],[119,s*22,32,24,12],[149,s*22,33,23,12],[174,s*20,26,17,9]])
  loft(p,M.panel,[[103,s*27,31,10,4],[117,s*28,36,18,10],[135,s*28,38,20,13],[152,s*28,36,18,11],[165,s*26,32,14,8],[174,s*25,30,9,4]])
  for(let j=0;j<2;j++){
   const z=120+j*16.4
   box(p,M.basalt,s*49.77,24.46,z,2.66,15.54,15.66)
   for(let k of sides){
    box(p,j===0?M.shell:M.hullWarm,s*51.19,24.46,z+7.19*k,1.07,14.3,1.16)
    box(p,M.iron,s*51.02,24.46+k*7.25,z,1.24,1.14,13.42)
    box(p,M.led,s*51.72,24.46+k*7.22,z+.1,.081,.227,2.12)
   }
   collar(p,s*50.96,24.38,z,s,hatch)
  }
  // Slotted heat exchangers follow the crown of the pressure vessels.
  for(let j=0;j<13;j++){
   const z=114+j*3.29,h=z<135?40.58+(z-114)*.18:44.36-(z-135)*.176
   const a=group(p,s*28,h,z);a.rotation.x=z<135?-.17:.17
   box(a,M.basalt,0,0,0,12.55,.91,3.21)
   box(a,M.grid,0,.548,0,10.17,.195,2.97)
   for(let k=0;k<5;k++)box(a,M.strut,0,.744,-1.216+k*.6,9.92,.44,.136,-.45)
   for(const k of sides){
    box(a,j===5||j===6?M.oxide:M.hullWarm,k*5.83,.454,0,1.35,.81,3.11)
    if(j%4===0)box(a,M.lamp,k*5.83,.872,0,.31,.11,1.49)
   }
  }
  for(let j=0;j<5;j++){
   const z=113+j*7.7,a=group(p,s*41.71,34.45,z)
   a.rotation.x=j===4?.213:-.05
   box(a,M.iron,0,0,0,8.5,2.77,7.26)
   box(a,j===1?M.oxide:M.hullWarm,0,1.46,0,8.16,1.02,6.89)
   box(a,M.carbon,0,2.05,.08,6.95,.17,5.67)
   for(let i=-3;i<=3;i++)box(a,i===0?M.iron:M.strut,i*.91,2.23,0,.68,.31,5.31)
  }
  for(let j=0;j<10;j++){
   const z=115+j*4.73
   box(p,M.dark,12*s,39.87-Math.abs(z-139)*.158,z,9.35,1.79,4.6)
   for(let i=0;i<4;i++){
    const X=(9+i*1.53)*s,Y=41-Math.abs(z-139)*.158
    cyl(p,i===1?M.oxide:M.iron,X,Y,z,.507,4.85,10,H)
    box(p,M.hullWarm,X,Y+.32,z+r()*2,.98,.73,.71)
   }
  }
  // Outboard galleries, radiators and deep service trenches.
  loft(p,M.basalt,[[143,45*s,24,12,12],[153,43*s,24,13,14],[165,39*s,22,10,12],[174,37*s,21,5,7]])
  const housing=group(p,47.44*s,23.28,157);housing.rotation.y=-s*.322
  box(housing,M.strut,0,0,0,1.82,10.12,23.52)
  box(housing,M.dark,s*.976,0,0,.22,8.23,22.54)
  for(let k=0;k<28;k++)box(housing,M.iron,s*1.32,.315,k*.766-10.43,.82,6.67,.231,0,-s*.38)
  for(let q of sides){
   box(housing,q<0?M.iron:M.hullWarm,s*1.33,4.56*q,0,1.15,1.32,23.62)
   for(let i=0;i<9;i++)box(housing,M.lamp,s*1.94,4.52*q,-9.4+2.35*i,.055,.212,1.32)
  }
  face(housing,emblem,s*1.993,-4.53,0,6.83,1.09,0,s*H)
  for(let i=0;i<8;i++){
   const z=149+i*4.16
   box(p,M.iron,s*20,12.22,z,3.29,2.91,4)
   for(let j of sides)cyl(p,M.strut,s*20+j*.77,10.37,z,.56,4.23,12,H)
  }
  for(const [x,y,z,radius] of [[10,19,182,10.31],[32,20,176,9.6]]){
   for(let i=0;i<5;i++){
    cyl(p,i===2?M.oxide:M.iron,s*x,y,z+i*1.065,radius-.23*i,.82,32,H)
    for(let k=0;k<12;k++){
     const t=k*PI/6
     box(p,k%3?M.basalt:M.hullWarm,s*x+(radius-.21*i)*Math.cos(t),y+(radius-.21*i)*Math.sin(t),z+i*1.065,.86,1.14,.85,0,0,t)
    }
   }
  }
 }
}
