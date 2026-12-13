import {units,deckHardware} from './deckHardware.js'
import * as T from 'three'
import {M,PI,round,rod,cyl,box,label,sphere,paint,group,batch,face,canvas,rng,decal,mesh,v,tau,cos,sin} from './art.js'
import {pipe} from './machinery.js'
const H=PI/2
function gauge(){
 let t=canvas(512,512,(c,W)=>{
  c.fillStyle='#151a1d';c.fillRect(0,0,W,W)
  c.translate(256,256);c.strokeStyle='#f9d8ac'
  for(let i=0;i<61;i++){
   c.save();c.rotate((i-30)*.077)
   c.fillStyle=i>52?'#e89051':'#deddd2'
   c.fillRect(-2,-233,i%5===0?6:3,i%5===0?39:19)
   if(i%10===0){c.textAlign='center';c.font='bold 37px Bahnschrift';c.fillText(i/10,0,-152)}
   c.restore()
  }
  c.fillStyle='#f6d8ac';c.font='bold 27px Bahnschrift';c.textAlign='center';c.fillText('MPa',0,96);c.fillStyle='#cf6628';c.fillRect(-51,131,102,12)
 })
 return new T.MeshBasicMaterial({map:t})
}
function legend(){
 let tex=canvas(1536,256,(c,W,H)=>{
  c.fillStyle='#25292b';c.fillRect(0,0,W,H);c.lineWidth=2;c.strokeStyle='#a39d8f';c.textAlign='center'
  for(let i=0;i<6;i++){
   let x=128+i*256
   c.fillStyle='#ece2ce';c.font='bold 29px Bahnschrift'
   c.strokeRect(x-119,16,237,224)
   c.fillText(['TURBINE','REACTOR','ACS','GEAR','THERMAL','BUS TIE'][i],x,51)
   for(let j of [-1,1]){
    c.fillStyle='#bac3be';c.font='bold 23px Bahnschrift';c.fillText(j===1?'AUX':'PRI',x+54*j,91)
    c.fillStyle=i===2||i===5?'#ffbf66':'#afdfe1';c.fillText(i%2?'MAN':'AUTO',x+54*j,217)
   }
  }
 })
 return new T.MeshBasicMaterial({map:tex})
}
export function furnishings(env){
 let [hold,berth,p]=env.rooms
 const r=rng(678),ident=decal('VENT    •    320V     /     08','#dad3bb','#242a2f',512,96)
 const gauges=gauge(),l=legend(),warm=paint(0x4e3f2f,.36,.6)
 let needles=[];deckHardware(env)
 for(let s of [-1,1]){
  // Shock-mounted peripheral instruments, riveted strip and wiring harnesses.
  let c=group(p,1.47*s,16.768,-107.124);c.rotation.y=-s*.383
  round(c,M.dark,0,0,-.15,.431,.498,.291,.035)
  for(let k=0;k<2;k++){
   let x=.096*(k*2-1)
   cyl(c,M.strut,x,.11,.02,.092,.071,32,H)
   cyl(c,M.chrome,x,.11,.052,.082,.021,32,H)
   mesh(c,new T.CircleGeometry(.077,32),gauges,x,.11,.064)
   let n=group(env.c,1.47*s+x*cos(c.rotation.y)+sin(c.rotation.y)*.07,16.878,-107.124-x*sin(c.rotation.y)+.07*cos(c.rotation.y))
   n.rotation.y=c.rotation.y
   let dial=group(n);needles.push(dial)
   box(dial,M.led,0,.021,0,.004,.075,.004)
   cyl(c,M.iron,x,.11,.078,.012,.013,12,H)
  }
  for(let i=0;i<5;i++){
   let x=(i-2)*.069
   cyl(c,M.black,x,-.054,.013,.028,.032,12,H)
   cyl(c,i===0?M.amber:M.iron,x,-.054,.041,.021,.044,16,H)
   box(c,M.ivory,x,-.041,.065,.005,.018,.005)
   box(c,i===3?M.cyan:M.led,x,-.122,.007,.035,.013,.006)
  }
  face(c,ident,0,-.181,.008,.293,.043)
  let a=group(p,.847*s,16.917,-107.59)
  a.rotation.y=-s*.19
  for(let i=0;i<23;i++){
   let x=(i-11)*.034
   box(a,M.carbon,x,.01,0,.019,.074,.121,-.33)
   if(i%6===1)box(a,M.iron,x,.008,.068,.024,.052,.034)
  }
  for(let k=0;k<3;k++){
   let x=1.45*s+k*s*.036
   pipe(p,k===2?warm:M.strut,[[x,16.63,-107.02],[x+s*.236,16.49,-106.987],[1.27*s,16.164,-106.22+k*.034],[1.227*s,16.085,-105.76]],.015)
  }
  // equipment cabinets with flush latches, field replaceable power supplies and plenum
  for(let j=0;j<4;j++){
   let z=-94.16-j*3.79
   let a=group(p,5.33*s,17.34,z);a.rotation.y=-s*H
   box(a,M.works,0,.116,.012,2.966,2.11,.076)
   for(let k=0;k<3;k++){
    let x=(k-1)*.987
    round(a,M.dark,x,.16,.094,.918,1.81,.153,.035)
    units(a,k,j,s)
    for(let side of [-1,1])pipe(a,side===1?M.iron:M.rubber,[[x+side*.27,1.18,-.04],[x+side*.37,1.43,.12],[x+side*.37,1.79,.13],[x+side*.42,2.15,-.11]],.034,8)
   }
  }
  // Auxiliary consoles with rail-mounted backlit annunciators and pedals.
  for(let j=0;j<2;j++){
   let x=3.57*s,z=-105.91+j*6.25
   for(let k of [-1,1]){
    let a=group(p,x+k*.893,17.29,z-1.251)
    a.rotation.set(-.73,-k*.17,0,'YXZ')
    round(a,M.dark,0,.135,-.031,.744,.49,.114,.037)
    face(a,l,0,.284,.029,.66,.114)
    for(let i=0;i<12;i++){
     let X=(i-5.5)*.055
     cyl(a,M.chrome,X,.282,.037,.016,.009,8,H)
     cyl(a,i%4===1?M.rust:M.black,X,.282,.048,.012,.022,12,H)
     if(i%2){
      box(a,M.works,X-.028,.042,.031,.094,.162,.012)
      box(a,i===3?M.amber:M.strut,X-.028,.084,.06,.052,.026,.047)
     }
    }
    rod(p,M.iron,[x+k*1.12,16.063,z-.31],[x+k*1.12,16.95,z-.31],.036)
    box(p,M.grid,x+k*.167,16.27,z-.61,.274,.31,.069,-.36)
   }
   round(p,M.works,x,16.55,z-.418,2.37,.82,.053,.026)
   for(let i=0;i<7;i++)box(p,M.strut,x+(i-3)*.37,16.55,z-.37,.111,.905,.107)
   box(p,M.lamp,x,16.94,z-.303,2.318,.017,.034)
  }
  for(let j=0;j<7;j++){
   let z=-107.09+j*2.17
   box(p,M.works,s*3.57,19.62,z,2.17,.172,2.06)
   for(let i=0;i<5;i++){
    let x=s*(2.66+i*.217)
    cyl(p,i===3?warm:M.strut,x,19.343,z,.057,2.22,8,H)
    box(p,M.iron,x,19.286,z+.718,.164,.122,.077)
   }
  }
  for(let i=0;i<7;i++){
   let z=-89-2.68*i
   if(i%2===0){
    round(berth,M.dark,-4.991,12.493,z,.639,.761,1.075,.061)
    box(berth,M.glass,-4.643,12.53,z,.054,.578,.925)
    box(berth,M.iron,-4.602,12.68,z,.081,.044,.81)
    for(let j=0;j<5;j++)box(berth,j%4===1?M.cyan:M.led,-4.61,12.293,z+j*.077,.038,.016,.037)
   }else{
    for(let j=0;j<8;j++){
     cyl(berth,j%3?M.ivory:warm,-4.86,12.253,z+j*.208-.72,.088,.261,16)
     cyl(berth,M.chrome,-4.86,12.393,z+j*.208-.72,.09,.025)
    }
   }
   let a=group(hold,s*4.55,7.31,-82-3.61*i);a.rotation.y=-s*H
   for(let k of [-1,1]){
    cyl(a,M.strut,k*1.5,0,.111,.026,2.546,8)
    for(let z of [-1,1])box(a,M.chrome,k*1.5,1.17*z,.096,.221,.113,.325)
   }
   face(a,ident,-.971,.57,.136,.671,.118)
  }
 }
 // Retracting anti-glare blinds behind the observation benches.
 let blinds=group(env.c,15.44,19.08,-80)
 for(let i=0;i<16;i++){
  box(blinds,M.dark,0,-.077-i*.146,0,.072,.143,39.7)
  box(blinds,M.iron,-.037,-.139-i*.146,0,.043,.018,39.71)
 }
 batch(blinds)
 let extension=.001
 const a=group(p,0,17.041,-107.888)
 round(a,M.black,0,.01,.037,1.18,.101,.178,.028)
 face(a,l,0,.021,.129,1.06,.082)
 for(let j=-6;j<=6;j++){
  if(j===0)continue
  cyl(a,M.iron,.081*j,.013,.14,.023,.037,12,H)
  cyl(a,j%3?M.black:M.cream,.081*j,.013,.164,.019,.046,14,H)
  box(a,M.lamp,.081*j,.021,.19,.003,.014,.003)
 }
 return s=>{
  needles.forEach((n,i)=>n.rotation.z=1.69-(s.power?1.47+.18*i+s.thrust*.7:0))
  extension+=((s.blind?1:.001)-extension)*.061
  blinds.scale.y=extension;blinds.visible=extension>.002
  env.samples.children.forEach((o,i)=>o.visible=s.stowed.includes(i))
 }
}
