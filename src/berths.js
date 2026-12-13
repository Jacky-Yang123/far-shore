import {box,cyl,face,group,M,PI,rod,round,light} from './art.js'
import {finish,maps} from './surfaces.js'
import {transfer,stencil} from './stencil.js'
import {screw} from './hardware.js'
const H=PI*.5
const photograph=finish(0xffffff,.014,.29,maps.homeport,'TRANSFER')
photograph.uniforms.inkPower={value:.43}
const serviceTag=transfer('berth-care',565,182,({label,line,barcode,rect})=>{
 rect(0,0,565,182,'#c2b89b')
 label('供氧    /    OXYGEN',21,42,43,'#282924')
 line(16,79,544,79,'#282924',4)
 label('DS-07   C  02',21,128,34,'#242422')
 barcode(315,98,225,62,'#2f312d')
},.13,.47)
const clockPlate=transfer('portwatch',768,246,({label,line,rect})=>{
 rect(0,0,768,246,'#12191b')
 label('休息区   /   QUIET',28,62,44,'#e8ba7e')
 line(26,115,739,115,'#696458',4)
 label('请轻声交谈',28,177,48,'#dbd9c7')
 label('DS   07',730,174,35,'#cdb999','right')
},.71,.22)
function berth(p,z,i){
 const a=group(p,11.26,11,z);a.rotation.y=-H
 // Recessed drawer liners, folded berth ladder rails, curtain track and a numbered lintel.
 for(let j of [-1,1]){
  box(a,M.iron,1.248*j,1.565,0,.079,3.122,.12)
  box(a,M.carbon,1.169*j,1.566,.017,.087,3.099,.112)
  box(a,M.strut,1.247*j,.073,0,.128,.146,.165)
  for(let k of [.3,1.2,2.76,3.08])screw(a,1.25*j,k,.063,.017)
  for(let k of [-1,1])box(a,M.strut,j*1.216,1.39+.327*k,.097,.11,.098,.123)
  cyl(a,M.iron,j*1.216,1.39,.161,.024,.739,12)
  cyl(a,M.trim,j*1.216,1.39,.16,.029,.415,12)
  round(a,M.strut,j*.597,.431,-.131,1.084,.535,.095,.035)
  round(a,M.trim,j*.597,.435,-.073,1.009,.45,.027,.009)
  box(a,M.black,j*.597,.51,-.05,.415,.113,.029)
  box(a,M.iron,j*.597,.538,-.028,.367,.033,.025)
 }
 box(a,M.dark,0,.091,-.114,2.315,.151,.214)
 box(a,M.lamp,0,.136,-.004,1.676,.012,.011)
 box(a,M.iron,0,.742,-.041,2.349,.075,.148)
 for(let k=0;k<3;k++)box(a,k===1?M.wood:M.iron,0,3.055+.074*k,-1.96,2.473,.074,4.208)
 box(a,M.dark,0,3.077,.131,2.494,.273,.093)
 box(a,M.iron,0,2.918,.086,2.439,.065,.069)
 for(let k=0;k<14;k++)box(a,M.trim,-.261+k*.085,3.086,.182,.045,.131,.023)
 box(a,M.amber,-.866,3.079,.197,.572,.21,.026)
 stencil(a,'0'+(i+1),-.861,3.081,.213,.281,.159,0,0,'#1d2020',.12)
 stencil(a,'休息舱    /   BERTH',-.268,3.081,.184,.522,.081,0,0,'#f4dfb3',.55)
 // Secured wool cover and a stitched fabric turnover.
 round(a,M.seat,0,1.419,-.737,2.286,.108,.687,.049)
 for(let s of [-1,1])box(a,M.harness,0,1.476,-.727+s*.227,2.238,.011,.033)
 for(let k=0;k<9;k++){
  let q=.715+.044*k
  cyl(a,M.iron,q,2.848,-.011,.016,.164,8)
  box(a,M.trim,q,2.794,-.017,.036,.083,.083)
 }
 // Split wood veneer panels with recessed joints and a handrail down the aisle.
 for(let side of [-1,1]){
  const wall=group(p,13.36,11,z+side*1.282)
  wall.rotation.y=side<0?PI:0
  box(wall,M.dark,0,.341,0,4.137,.68,.049)
  box(wall,M.iron,0,.077,.043,4.13,.118,.051)
  for(let k=-2;k<=2;k++){
   let x=.811*k
   box(wall,M.grid,x,.437,.029,.752,.193,.028)
   for(let h of [.74,2.91])screw(wall,x,h,.024,.014)
   if(k<2)box(wall,M.dark,x+.404,1.837,.002,.014,2.33,.031)
   box(wall,M.iron,x,1.045,.049,.057,.132,.13)
  }
  box(wall,M.iron,0,.639,.028,4.138,.054,.04)
  box(wall,M.carbon,0,2.958,.026,4.12,.13,.076)
  box(wall,M.lamp,0,2.892,.038,3.953,.016,.032)
  rod(wall,M.patina,[-1.712,1.042,.115],[1.712,1.042,.115],.031,14)
  for(let j of [-1,1]){
   box(wall,M.strut,j*2.031,1.537,.042,.074,2.873,.093)
   box(wall,M.iron,j*1.842,1.94,.034,.153,.397,.055)
   for(let h of [1.821,2.062])screw(wall,j*1.842,h,.067,.014)
  }
  let terminal=side*1.211
  round(wall,M.iron,terminal,1.64,.049,.631,.722,.098,.032)
  box(wall,M.carbon,terminal,1.64,.103,.573,.651,.036)
  face(wall,serviceTag,terminal,1.837,.127,.446,.145)
  for(let j=0;j<6;j++)box(wall,M.iron,terminal,1.389+j*.044,.129,.449,.022,.018)
  box(wall,M.cyan,terminal-.192,1.702,.133,.065,.011,.015)
  box(wall,M.patina,terminal+.142,1.703,.132,.154,.017,.017)
 }
 // Acoustic lining and reading lamps above each pillow.
 for(let j of [-1,1]){
  for(let k=0;k<6;k++)round(a,M.seat,j*1.184,1.976,-.58-k*.612,.067,.845,.601,.033)
  box(a,M.dark,.88*j,2.806,-1.87,.271,.069,3.32)
  box(a,M.lamp,.88*j,2.767,-1.849,.058,.018,3.152)
  for(let k=0;k<3;k++)box(a,M.iron,.88*j,2.753,-.77-k*1.062,.277,.048,.059)
  rod(a,M.chrome,[.74*j,1.862,-3.802],[.74*j,1.862,-3.439],.025,12)
  cyl(a,M.carbon,.74*j,1.786,-3.444,.087,.185,20,.24)
  cyl(a,M.lamp,.74*j,1.696,-3.466,.066,.011,20,.24)
 }
}
function home(env,p,props){
 const z=-87.5,a=group(p,15.434,11,z);a.rotation.y=-H
 box(a,M.wood,0,1.669,0,4.343,3.307,.142)
 for(let j of [-1,1]){
  box(a,M.strut,j*2.068,1.65,.094,.147,3.22,.095)
  box(a,M.lamp,j*1.967,1.649,.087,.016,2.987,.024)
  box(a,M.iron,j*1.497,3.139,.307,.046,.041,.47)
 }
 box(a,M.dark,0,3.14,.492,3.271,.142,.152)
 box(a,M.lamp,0,3.065,.492,3.125,.012,.115)
 round(a,M.black,0,2.011,.143,2.99,1.999,.14,.03)
 round(a,M.iron,0,2.011,.211,2.943,1.956,.029,.014)
 box(a,M.trim,0,2.011,.229,2.908,1.92,.021)
 face(a,photograph,0,2.011,.241,2.844,1.896)
 round(a,M.wood,0,.816,.422,3.536,.114,.832,.039)
 round(a,M.dark,0,.382,.416,3.39,.752,.741,.041)
 for(let j=-2;j<=2;j++){
  round(a,M.wood,j*.658,.431,.795,.643,.589,.054,.019)
  box(a,M.iron,j*.658,.615,.839,.345,.039,.089)
 }
 for(let j of [-1,1]){
  box(a,M.iron,j*1.69,.961,.435,.044,.183,.639)
  box(a,M.dark,j*1.536,.904,.43,.34,.05,.657)
  for(let k=0;k<5;k++){
   let t=(1.379+.058*k)*j
   round(a,[M.harness,M.cream,M.seat,M.trim,M.amber][(k+(j+1))%5],t,1.084-.027*(k%2),.458,.054,.313-.053*(k%2),.251,.012)
   box(a,M.ivory,t,1.112,.585,.037,.025,.007)
  }
 }
 for(let j of [-1,1])cyl(a,M.chrome,j*.899,.887,.45,.149,.022,24)
 props.flask(a,.893,.899,.452,2);props.flask(a,-.899,.899,.452,3)
 props.folder(a,.251,.873,.429,-.24)
 box(a,M.patina,-.397,.936,.485,.495,.126,.043,.121)
 stencil(a,'栈湾   /   北岬灯塔',-.397,.936,.514,.418,.056,.121,0,'#1c1917',.18)
 env.block(14.98,z,1.044,3.6,11,1.02)
 const glow=light(env.c,0xffddad,14.32,13.819,z,3.6,4.56,2)
 env.printLight=glow
}
export function personalEffects(env,props){
 const p=env.rooms[1]
 for(let i=0;i<4;i++)berth(p,-84-7*i,i)
 home(env,p,props)
 for(let z of [-94.5,-101.5]){
  const a=group(p,15.387,11,z);a.rotation.y=-H
  for(let j=-2;j<3;j++){
   const x=.844*j
   round(a,M.iron,x,1.474,.273,.83,2.907,.604,.042)
   round(a,M.cream,x,1.495,.587,.767,2.751,.068,.03)
   box(a,M.dark,x,2.337,.626,.715,.25,.029)
   face(a,M.grid,x,.46,.628,.656,.29)
   stencil(a,'02   /   '+(j+(z>-97?11:16)),x,2.344,.644,.45,.122,0,0,'#e7dcb6',.41)
   box(a,M.carbon,x+.236,1.382,.651,.102,.408,.05)
   cyl(a,M.chrome,x+.236,1.382,.702,.018,.321)
   for(let k of [-1,1])box(a,M.iron,x+.236,1.382+k*.158,.68,.082,.055,.093)
  }
  box(a,M.dark,0,2.981,.3,4.278,.119,.712)
  env.block(15.154,z,1,4.263,11)
 }
 const b=group(p,10.98,12.907,-85.24);b.rotation.y=-H
 round(b,M.dark,0,0,0,.488,.191,.108,.024)
 face(b,clockPlate,0,0,.059,.46,.155)
 box(b,M.iron,0,0,-.156,.128,.128,.322)
}
