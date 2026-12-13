import * as T from 'three'
import {canvas,clamp,abs,max,PI,rad,sin,cos,v} from './art.js'
import {worldLight as L} from './surfaces.js'
import {destinations as worlds} from './worlds.js'
import {height} from './geology.js'
const white='#e7f2ef',aqua='#7ae6ee',green='#93eab9',amber='#ffc670',orange='#ea7337',grey='#8eacb5',line='#385361',panel='#132328',black='#02090d'
const degrees=t=>String(Math.round(t%360+360)%360).padStart(3,'0')
const figure=x=>abs(x)>=1000000?(x/1e6).toFixed(2):abs(x)>=1e4?(x/1000).toFixed(1):abs(x)>=100?Math.round(x).toString():x.toFixed(1)
const units=(x,t='m')=>(abs(x)>=1e6?'M':abs(x)>=1e4?'k':'')+t
const chartCache=new Map()
function contour(world){
 if(chartCache.has(world.i))return chartCache.get(world.i)
 const c=document.createElement('canvas');c.width=c.height=300
 const g=c.getContext('2d'),img=g.createImageData(300,300)
 let h=new Float32Array(300*300)
 for(let i=0;i<h.length;i++)h[i]=height(world,(i%300-150)*35,((i/300|0)-150)*35,false)
 for(let j=301;j<h.length;j++){
  let y=h[j],d=y-h[j-1],e=y-h[j-300]
  let relief=clamp(.37+.003*(e-d)+.00022*y,0,1)
  let stroke=abs(Math.round(y/90)*90-y)<Math.min(7,Math.abs(d)+Math.abs(e))*.78
  let k=y<0&&world.wet?0:stroke?1:relief
  img.data.set([8+k*38,21+k*88,29+k*97,255],4*j)
 }
 g.putImageData(img,0,0);chartCache.set(world.i,c);return c
}
function graphics(c){
 const txt=(t,x,y,size=18,col=white,align='left',weight=550,limit=1000)=>{
  c.fillStyle=col;c.textAlign=align;c.font=weight+' '+size+'px "Bahnschrift","Microsoft YaHei UI","Consolas",sans-serif'
  c.fillText(t,x,y,limit)
 }
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const stroke=(a,b,d,e,col=line,width=1.4)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
 const poly=(ps,col,w,fill=false)=>{
  c.beginPath();for(let [x,y] of ps)c.lineTo(x,y)
  if(fill){c.fillStyle=col;c.closePath();c.fill()}else{c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 }
 const arc=(x,y,r,start=0,end=PI*2,color=grey,width=2)=>{
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 const badge=(x,y,w,t,col=green,bg=panel,sz=16)=>{rect(x,y,w,31,bg);txt(t,x+w/2,y+22,sz,col,'center',600,w-6)}
 const frame=(x,y,w,h,col=line,t=1.4)=>{c.strokeStyle=col;c.lineWidth=t;c.strokeRect(x,y,w,h)}
 return {txt,rect,stroke,poly,arc,badge,frame}
}
function dial(g,x,y,r,val,id,col){
 let {stroke,txt,arc,rect}=g
 let start=.71*PI,span=1.58*PI,t=start+span*val
 arc(x,y,r-3,start,start+span,'#233c49',12)
 arc(x,y,r-3,start,t,col,9)
 arc(x,y,r+7,start+.892*span,start+span,orange,3)
 for(let i=0;i<=40;i++){
  let a=start+span*i/40,k=i%5?3:10
  stroke(x+(r-6)*cos(a),y+(r-6)*sin(a),x+(r-6-k)*cos(a),y+(r-6-k)*sin(a),i%5?grey:white,i%5?1.2:2.25)
 }
 stroke(x+(r-28)*cos(t),y+(r-28)*sin(t),x+(r+4)*cos(t),y+(r+4)*sin(t),white,4)
 txt(id,x,y-7,16,grey,'center')
 txt((val*100).toFixed(1),x,y+25,31,white,'center')
}
function propulsion(c,g,s){
 let {txt,rect,stroke,badge,frame,arc,poly}=g
 let p=s.power?clamp(s.main||0):0
 let names=['L2','L1','R1','R2']
 let rate=n=>p*(.995+.0038*sin(s.time*2.03+n*14)+.0022*cos(s.time+n))
 for(let i=0;i<4;i++){
  let x=104+i*196,a=rate(i)
  dial(g,x,140,72,a,'ENG  '+names[i],s.boost?amber:green)
  txt(s.power?(p>.001?'RUN':'STBY'):'COLD',x,208,15,s.power?green:grey,'center')
  if(i!==3)stroke(x+98,65,x+98,224)
 }
 stroke(12,231,788,231)
 txt('升力组     VERTICAL',19,260,18,grey)
 txt('LOAD    %',400,260,16,aqua,'right')
 for(let i=0;i<6;i++){
  let y=281+i*23,h=s.liftBanks?.[i]||0
  txt('V0'+(i+1),20,y+9,15,white)
  for(let j=0;j<30;j++)rect(71+9*j,y-2,7,10,h*30>j?(j>25?amber:aqua):panel)
  txt((100*h).toFixed(1),400,y+9,16,white,'right')
 }
 stroke(416,243,416,412)
 txt('热负荷     THERMAL',436,260,18,grey)
 txt('K',774,260,16,amber,'right')
 for(let j=0;j<7;j++)stroke(438,275+j*16,775,275+j*16,'#1c353b')
 for(let j=0;j<12;j++)stroke(441+j*30,275,441+j*30,382,'#1c353b')
 for(let i=0;i<3;i++){
  let pts=[]
  for(let j=0;j<=68;j++){
   let t=s.time+j*.12
   pts.push([438+j*4.95,371-p*(51+i*7)-6*i-6*p*sin(i+t)-s.heat*17-1.51*sin(i+45*t)])
  }
  poly(pts,[aqua,green,amber][i],2)
 }
 txt('CORE',438,409,15,grey);txt(Math.round(279+p*677)+' K',506,409,18,white)
 txt('SKIN',615,409,15,grey);txt(Math.round(255+s.heat*1200)+' K',763,409,18,amber,'right')
}
function attitude(c,g,s,hdg){
 const {txt,rect,stroke,arc,poly,frame,badge}=g
 const X=398,Y=231
 rect(185,58,426,343,'#111e24')
 c.save();c.beginPath();c.rect(187,60,422,339);c.clip()
 c.translate(X,Y);c.rotate(-s.roll)
 let off=clamp(s.pitch/rad,-75,75)*5.76
 let sky=c.createLinearGradient(0,off-234,0,off+3)
 sky.addColorStop(0,'#12315a');sky.addColorStop(.92,'#417ea2');sky.addColorStop(1,'#9bbbc2')
 let soil=c.createLinearGradient(0,off,0,off+192)
 soil.addColorStop(0,'#896446');soil.addColorStop(1,'#452e25')
 rect(-530,-900,1060,900+off,sky);rect(-530,off,1060,900,soil)
 stroke(-410,off,410,off,white,3)
 for(let i=-18;i<=18;i++){
  if(!i)continue
  let y=off-i*28.8,h=i%2?26:56
  if(i<0)c.setLineDash([8,4])
  stroke(-h,y,h,y,white,i%2?1.5:2)
  c.setLineDash([])
  if(i%2===0)for(let a of [1,-1]){
   txt(Math.abs(i)*5,h*a+12*a,y+6,17,white,a===1?'left':'right')
   stroke(a*h,y,a*h,y+(i>0?6:-6),white,2)
  }
 }
 c.restore()
 arc(X,Y,151,-PI*.79,-PI*.21,white,1.6)
 for(let i of [-45,-30,-20,-10,0,10,20,30,45]){
  let a=i*rad,r=i%15?157:165;stroke(X+sin(a)*151,Y-cos(a)*151,X+sin(a)*r,Y-cos(a)*r,white,2.4)
 }
 let a=clamp(-s.roll,-1.21,1.21)
 c.save();c.translate(X,Y);c.rotate(a);poly([[0,-151],[-9,-136],[9,-136]],amber,1,true);c.restore()
 for(let i of [-1,1]){
  const pts=[[X+134*i,Y],[X+51*i,Y],[X+51*i,Y+16]]
  poly(pts,'#0b1623',11);poly(pts,'#ffe585',5)
 }
 poly([[X-24,Y+14],[X,Y],[X+24,Y+14]],'#181b24',12)
 poly([[X-24,Y+14],[X,Y],[X+24,Y+14]],'#ffd575',6)
 arc(X,Y,5,0,PI*2,white,2)
 let h=s.vel.y
 for(let j=0;j<2;j++){
  const q=j?s.agl:s.horiz,sign=j?1:-1,x=j?622:174,k=j?(q>5000?500:q>500?50:5):q>1100?100:10
  rect(x+(j?0:-150),61,150,335,'#142831')
  c.save();c.beginPath();c.rect(x+(j?0:-150),64,150,327);c.clip()
  for(let i=-10;i<=10;i++){
   let v=(Math.floor(q/k)+i)*k,t=Y-(v-q)/k*23
   if(v<0)continue
   let major=Math.round(v/k)%2===0
   stroke(x,t,x+sign*(major?19:9),t,major?white:grey,major?2.4:1.5)
   if(major&&t>103&&t<346)txt(figure(v),x+28*sign,t+6,17,grey,j?'left':'right')
  }
  c.restore()
  rect(x+(j?-1:-151),61,152,32,black)
  txt(j?'AGL   '+units(q):'GS   '+units(q,'m/s'),x+sign*76,83,18,aqua,'center')
  let pts=[[x-6*sign,Y],[x+11*sign,Y-26],[x+151*sign,Y-26],[x+151*sign,Y+26],[x+11*sign,Y+26],[x-6*sign,Y]]
  poly(pts,black,1,true);poly(pts,white,2)
  txt(figure(q),x+sign*82,Y+12,35,green,'center',630,125)
 }
 rect(23,356,150,40,black);txt('V/S',26,383,16,grey)
 txt((h>0?'+':'')+figure(h),166,384,24,h< -5&&s.agl<80?amber:white,'right',590,104)
 rect(622,356,153,40,black);txt('HDG',631,383,16,grey)
 txt(degrees(hdg)+'°',768,384,27,white,'right')
 for(let i=-12;i<=12;i++){
  let d=Math.floor(hdg/2)*2+i*2,x=X+(d-hdg)*7.49
  stroke(x,397,x,d%10?403:409,grey,1.7)
  if(d%10===0)txt(degrees(d),x,424,15,white,'center')
 }
 badge(343,392,111,degrees(hdg)+'°',white,'#16252f',22)
}
function navigation(c,g,s,hdg){
 const {txt,rect,stroke,arc,badge,poly,frame}=g
 let x=211,y=236,r=166
 c.save();c.beginPath();c.arc(x,y,r-3,0,PI*2);c.clip()
 c.translate(x,y);c.rotate(-hdg*rad)
 c.globalAlpha=.62;c.drawImage(contour(s.w),-177,-177,354,354);c.globalAlpha=1
 for(let i=-3;i<4;i++){stroke(-180,42*i,180,42*i,'#52777d',.84);stroke(42*i,-180,42*i,180,'#52777d',.84)}
 c.restore()
 for(let j=1;j<=3;j++){c.setLineDash(j<3?[4,6]:[]);arc(x,y,j*r/3,0,PI*2,j===3?white:'#699396',j===3?2:1.5)}
 for(let i=0;i<72;i++){
  let t=(5*i-hdg)*rad,d=r-(i%6?9:16)
  stroke(x+d*sin(t),y-d*cos(t),x+(r+3)*sin(t),y-(r+3)*cos(t),white,1.65)
  if(i%6===0)txt(i%18?degrees(i*5):'NESW'[i/18],x+(r-31)*sin(t),y-(r-31)*cos(t)+6,16,white,'center')
 }
 let dir=Math.atan2(s.site[0]-s.x,s.z-s.site[1])+s.yaw
 c.setLineDash([7,6]);stroke(x,y,x+Math.sin(dir)*159,y-Math.cos(dir)*159,amber,2.6);c.setLineDash([])
 arc(x+Math.sin(dir)*111,y-Math.cos(dir)*111,10,0,PI*2,amber,3)
 poly([[x-10,y+11],[x,y-22],[x+10,y+11],[x,y+6]],white,1,true)
 badge(x-44,52,88,degrees(hdg)+'°',white,black,20)
 let dest=worlds[s.target]||s.w
 txt('定位    FIX',429,85,18,grey);txt(s.w.code,774,85,19,aqua,'right')
 txt(s.w.name,426,133,37,white)
 txt('轨道高度',427,171,17,grey);txt(figure(s.alt)+' '+units(s.alt),772,172,24,white,'right')
 const indicated=s.indicatedSpeed??s.speed
 txt('速度',427,204,17,grey);txt(figure(indicated)+' '+units(indicated,'m/s'),772,205,24,white,'right')
 stroke(427,223,775,223)
 txt('目标    TO',428,253,19,amber);txt(s.locked?dest.code:'—',773,253,18,amber,'right')
 txt(s.locked?dest.name:'未锁定',427,295,34,white)
 txt('引导模式',428,337,18,grey);txt(s.onGround?'停机坪':s.route?'跃迁':s.burst?'脉冲推进':s.cruise?'巡航':s.guide?'自动引导':s.assist?'辅助驾驶':'惯性飞行',773,337,21,green,'right')
 txt('重力',428,375,18,grey);txt(s.w.g.toFixed(2)+'  m/s²',773,375,21,white,'right')
 rect(431,398,344,5,panel);rect(431,398,344*clamp(s.w.g/14),5,aqua)
}
function lock(c,g,s){
 const {txt,rect,stroke,arc,frame,badge,poly}=g
 for(let i=0;i<3;i++){
  let x=26+252*i
  txt(['舱内   CAB','气闸   LOCK','外部   EXT'][i],x,92,20,grey)
  txt(i===0?'101':i===1?Math.round(s.pressure*101):Math.round(s.w.air*101),x,137,40,i===1?aqua:white)
  txt('kPa',x+115,136,17,grey)
 }
 for(let i=0;i<7;i++){let y=175+i*19;rect(45,y,693,15,'#0f252b')}
 frame(42,170,690,144,grey,2)
 rect(299,171+139*(1-s.pressure),175,139*s.pressure,'#215052')
 for(let j of [-1,1]){
  let x=386+104*j,q=j<0?s.inner:s.outer
  rect(x-11,169,22,146,black)
  rect(x-6,167,12,145*(1-q),q>.01?amber:green)
  txt(j===-1?'内门':'外门',x,348,20,white,'center')
  badge(x-70,365,140,q<.01?'闭锁':q>.99?'已开':'移动中',q>.01?amber:green)
 }
 stroke(490,310,490+s.ramp*185,310+s.ramp*63,amber,6)
 txt(Math.round(s.ramp*100)+'%',685,395,23,amber)
}
export function redraw(tex,kind,s){
 const c=tex.image.getContext('2d'),g=graphics(c)
 const {txt,rect,stroke,badge}=g
 c.save();c.scale(tex.image.width/800,tex.image.height/490)
 const hdg=(450-s.yaw/rad)%360
 rect(0,0,800,490,black)
 const t=['推进装置','主飞行显示','航向导航','左舷气闸'][kind],page=['ENG','PFD','NAV','ECS'][kind]
 rect(6,6,788,40,'#112329');rect(6,6,8,40,aqua)
 txt(t,28,34,23,white);txt(page,188,34,21,aqua);txt('D S   0 7',777,34,17,grey,'right')
 for(let j=0;j<3;j++)badge(308+j*105,10,96,[s.guide?'A/P':'MAN',s.assist?'SAS':'FREE',s.onGround?'GND':s.orbit?'ORB':'FLT'][j],j===0&&s.guide?amber:green,'#1c3537')
 ;[propulsion,attitude,navigation,lock][kind](c,g,s,hdg)
 stroke(14,435,786,435,grey)
 for(let i=0;i<4;i++){
  let on=[s.power,s.gear>.98,s.lights,s.assist][i],x=i*193+21
  rect(x,453,6,17,on?green:grey)
  txt(['主机','起落架','航灯','增稳'][i],x+14,470,19,white)
  txt([s.power?'RUN':'AUX',s.gear>.98?'DN':s.gear<.02?'UP':'TRV',on?'ON':'OFF',on?'ON':'OFF'][i],x+159,470,20,on?green:grey,'right')
 }
 c.restore();tex.needsUpdate=true
}
export function lcd(){
 const map=canvas(1024,628,undefined,false)
 map.anisotropy=4
 const m=new T.ShaderMaterial({
  uniforms:{lcd:{value:map},probe:L.roomCube,live:L.roomEnv,rot:L.toShip},
  vertexShader:`varying vec2 st;varying vec3 wp,wn;varying float depthW;
   void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;
   wn=(vec4(normalize(normalMatrix*normal),0.)*viewMatrix).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;depthW=1.+gl_Position.w;}`,
  fragmentShader:`varying vec2 st;varying vec3 wp,wn;varying float depthW;
   uniform sampler2D lcd;uniform samplerCube probe;uniform float live;uniform mat3 rot;
   void main(){
    gl_FragDepth=log2(max(.0001,depthW))/20.9315693;
    vec3 v=normalize(cameraPosition-wp),n=normalize(wn);
    float f=clamp(dot(v,n),0.,1.);
    vec2 q=st*2.-1.;
    vec3 raw=texture2D(lcd,st).rgb;
    float raster=1.-smoothstep(.00021,.0017,fwidth(st.y));
    float dots=1.-smoothstep(.00011,.00092,fwidth(st.x));
    vec3 col=pow(raw,vec3(1.88))*1.69*(.78+.22*f);
    col*=1.+.155*cos(1973.*st.y)*raster;
    col*=1.+.102*cos(vec3(0.,2.094,4.188)+st.x*3192.)*dots;
    vec3 ray=rot*reflect(-v,n);
    vec3 glass=textureLod(probe,ray,1.6).rgb*live;
    col+=vec3(.0011,.0041,.0063)+(.011+.23*pow(1.-f,4.))*glass;
    col+=vec3(.019,.037,.046)*pow(max(0.,dot(ray,normalize(vec3(.2,.55,.75)))),24.);
    col*=1.-.108*dot(q,q);
    col*=.53+.47*smoothstep(0.,.029,min(1.-abs(q.x),1.-abs(q.y)));
    gl_FragColor=vec4(col,1.);
   }`})
 m.map=map
 return m
}
