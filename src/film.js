import {hardHat} from './helmet.js'
import {masterSwitch,stencil} from './stencil.js'
import * as T from 'three'
import {M,PI,group,mesh,box,round,cyl,rod,sphere,v,paint,flat,batch,label,clamp,ease,sin,cos,abs,mix,light} from './art.js'
import {suitTrim} from './optics.js'
import {SEAT} from './cabin.js'
const H=PI/2
const cues=[
 [5.9,0,'七号台','岱山，七号台。等最后一辆车过线。',4.4],
 [12.6,1,'船长','看见了。',1.9],
 [20.9,2,'副驾驶','内电稳定。',1.8],
 [30.4,3,'船长','下班了，慢点开。',2.1],
 [32.7,4,'引导车','一路顺风。',1.78],
 [34.6,5,'七号台','七号台清空。岱山，可以起飞。',3.65],
 [38.8,6,'船长','航向零九零。我们走。',3.4]
]
function officer(root,x,z){
 let g=group(root,x,16,z),suit=M.spacesuit,visor=paint(0x161f24,.86,.13)
 sphere(g,suit,0,.96,0,.292,.46,.191,24)
 round(g,M.carbon,0,1.02,-.14,.41,.42,.124,.047)
 for(let i of [-1,1]){
  sphere(g,M.cream,i*.278,1.205,0,.147,.152,.175)
  rod(g,suit,[i*.274,1.16,0],[i*.353,.87,-.126],.104,14)
  rod(g,suit,[i*.353,.87,-.126],[i*.41,.88,-.397],.089,14)
  for(let y of [.95,.99,1.03,1.07])cyl(g,M.dark,.322*i,y,-.076,.113,.021,18,.31,.28*i)
  box(g,M.amber,i*.395,1.23,-.009,.027,.061,.157)
  cyl(g,M.strut,i*.224,1.51,-.048,.108,.076,30,0,H)
  cyl(g,M.chrome,i*.266,1.51,-.048,.076,.027,24,0,H)
  cyl(g,M.dark,i*.281,1.51,-.048,.061,.009,24,0,H)
 }
 for(let [y,color] of [[1.271,M.strut],[1.303,M.chrome],[1.331,M.black]])cyl(g,color,0,y,0,.229,.028,36)
 suitTrim(g)
 hardHat(g)
 sphere(g,paint(0x9ca3a5,.32,.44),0,1.542,-.027,.244,.26,.252,44)
 sphere(g,M.carbon,0,1.546,-.085,.238,.21,.249,44)
 sphere(g,visor,0,1.541,-.109,.232,.191,.241,64)
 for(let j=-5;j<=5;j++)box(g,M.iron,j*.023,1.561,.218-.105*j*j*.012,.012,.067,.015)
 round(g,M.strut,0,1.41,.177,.213,.081,.06,.016)
 box(g,M.led,0,1.44,.213,.061,.007,.007)
 label(g,'DS–07',0,1.399,.209,.123,.032)
 return batch(g)
}
import {glove} from './glove.js'
export function film(ship,port,cam,input,cabin){
 const captain=officer(cabin.c,0,-106.22)
 const copilot=officer(cabin.c,-3.57,-105.91)
 const hand=glove(cabin.c)
 let a=group(cabin.c,-.876,16.705,-106.677)
 let plate=group(a)
 round(plate,M.dark,0,0,0,.465,.041,.192,.011)
 let switches=[],leds=[]
 for(let j=0;j<3;j++){
  let x=(j-1)*.129
  let lever=group(a,x,.036,0)
  cyl(lever,M.chrome,0,.033,0,.007,.068,40)
  let led=flat(0xffaf38,1.75);leds.push(led)
  switches.push(lever)
  for(let i of [-1,1]){
   const u=x+i*.055,path=new T.CurvePath(),pt=(z,h)=>v(u,h,z)
   path.add(new T.LineCurve3(pt(-.068,.026),pt(-.068,.035)))
   path.add(new T.QuadraticBezierCurve3(pt(-.068,.035),pt(-.068,.043),pt(-.060,.043)))
   path.add(new T.LineCurve3(pt(-.060,.043),pt(.060,.043)))
   path.add(new T.QuadraticBezierCurve3(pt(.060,.043),pt(.068,.043),pt(.068,.035)))
   path.add(new T.LineCurve3(pt(.068,.035),pt(.068,.026)))
   mesh(plate,new T.TubeGeometry(path,100,.0031,24,false),M.iron)
   for(let k of [-1,1])cyl(plate,M.strut,u,.0279,k*.068,.00456,.0024,36,0,0,.81)
  }
 }
 for(let i of [-1,1])for(let k of [-1,1]){
  const x=i*.217,z=k*.082
  cyl(plate,M.black,x,.02155,z,.006,.0009,40)
  cyl(plate,M.iron,x,.02225,z,.0054,.0012,40,0,0,.87)
  box(plate,M.dark,x,.02289,z,.0012,.00016,.0068,0,.55+i*.53-k*.27)
 }
 const cap=group(a,.129,.027,-.046)
 round(cap,M.rust,0,.079,.043,.101,.011,.119,.004)
 box(cap,M.rust,0,.045,0,.101,.072,.013)
 masterSwitch(plate,switches,cap,leds)
 batch(plate);batch(cap)
 const cpt=$('captions'),skip=$('cutscene')
 function $(id){return document.getElementById(id)}
 let prev=-1
 function stop(){
  skip.hidden=cpt.hidden=hand.visible=captain.visible=false
  skip.hidden=cpt.hidden=true
  for(let q of switches)q.rotation.x=-.48
  cap.rotation.x=-1.26
  for(let l of leds)l.color.set(0xffeed1).multiplyScalar(2.31)
  prev=-1
 }
 stop()
 function run(t,s){
  let shot=(from,to,fov)=>{
   cam.position.set(...from);cam.up.set(0,1,0);cam.lookAt(...to);cam.fov=fov
  }
  skip.hidden=false;skip.textContent='空格　跳过'
  let line=cues.find(([a,i,n,text,d])=>t>=a&&t<a+d)
  cpt.hidden=!line||!input.prefs.captions
  if(line)cpt.textContent=line[2]+'　　'+line[3]
  for(let [a,i] of cues)if(prev<a&&t>=a)input.sound.speak(i)
  for(let a of [1.81,17.5,19.57,25.77,29.28,29.93,33.82,36.22,38.51,39.64])if(prev<a&&t>=a)input.sound.click(a===33.82||a===36.22)
  for(let i=0;i<3;i++){
   let a=[17.5,19.57,39.64][i],k=ease(a-.08,a+.14,t)
   switches[i].rotation.x=mix(.54,-.49,k)
   leds[i].color.set(t>a+.34?0xffe9cc:0xee8127).multiplyScalar(1.87)
  }
  cap.rotation.x=-1.38*ease(38.1,38.83,t)
  s.lights=(t>=30.35&&t<=30.73)||(t>31.04&&t<31.41)
  captain.visible=t>=11&&t<16
  captain.rotation.y=-.23-.31*ease(11.1,13.6,t)+.065*ease(13.68,14.57,t)
  copilot.rotation.y=.074+.443*ease(19.68,20.87,t)-.46*ease(22.14,23.06,t)
  hand.visible=t>=16&&t<20.56||t>=29&&t<30.27||t>=38&&t<40.1
  if(t<5){
   shot([-2.5+.18*t,.58,-103.52],[-1.2,-.7+ease(.8,4.2,t)*2.31,-126],27)
  }else if(t<11){
   let k=ease(5,11,t)
   shot([160-7*k,3.3+k*8,-190],[0,9+k*14,-31],40.1)
  }else if(t<16){
   let k=ease(11,16,t)
   shot([.668-.071*k,17.643,-105.668],[.191,17.456,-106.483],49)
  }else if(t<23){
   let k=ease(16.3,20.9,t)
   let dx=.129*ease(18.08,19,t)-.129
   let f=ease(16.78,17.51,t)-ease(17.53,18.03,t)+ease(19.08,19.59,t)-ease(19.7,20.24,t)
   hand.position.set(-.933+dx,16.951-.168*f, -106.49-.066*f)
   hand.rotation.set(.18,0,0)
   if(t<20.61)shot([-.68-.147*k,17.17,-106.377],[-.899,16.75,-106.664],35)
   else shot([-.11,16.954,-106.56],[0,16.68,-107.395],31)
  }else if(t<29){
   let k=ease(23,29,t)
   shot([9.7,21.84,-121.74],[63+k*5,1.84,-218],11-k*5)
  }else if(t<30.27){
   hand.position.set(.72,16.989-.022*sin(t*10),-106.692)
   hand.rotation.set(.39,0,0)
   shot([.35,17.22,-106.49],[.748,16.93,-106.82],32)
  }else if(t<33){
   shot([.37,18.864,-109.21],[67,3.1,-221],22)
  }else if(t<38){
   let k=ease(33,38,t)
   shot([-42-k*12,28+k*2,-134],[-48,24,-82],38)
  }else if(t<40.1){
   let f=ease(38.89,39.66,t)-ease(39.7,40.16,t)
   hand.rotation.set(.14,0,0)
   hand.position.set(-.803,16.982-.194*f,-106.49-.064*f)
   shot([-.591,17.12,-106.42],[-.752,16.79,-106.69],34)
  }else{
   let k=ease(40.1,42.84,t)
   cam.position.copy(SEAT)
   cam.rotation.set(mix(-.42,-.115,k),mix(-.19,0,k),0,'YXZ')
   cam.fov=mix(52,75,k)
  }
  prev=t
 }
 return {run,stop,hand,captain,copilot}
}
