import * as T from 'three'
import {M,box,group,rod,sphere,cyl,face,round,mesh,PI,tau,paint,sin,cos,canvas,batch} from './art.js'
import {rotary,screw,engrave} from './hardware.js'
import {transfer,stencil} from './stencil.js'
import {pipe} from './machinery.js'
const H=PI*.5
const copper=paint(0x9b6240,.73,.37)
const insert=transfer('rackID',610,148,({rect,barcode,label,frame,w,h})=>{
 rect(0,0,w,h,'#bec2b5');barcode(22,22,230,98)
 label('航电组  /  7102',278,47,42,'#192126')
 label('INSPECTED   •   17  /  03',278,105,25,'#192126')
 frame(7,7,595,133,'#171a1b')
},.17)
export function units(a,k,j,s){
 const X=(k-1)*.987
 let b=group(a,X,.167,.194)
 const first=(j+k+(s>0?1:0))%4
 // Each drawer has its own UV rectangle. Offset patterns so neighbouring racks
 // don't repeat the same order, and keep service leads out in front of the metal.
 for(let i=0;i<2;i++){
  let f=face(b,M.rack,0,(i-.5)*.87,.008,.88,.87)
  f.geometry=f.geometry.clone()
  const uv=f.geometry.attributes.uv
  for(let u=0;u<4;u++)uv.setY(u,uv.getY(u)+((first+i)%4)*.25)
  if((j+i+k)%3===0)f.rotation.z=Math.PI
 }
 for(let t of [-1,1])box(b,M.iron,t*.435,0,.007,.023,1.79,.024)
 for(let i=0;i<4;i++){
  let x=(i%2?1:-1)*.323,y=-.532+.41*i
  if((first+i)%4===2)continue
  let colour=(i+j)%3===2?copper:M.rubber
  pipe(b,colour,[[x,y,.01],[x,y,.103],[x*.65,y-.071,.152],[x*.37,y-.051,.127],[x*.29,y+.112,.029]],.011,12)
  for(let [u,v] of [[x,y],[x*.29,y+.112]]){
   cyl(b,M.chrome,u,v,.035,.031,.067,10,H)
   cyl(b,M.dark,u,v,.076,.021,.043,12,H)
  }
  for(let u=0;u<3;u++)box(b,u===i%3?M.led:M.cyan,x*.19+.034*u-.038,y-.111,.021,.013,.008,.017)
 }
 for(let i of [-1,1]){
  box(b,M.black,0,i*.877,.009,.91,.031,.048)
  box(b,M.strut,0,i*.88,.04,.899,.012,.017)
 }
 face(b,insert,-.171,-.606,.026,.237,.057)
 let code=['COM','FCU','PWR','NAV','RAD','EMS','THM','RCS'][first+j]
 engrave(b,code+'  –  '+('0'+(k+1)),0,.951,-.013,.304,.051,'#dbd9cb')
}
const switchNames=[['NAV','APPR','HDG','ATT'],['PWR','RCS','GEAR','LAMP']]
export function deckHardware(env){
 let p=env.rooms[2]
 // A suspended display bridge with a glare hood and crossed bracing underneath.
 for(let s of [-1,1]){
  const a=group(p,.848*s,16.743,-107.357)
  a.rotation.y=-s*.304
  round(a,M.carbon,0,.259,-.144,.838,.046,.482,.018)
  round(a,M.dark,0,.268,-.092,.84,.038,.403,.014)
  box(a,M.black,0,.249,.107,.812,.028,.024)
  for(let j=0;j<28;j++)box(a,M.black,-.364+j*.026,.288,.012,.014,.003,.123)
  cyl(a,M.iron,0,-.084,-.221,.114,.329,24)
  for(let i of [-1,1]){
   let x=.32*i
   round(a,M.strut,x,-.248,.067,.053,.112,.214,.019)
   rod(a,M.chrome,[x,-.263,.039],[.17*i,-.547,-.14],.018)
   box(a,M.black,x,-.212,.182,.055,.019,.029)
  }
  for(let k=0;k<5;k++){
   let X=.34*s+.03*k
   pipe(a,k%2?M.rubber:copper,[[X,-.21,-.008],[X,-.38,.186],[X+.066,-.472,.144],[X+.031,-.611,-.097]],.012)
  }
  const stand=group(p,s*.87,16.45,-106.46);stand.rotation.y=-s*.097
  face(stand,M.rack,0,-.113,.548,.525,.528)
  for(let k of [-1,1]){
   box(stand,M.black,k*.278,-.119,.556,.026,.584,.059)
   cyl(stand,M.iron,k*.251,-.075,.571,.018,.402,10)
   for(let j of [-1,1])box(stand,M.strut,k*.253,-.075+j*.201,.554,.061,.038,.071)
  }
  const faceplate=group(stand,0,.241,.184)
  faceplate.rotation.x=-H
  round(faceplate,M.strut,0,0,-.006,.551,.557,.016,.008)
  for(let j=0;j<6;j++){
   let Y=-.171+j*.074
   box(faceplate,M.black,0,Y,.007,.511,.068,.018)
   for(let i=0;i<3;i++){
    let x=s*(i-1)*.171
    round(faceplate,j===1&&i===0?M.amber:M.dark,x,Y,.021,.145,.055,.037,.009)
    engrave(faceplate,('0'+(j+1))+'   '+['SYS','OPS','COM'][i],x,Y,.0405,.081,.016)
    box(faceplate,(i+j)%4?M.strut:M.cyan,x+.054,Y,.041,.012,.012,.003)
   }
  }
  face(faceplate,insert,.125,-.24,.004,.219,.053)
  for(let i of [-1,1])for(let j of [-1,1])screw(faceplate,i*.259,j*.249,.006,.008)

  let strip=group(p,s*.926,17.026,-107.715)
  strip.rotation.set(-.21,-s*.062,0,'YXZ')
  round(strip,M.dark,0,0,0,.654,.146,.127,.019)
  for(let i=0;i<4;i++){
   let X=i*.105-.17
   round(strip,M.black,X,0,.065,.103,.089,.024,.01)
   round(strip,i===0?M.amber:M.strut,X,0,.082,.088,.072,.031,.009)
   engrave(strip,switchNames[s<0?0:1][i],X,.003,.099,.074,.025)
   box(strip,i===0?M.led:M.cyan,X,.027,.099,.041,.004,.003)
  }
  rotary(strip,.256,0,.068,.036,s,M.black)
  for(let j of [-1,1])screw(strip,-.296,j*.045,.066,.007)
  // Corner window connectors, lower demister and exposed latches.
  let post=group(p,2.29*s,17.95,-109.77);post.rotation.z=s*.155
  for(let j of [-1,1]){
   round(post,M.dark,0,j*.794,.366,.261,.206,.092,.018)
   box(post,M.iron,0,j*.794,.415,.108,.142,.024)
   screw(post,.071,j*.794,.418,.022)
   for(let t of [-1,1])cyl(post,M.black,.114*t,j*.788,.395,.021,.137,16)
  }
  face(post,insert,0,.443,.394,.151,.044)
  for(let z of [-104.7,-99.2]){
   const x=s*3.57
   let back=group(p,x,16.59,z-.955)
   for(let m of [-1,1]){
    box(back,M.dark,m*.867,.016,.004,.747,.84,.027)
    face(back,M.rack,m*.867,.016,.021,.686,.716)
    for(let k of [-1,1])cyl(back,M.iron,m*.867+k*.342,.02,.045,.023,.85,12)
   }
  }
 }
 let consoleGroup=group(p,0,16.753,-107.392)
 round(consoleGroup,M.carbon,0,.254,-.149,.878,.052,.378,.021)
 box(consoleGroup,M.dark,0,.249,.041,.862,.037,.021)
 for(let i=-17;i<=17;i++)box(consoleGroup,M.black,.023*i,.281,-.071,.01,.003,.151)
 for(let i of [-1,1]){
  let x=.167*i
  let pedal=group(p,x,16.183,-107.184)
  pedal.rotation.x=-.54
  round(pedal,M.strut,0,0,0,.194,.309,.039,.012)
  for(let n=0;n<10;n++)box(pedal,M.rubber,0,-.122+n*.027,.023,.173,.014,.013)
  for(let n of [-1,1])cyl(pedal,M.iron,.082*n,-.065,-.063,.018,.339,12,-.16)
 }
}
