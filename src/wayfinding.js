import * as T from 'three'
import {M,round,cyl,rod,box,face,group,sin,cos,PI,canvas,paint,flat,clamp} from './art.js'
import {transfer,stencil} from './stencil.js'
import {screw} from './hardware.js'
const H=PI/2
const translation=[['穿梭机库','SHUTTLE BAY'],['地质样本','SPECIMEN ARCHIVE'],['居住甲板','CREW DECK'],['观景','OBSERVATION'],['作业甲板','OPERATIONS'],['舰桥甲板','BRIDGE DECK'],['升降厅','LIFT LOBBY'],['左舷气闸','PORT AIRLOCK'],['左舷出口','PORT EGRESS'],['出舱','AIRLOCK'],['勘测','GEOLOGY'],['船长室','COMMAND QUARTERS'],['机务','ENGINEERING'],['餐','MESS HALL'],['舰桥','COMMAND BRIDGE']]
const words={inner:'INNER HATCH',outer:'OUTER HATCH',suit:'LIFE SUPPORT',pressure:'PRESSURE',ramp:'GANGWAY',remote:'ACCESS',sample:'CORE BANK',cargo:'FLOODLIGHT',dim:'LIGHTS',blind:'BLINDS',dining:'MESS',reading:'READING'}
function directory(txt,k){
 let cn=txt.replace(/[\dA-Za-z→↑·\/\s]/g,'')
 let en=translation.find(a=>cn.includes(a[0]))?.[1]||'DECK ACCESS'
 if(txt.includes('BRIDGE'))cn='主舰桥'
 if(txt.includes('航图台'))cn='航图台　升降厅'
 if(txt.includes('机务'))cn='机务观察台'
 const direction=txt.includes('→')?1:txt.includes('↑')?2:0
 let clr=['#ecae64','#a6cebd','#bbd9e6'][k]
 return transfer('D'+txt+k,1536,240,({label,line,rect,frame,bands})=>{
  rect(0,0,1536,240,'#151c1f');rect(0,0,169,240,clr)
  rect(195,4,8,233,clr)
  label('0'+(k+1),83,106,111,'#1b2427','center',131,650)
  label('D E C K',83,186,29,'#1b2427','center',136)
  label(cn,249,99,109,'#ecefe6','left',965)
  label(en.split('').join(' '),254,191,36,clr,'left',1000)
  line(1280,25,1280,213,'#546368',4)
  if(direction===1){
   line(1339,119,1474,119,clr,20)
   line(1487,127,1410,54,clr,20);line(1486,111,1410,184,clr,20)
  }else if(direction===2){
   line(1400,186,1400,58,clr,20)
   line(1393,48,1471,124,clr,20);line(1407,48,1329,124,clr,20)
  }else{
   frame(1349,42,104,123,clr,10)
   line(1401,46,1401,150,clr,6)
   label('DS  07',1401,198,29,clr,'center')
  }
 },.79)
}
export function wayfinding(p,x,y,z,rotation,txt,col,w=2.6){
 const k=clamp(Math.floor((y-5.5)/5),0,2)
 const a=group(p,x,y,z);a.rotation.y=rotation
 let h=w*.161
 round(a,M.dark,0,0,0,w+.078,h+.057,.096,.018)
 round(a,M.iron,0,0,.044,w+.032,h+.024,.018,.006)
 face(a,directory(txt,k),0,0,.056,w,h)
 for(let side of [-1,1]){
  box(a,M.black,side*w*.466,h*.552,-.022,.063,.168,.132)
  const gap=Math.min(.929,Math.max(.19,(k===2?19.58:10.67+k*5)-y-h*.51))
  if(Math.abs(x)<.1&&z<-70){
   cyl(a,M.strut,side*w*.466,(h+gap)*.5,-.022,.018,gap)
   box(a,M.dark,side*w*.466,h*.5+gap,-.022,.207,.069,.28)
  }
  for(let sign of [-1,1])screw(a,side*(w*.5+.021),sign*h*.36,.05,.01)
 }
}
const machine=transfer('control-pad',416,126,({label,frame,rect,barcode})=>{
 rect(0,0,416,126,'#20282d')
 label('DS–07    /    ACCESS',17,37,32,'#eeeee4')
 barcode(18,79,184,27,'#99a09d')
 label('IP  68',388,91,24,'#b6b7a7','right')
},.27)
const press=transfer('pad-press',512,196,({label,frame,line})=>{
 frame(10,10,492,176,'#c9c5b4',4)
 label('执行',252,78,68,'#e5e5d5','center')
 label('E N T E R',254,146,27,'#e5e5d5','center')
},.36)
export function terminal(p,x,y,z,rot,text,key,col,r,interact,updates){
 let a=group(p,x,y,z);a.rotation.y=rot
 round(a,M.black,0,0,-.018,.399,.611,.116,.041)
 round(a,M.iron,0,0,.029,.378,.59,.091,.026)
 round(a,M.dark,0,0,.061,.352,.569,.049,.022)
 for(let j of [-1,1])for(let m of [-1,1])screw(a,j*.146,m*.249,.089,.009)
 round(a,M.black,0,.104,.087,.303,.213,.027,.016)
 round(a,M.glass,0,.105,.101,.282,.194,.01,.012)
 const tex=canvas(384,248)
 const mat=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.52,1.52,1.52)})
 face(a,mat,0,.105,.108,.267,.173)
 face(a,machine,0,-.211,.089,.211,.064)
 round(a,M.black,0,-.086,.093,.211,.113,.038,.016)
 round(a,M.strut,0,-.085,.117,.186,.089,.047,.014)
 face(a,press,0,-.085,.141,.172,.066)
 for(let d of [-1,1]){
  round(a,M.iron,d*.121,-.087,.109,.019,.153,.068,.008)
  box(a,M.black,d*.112,-.086,.106,.007,.149,.046)
  for(let m of [-1,1])screw(a,d*.121,-.087+m*.054,.145,.005)
 }
 const led=flat(0x84e4bf,1.36)
 box(a,led,0,.242,.09,.211,.009,.01)
 let old=''
 updates.push(s=>{
  let amount=s[key],prompt=typeof amount==='boolean'?amount?'接通':'待机':'就绪'
  let busy=false
  if(key==='inner'||key==='outer'||key==='ramp'){
   busy=amount>0&&amount<1;prompt=busy?Math.round(amount*100)+' %':amount===0?(key==='ramp'?'已收拢':'已闭锁'):(key==='ramp'?'已展开':'已开启')
  }else if(key==='pressure'){
   prompt=Math.round(s.pressure*101)+' kPa';busy=s.pressure!==s.pressureGoal
  }else if(key.startsWith('call')||key.startsWith('deck')){
   prompt='甲板   0'+Math.round(1+(s.liftY-6)/5)
   busy=s.liftY!==s.liftGoal
  }else if(key==='sample')prompt=s.stowed.length+'  /  20'
  else if(key==='remote')prompt=s.ramp>.93?'舷梯已放下':'呼叫就绪'

  if(old===prompt+busy)return
  old=prompt+busy
  const t=tex.image.getContext('2d'),accent=busy?'#ffc359':'#95e0c7'
  led.color.set(accent).multiplyScalar(1.52)
  t.fillStyle='#08151e';t.fillRect(0,0,384,248)
  t.fillStyle='#16313a';t.fillRect(0,0,384,52)
  t.textAlign='left';t.fillStyle=accent;t.font='600 25px Bahnschrift'
  t.fillText(words[key]||'LIFT  CTRL',14,36)
  for(let j=0;j<4;j++)t.fillRect(309+15*j,29-5*j,8,9+5*j)
  t.fillStyle='#ecf1e7';t.font='600 53px Microsoft YaHei';t.fillText(text,12,125,356)
  t.fillStyle=accent;t.font='500 43px "Bahnschrift","Microsoft YaHei"';t.fillText(prompt,16,202,330)
  t.fillStyle='#30535a';t.fillRect(12,221,360,5)
  t.fillStyle=accent;t.fillRect(12,221,360*(typeof amount==='number'?clamp(amount):1),5)
  tex.needsUpdate=true
 })
 interact(text,x+sin(rot)*.142,y,z+cos(rot)*.142,key,r)
 return a
}
