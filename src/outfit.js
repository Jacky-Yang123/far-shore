import {personalEffects} from './berths.js'
import * as T from 'three'
import {M,PI,face,group,cyl,rod,sphere,round,mesh,box,paint,flat,canvas,sin,cos,clamp,batch} from './art.js'
import {transfer,stencil} from './stencil.js'
import {engrave,screw,rotary} from './hardware.js'
import {pipe} from './machinery.js'
const H=PI*.5,ivory=paint(0xb9b5a4,.21,.44),navy=paint(0x24364c,.45,.45),terra=paint(0x894431,.56,.52),sage=paint(0x526567,.32,.43)
const digits=['01','02','03','04','05','06','07','08','09','10','11','12']
const card=transfer('storage',1024,516,({label,frame,line,bands,rect,barcode,w,h})=>{
 rect(0,0,w,h,'#bfbeb4')
 frame(12,10,1000,493,'#1b2223',8)
 rect(24,25,976,114,'#232b2c')
 label('航材    /    SUPPLIES',43,86,73,'#e0e4da')
 label('FS   07    •    RACK   235',45,206,55,'#161818')
 barcode(40,259,482,176,'#191e20')
 frame(554,271,414,163,'#242526',4)
 label('185  /  20',761,358,69,'#212424','center')
 bands(791,29,207,104,43)
},.127)
const check=transfer('brief',550,800,({label,frame,line,rect,barcode,w,h})=>{
 rect(0,0,w,h,'#cdc8b6')
 rect(14,12,w-28,99,'#273134')
 label('甲板值更',37,68,49)
 label('DS  07',515,69,43,'#eea565','right')
 for(let i=0;i<21;i++){
  let y=131+i*28
  rect(31,y,17,17,'#242725')
  line(72,y+8,158+Math.abs(Math.sin(23*i))*263,y+8,'#515253',6)
  line(419,y+8,505,y+8,'#414446',4)
 }
 barcode(39,743,294,32,'#252421')
},.021)
function bag(a,x,y,z,w,tag){
 const g=group(a,x,y,z)
 round(g,M.spacesuit,0,0,0,w*.985,w*.945,w*.313,w*.08)
 const f=face(g,M.bag,0,0,w*.159,w*.922,w*.887)
 const geom=f.geometry=f.geometry.clone(),uv=geom.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*.496+(tag%2)*.5+.002,uv.getY(j)*.49+(tag>>1)%2*.5+.004)
 for(let s of [-1,1]){
  box(g,M.harness,w*.389*s,0,w*.166,w*.041,w*.938,w*.044)
  box(g,M.iron,w*.389*s,-w*.151,w*.197,w*.069,w*.085,w*.019)
 }
 pipe(g,M.trim,[[-w*.14,w*.22,w*.16],[-w*.126,w*.218,w*.216],[w*.126,w*.218,w*.216],[w*.14,w*.22,w*.16]],w*.016,9)
 face(g,card,-w*.068,-w*.193,w*.164,w*.419,w*.212)
}
function duct(g,x,y,z,w,depth,m=M.grid){
 round(g,M.black,x,y,z,w,depth,.11,.032)
 face(g,m,x,y,z+.061,w-.055,depth-.046)
 for(let s of [-1,1])box(g,M.iron,x+s*(w*.5-.016),y,z+.066,.021,depth-.023,.035)
}
function liftFit(g){
 for(let s of [-1,1]){
  const wall=group(g,1.61*s,1.31,0)
  wall.rotation.y=-s*H
  for(let u of [-1,1]){
   box(wall,M.iron,1.72*u,.04,.014,.138,2.61,.096)
   for(let j=0;j<7;j++)screw(wall,1.72*u,-1.02+.327*j,.071,.014)
   box(wall,M.black,0,1.12*u,.012,3.64,.195,.101)
   for(let j=0;j<5;j++)face(wall,M.grid,(j-2)*.65,1.12*u,.068,.626,.126)
  }
  for(let i of [-1,0,1]){
   box(wall,M.dark,1.54*i,-.308,.049,.146,.092,.179)
   for(let k of [-1,1])screw(wall,1.54*i+k*.05,-.305,.142,.012)
  }
  face(wall,card,s*.949,.424,.016,.348,.186)
  box(wall,M.amber,.88*s,.177,.016,1.2,.034,.018)
 }
 const sign=transfer('elevator',1472,172,({rect,label,frame,barcode,w,h})=>{
  rect(0,0,w,h,'#111b20');frame(4,4,w-8,h-8,'#8e9a9e')
  label('升降机   /   A',30,93,69)
  label('LIFT  01    •    2 400 kg',800,93,44,'#b6cacc','center')
  barcode(1164,49,261,75,'#c9caba')
 },.74)
 face(g,sign,0,2.439,1.872,2.624,.307,0,PI)
 box(g,M.black,0,.577,1.823,3.131,.604,.133)
 for(let i=-1;i<=1;i++){
  face(g,M.rack,i*.973,.577,1.742,.945,.534,0,PI)
  box(g,M.iron,i*.824,1.988,1.887,.686,.411,.043)
  box(g,M.strut,i*.824,1.352,1.88,.668,.814,.051)
  box(g,M.amber,i*.824,1.763,1.838,.654,.024,.046)
  for(let s of [-1,1]){
   cyl(g,M.chrome,i*.824+s*.307,1.348,1.826,.011,.65,10)
   for(let j of [-1,1])cyl(g,M.iron,i*.824+s*.307,1.348+j*.321,1.826,.019,.077,12)
  }
 }
 for(let k=0;k<5;k++)box(g,k%2?M.dark:M.strut,0,2.695,-1.58+k*.721,2.141,.115,.705)
}
export {liftFit}
function cargo(p){
 for(let side of [-1,1]){
  for(let i=0;i<5;i++){
   let a=group(p,4.46*side,7.39,-82-i*5.42);a.rotation.y=-side*H
   round(a,M.dark,0,0,.038,4.832,2.5,.141,.034)
   for(let s of [-1,1]){
    box(a,M.iron,0,s*1.255,.18,4.921,.086,.276)
    box(a,M.iron,s*2.392,0,.18,.092,2.557,.246)
    for(let j=0;j<9;j++){
     screw(a,s*2.392,-1.14+j*.28,.316,.03)
    }
   }
   for(let j=0;j<4;j++){
    const x=(j-1.5)*1.129
    if((i+j+side+2)%3){
     for(let k=0;k<2;k++)bag(a,x,(k-.5)*1.17,.201,1.108,i+j+k)
    }else{
     box(a,M.patina,x,0,.171,1.104,2.311,.196)
     for(let k=-3;k<=3;k++)box(a,M.dark,x+k*.137,0,.274,.071,2.241,.055)
     box(a,M.strut,x,-.58,.301,.904,.447,.048)
     face(a,card,x,-.58,.333,.786,.389)
     for(let m of [-1,1])rod(a,M.iron,[x+.453*m,-.8,.36],[x+.453*m,.768,.36],.029)
    }
   }
   for(let j of [-1,1]){
    box(a,M.patina,j*1.121,.008,.448,.092,2.48,.045)
    box(a,M.strut,j*1.121,.172,.485,.173,.218,.063)
    box(a,M.black,j*1.121,.191,.528,.091,.112,.033)
   }
   face(a,noteHold,0,1.038,.462,1.621,.251)
  }
  let frame=group(p,-8.405,7.37,side<0?-71.932:-66.156)
  frame.rotation.y=side>0?PI:0
  for(let i=0;i<6;i++){
   let x=(i-2.5)*.757
   round(frame,M.strut,x,0,0,.719,2.426,.03,.012)
   face(frame,M.grid,x,-.883,.022,.597,.38)
   box(frame,M.dark,x+.205,.022,.025,.104,.361,.048)
   cyl(frame,M.iron,x+.205,.017,.092,.025,.199,16)
   for(let j of [-1,1])box(frame,M.chrome,x+.205,.017+j*.091,.064,.068,.033,.076)
   box(frame,M.black,x,.603,.039,.596,.396,.043)
   stencil(frame,'EVA   '+digits[i+(side>0?0:6)],x,.637,.067,.481,.114,0,0,'#f9e5b6',.68)
   face(frame,card,x-.062,.197,.029,.251,.126)
   for(let k=0;k<6;k++)box(frame,M.carbon,x,.874+k*.041,.027,.513,.019,.016)
   box(frame,M.amber,x,.465,.069,.505,.026,.026)
  }
  for(let j=0;j<7;j++){
   let z=-82.11-j*3.97
   for(let k=0;k<4;k++){
    let x=(2.32+k*.173)*side
    cyl(p,k===2?terra:M.iron,x,9.782,z,.071,3.99,10,H)
    cyl(p,M.strut,x,9.782,z-.46,.081,.137,10,H)
   }
   box(p,M.carbon,2.67*side,9.713,z-.426,.92,.079,.145)
  }
  for(let j=0;j<4;j++){
   let x=-6.8-j*.967
   cyl(p,M.dark,x,9.34,-69+side*1.926,.049,3.3,10,0,H)
   box(p,M.strut,x,9.481,-69+side*1.226,.136,.265,1.916)
   box(p,M.lamp,x,9.341,-69+side*1.24,.102,.029,1.593)
  }
 }
}
const noteHold=transfer('hold-tag',960,144,({label,bands,rect})=>{
 rect(0,0,960,144,'#202224')
 label('货物系固   •   RESTRAIN',155,79,61,'#e1d9ca','left',650)
 bands(12,11,119,122,43);bands(832,11,118,122,43)
},.34)
function folder(p,x,y,z,angle=0){
 const g=group(p,x,y,z);g.rotation.y=angle
 round(g,navy,0,.014,0,.249,.025,.324,.009)
 box(g,ivory,0,.031,0,.217,.013,.299)
 face(g,check,0,.038,0,.215,.29,-H)
 box(g,M.iron,0,.047,-.141,.169,.016,.029)
}
function flask(g,x,y,z,j){
 cyl(g,j%3?ivory:terra,x,y+.121,z,.052,.23,28)
 cyl(g,M.strut,x,y+.21,z,.057,.047,24,0,0,.79)
 cyl(g,M.iron,x,y+.257,z,.037,.048,24)
 cyl(g,M.black,x,y+.286,z,.039,.018,24)
 cyl(g,j%3?navy:ivory,x,y+.063,z,.053,.032,24)
}
function meal(p){
 for(let j=0;j<3;j++){
  let z=-87-j*7
  for(let side of [-1,1]){
   const a=group(p,1.65,11.897,z+side*.342);a.rotation.y=side===1?0:PI
   round(a,M.trim,-.319,.008,0,.611,.016,.405,.008)
   cyl(a,M.strut,-.321,.024,0,.177,.027,36)
   cyl(a,ivory,-.321,.054,0,.137,.05,36,0,0,1.19)
   cyl(a,M.iron,-.321,.082,0,.136,.008,36)
   rod(a,M.chrome,[-.562,.038,-.136],[-.562,.038,.136],.009)
   flask(a,.127,0,-.042,j)
   if(side===1)folder(a,.49,0,.023,.137)
   for(let i of [-1,1]){
    round(a,M.dark,i*1.071,.03,-.116,.153,.046,.151,.016)
    cyl(a,M.iron,i*1.071,.116,-.116,.039,.159,16)
    cyl(a,M.black,i*1.071,.202,-.116,.039,.018,18)
   }
  }
  const li=group(p,1.65,13.565,z)
  round(li,M.iron,0,0,0,3.712,.125,.478,.044)
  for(let k=0;k<9;k++)box(li,M.iron,(k-4)*.406,-.104,0,.015,.093,.372)
  for(let side of [-1,1])box(li,M.dark,0,-.037,side*.193,3.632,.175,.077)
 }

 for(let i=0;i<7;i++){
  let z=-89-2.68*i
  const a=group(p,-4.91,12.129,z);a.rotation.y=H
  flask(a,.914,0,.31,i);flask(a,-.916,0,.221,i+1)
  if(i%2===0){
   round(a,M.black,.0,.417,.354,.841,.463,.032,.023)
   face(a,M.rack,0,.417,.373,.815,.429)
   box(a,M.cyan,.235,.568,.389,.126,.009,.019)
   for(let n of [-1,1])box(a,M.iron,.388*n,.392,.418,.027,.336,.063)
  }
  face(a,card,.293,1.396,-.156,.271,.135)
  for(let u of [-1,1]){
   box(a,M.dark,.73*u,1.251,-.142,.283,.063,.024)
   box(a,M.iron,.73*u,1.251,-.11,.231,.046,.054)
  }
 }
}
function research(env){
 let p=env.rooms[1]
 for(let j=0;j<5;j++){
  let z=-84-j*5
  let a=group(p,-14.45,12.14,z);a.rotation.y=H
  for(let n=-2;n<=2;n++){
   const x=n*.88
   round(a,M.iron,x,.489,-.011,.789,1,.051,.023)
   const b=group(a,x,.524,.021)
   box(b,M.black,0,0,0,.73,.814,.028)
   face(b,M.rack,0,-.312,.016,.7,.151)
   box(b,M.strut,0,0,.028,.635,.549,.05)
   box(b,M.glass,0,0,.064,.57,.47,.018)
   box(b,M.blue,0,.232,.077,.546,.012,.017)
   for(let s of [-1,1])cyl(b,M.chrome,.331*s,0,.078,.013,.416,10)
   engrave(b,j===0?'CONTROL':('0'+(j*5-n-2)).slice(-2)+'   /   CORE',0,.333,.023,.411,.066)
   for(let k=0;k<4;k++)box(a,M.dark,x,-.244-.21*k,.677,.289,.049,.054)
  }
  round(a,M.dark,0,1.49,-.44,4.591,.748,.707,.047)
  for(let i=-2;i<=2;i++)duct(a,i*.89,1.465,-.04,.87,.699,i%2?M.rack:M.grid)
  for(let i of [-1,1])face(a,card,1.024*i,1.985,-.803,.454,.227)
  if(j>0){
   for(let i=0;i<6;i++)flask(a,.84+i*.168,.032,.381,i)
   folder(a,-1.42,.032,.371)
   let arm=group(a,-.44,.031,.372)
   round(arm,M.dark,0,.041,0,.508,.088,.276,.033)
   cyl(arm,M.chrome,-.173,.398,0,.023,.712,18)
   round(arm,ivory,-.073,.603,0,.28,.101,.112,.034)
   cyl(arm,M.strut,.034,.532,0,.063,.177,24)
   cyl(arm,M.carbon,.034,.417,0,.042,.116,24)
   cyl(arm,M.blue,.034,.359,0,.032,.007,24)
   cyl(arm,M.iron,.034,.165,0,.114,.049,28)
  }
 }
 folder(p,7.632,11.944,-80.589,-.15)
 flask(p,9.52,11.947,-80.222,1)
 for(let i=0;i<4;i++){
  let z=-84-i*7
  let b=group(p,13.36,12.208,z)
  for(let j of [-1,1]){
   box(b,M.wood,0,.651,1.244*j,4.162,2.52,.058)
   box(b,M.iron,0,1.908,1.244*j,4.198,.073,.086)
   round(b,M.spacesuit,1.215,.067,.41*j,.731,.267,.83,.13)
   box(b,M.harness,-1.141,.002,.593*j,.096,.05,.948)
  }
  for(let k=0;k<3;k++){
   let a=group(b,1.61,1.181,(k-1)*.736)
   a.rotation.y=-H
   bag(a,0,0,0,.687,i+k)
  }
  round(b,M.trim,-.119,0,0,2.718,.163,2.309,.066)
  for(let k=-3;k<=3;k++){
   round(b,M.wool,-.314,.104,.322*k,2.375,.159+sin(2*k)*.03,.363,.079)
  }
  box(b,M.harness,-.912,.165,0,.165,.071,2.346)
  box(b,M.harness,.471,.165,0,.165,.071,2.346)
  stencil(b,'0'+(i+1),-2.012,.71,-1.236,.397,.173,0,-H)
 }
}
export function outfit(env){
 cargo(env.rooms[0]);meal(env.rooms[1]);research(env);personalEffects(env,{folder,flask})
}
