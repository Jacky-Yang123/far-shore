import * as T from 'three'
import {M,PI,box,group,cyl,rod,round,batch,face,mesh,paint,flat,canvas,v,tau,sin,cos} from './art.js'
import {screw,engrave,rotary} from './hardware.js'
import {transfer,stencil} from './stencil.js'
import {pipe} from './machinery.js'
const H=PI*.5
const caution=transfer('caution-lock',876,306,({rect,label,frame,bands,barcode})=>{
 rect(0,0,876,306,'#b9b8a5')
 rect(15,15,846,82,'#272927');bands(15,15,201,82,53)
 label('CAUTION    /    气压',235,61,52,'#ffdb97')
 frame(9,9,858,288,'#262c2f',6)
 label('压差未归零　禁止开启',34,166,54,'#232424')
 label('VERIFY ZERO ΔP BEFORE OPENING',36,247,32,'#222526')
 barcode(676,121,156,144,'#1b1c1b')
},.062,1.81)
const note=transfer('eye-mark',888,104,({label,bands,rect})=>{
 rect(0,0,888,104,'#141616')
 bands(0,0,182,104,48);bands(706,0,182,104,48)
 label('留意门槛   /   WATCH STEP',442,58,39,'#e2d9b8','center',461)
},.44)
const chevron=transfer('rubber-lip',64,1024,({bands})=>bands(0,0,64,1024,217,'#1a1b19','#d19d4a'),.088)
const row=transfer('gear-tag',612,220,({label,frame,rect,barcode})=>{
 rect(0,0,612,220,'#c9c4ab')
 frame(10,10,592,200,'#303535')
 label('EVA   /   1080 - A',34,69,51,'#242a2c')
 barcode(35,111,372,64,'#242a2c');label('758',454,154,47,'#242a2c')
},.08)
function wheel(p,x,y,z){
 let a=group(p,x,y,z)
 cyl(a,M.strut,0,0,0,.174,.036,40,H)
 cyl(a,M.black,0,0,.028,.131,.031,36,H)
 for(let i=0;i<8;i++){
  let t=i*tau/8
  screw(a,.154*sin(t),.154*cos(t),.021,.012)
  if(i%2===1)rod(a,M.rust,[0,0,.103],[.133*sin(t),.133*cos(t),.129],.014,9)
 }
 mesh(a,new T.TorusGeometry(.134,.015,12,40),M.rust,0,0,.131)
 cyl(a,M.chrome,0,0,.092,.047,.083,8,H)
 cyl(a,M.iron,0,0,.123,.029,.046,6,H)
}
export function hatchDetail(container,door,id){
 const outer=id==='outer'
 for(let s of [-1,1]){
  const g=group(door,.111*s,0,0);g.rotation.y=s*H
  // Inspection window, two independently fixed metal compression rings and neoprene gasket.
  for(let side of [-1,1]){
   round(g,M.strut,0,1.63+side*.335,.043,1.508,.082,.074,.017)
   box(g,M.iron,0,1.63+side*.312,.085,1.436,.016,.022)
   box(g,M.rubber,0,1.63+side*.274,.052,1.276,.023,.033)
   for(let i=-5;i<=5;i++)screw(g,.132*i,1.63+side*.344,.084,.014)
   round(g,M.strut,.727*side,1.626,.043,.091,.675,.074,.014)
   for(let i=-1;i<=1;i++)screw(g,.729*side,1.63+i*.19,.084,.014)
   for(let i=0;i<3;i++){
    let y=.395+.943*i
    round(g,M.iron,side*1.15,y,.101,.281,.267,.084,.024)
    box(g,M.dark,side*1.15,y,.154,.277,.11,.043)
    box(g,M.black,side*1.15,y,.184,.194,.049,.025)
    for(let t of [-1,1]){
     screw(g,side*1.15+t*.082,y+.093,.151,.017)
     screw(g,side*1.15+t*.082,y-.093,.151,.017)
    }
   }
   pipe(g,M.strut,[[side*.936,1.19,.027],[side*.936,1.266,.174],[side*.936,1.903,.174],[side*.936,1.991,.023]],.029,22)
   cyl(g,M.amber,side*.936,1.591,.178,.035,.437,20)
   for(let y of [1.187,1.997])cyl(g,M.dark,side*.936,y,.036,.063,.063,24,H)
   for(let i=0;i<5;i++)box(g,M.black,side*.54,.206+i*.029,.026,.773,.018,.022)
  }
  round(g,M.dark,0,2.328,.034,1.767,.482,.087,.045)
  let tag=transfer('door-'+id,1536,374,({label,line,rect,bands,frame})=>{
   rect(0,0,1536,374,'#181d1c')
   bands(17,12,140,349,62)
   label(outer?'舱外出口':'左舷气闸',201,148,166,'#e6e9da')
   label(outer?'O U T E R    H A T C H':'P O R T    A I R L O C K',205,292,48,'#eabe83')
   line(1029,44,1029,335,'#81847b',4)
   label(outer?'02':'01',1264,202,248,'#bbc4b9','center')
  },.53)
  face(g,tag,0,2.328,.081,1.75,.432)
  for(let side of [-1,1])screw(g,.844*side,2.322,.086,.021)
  wheel(g,.576,.868,.039)
  face(g,caution,-.482,.958,.022,.732,.253)
  face(g,row,-.632,.679,.023,.362,.126)
  face(g,note,0,.402,.032,1.42,.167)

  const frame=group(container,s*.34,0,0)
  frame.rotation.y=s*H
  for(let j of [-1,1]){
   box(frame,M.iron,1.385*j,1.447,0,.108,2.842,.126)
   face(frame,chevron,1.385*j,1.446,.067,.101,2.824)
   for(let i=0;i<11;i++)screw(frame,j*1.473,.2+i*.229,.027,.018)
   for(let y of [.26,2.41]){
    round(frame,M.dark,j*1.623,y,.021,.36,.271,.171,.023)
    box(frame,M.iron,j*1.623,y,.098,.34,.159,.064)
    for(let m of [-1,1])screw(frame,j*1.623+m*.106,y,.139,.021)
   }
  }
  face(frame,M.rack,-.966,3.156,.017,1.016,.495)
  face(frame,M.rack,.966,3.156,.017,1.016,.495,0,0,PI)
  for(let i=0;i<3;i++){
   box(frame,M.carbon,0,3.039+.117*i,.031,.701,.096,.084)
   box(frame,i===0?M.led:i===1?M.cyan:M.strut,0,3.039+.117*i,.078,.62,.023,.024)
  }
  batch(frame)
 }
}
export function sealChamber(e){
 const deck=e.rooms[0]
 let groupA=group(deck)
 for(let k of [-1,1]){
  const z=-69+1.828*k
  let b=group(groupA,-13.55,6,z);b.rotation.y=k>0?PI:0
  for(let i of [-1,1]){
   let x=i*.824
   face(b,M.rack,x,2.179,-.124,1.088,.47)
   box(b,M.dark,x,.598,-.211,1.302,.948,.21)
   face(b,M.grid,x,.598,-.093,1.242,.821)
   for(let j of [-1,1])box(b,M.iron,x,.573+j*.396,-.079,1.224,.041,.069)
   for(let j=0;j<6;j++)box(b,M.black,x,.34+.107*j,-.059,1.17,.022,.064,.17)
  }
  for(let i=0;i<4;i++){
   const y=2.651+.108*i
   rod(b,i===1?M.amber:i===2?M.chrome:M.strut,[-2.02,y,-.057],[2.02,y,-.057],.044)
   for(let j of [-1,1])box(b,M.dark,j*1.45,y,-.053,.061,.112,.134)
  }
  for(let j of [-1,1])cyl(b,M.iron,j*1.503,1.44,-.016,.039,.8,16)
  const y=9.057
  box(groupA,M.strut,-13.5,y,-69+.84*k,4.493,.24,.61)
  box(groupA,M.lamp,-13.5,y-.123,-69+.84*k,3.836,.029,.251)
 }
 box(groupA,M.carbon,-13.5,9.277,-69,4.701,.238,3.91)
 for(let i=-1;i<=1;i++)box(groupA,M.grid,-13.5+i*1.3,9.12,-69,1.251,.1,1.24)
 for(let i=0;i<2;i++)face(groupA,M.deck,-14.54+2.078*i,6.024,-69,1.981,2.534,-H)
 for(let s of [-1,1]){
  for(let x of [-11,-16]){
   box(groupA,M.iron,x+.38*s,6.027,-69,.134,.047,2.58)
   for(let k=0;k<11;k++)box(groupA,M.black,x+.38*s,6.053,-70.1+k*.22,.091,.026,.103)
  }
 }
 batch(groupA)
}
