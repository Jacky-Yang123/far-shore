import {kiln,runway,factory,roadGate,station,utilityTower,tractor,umbilical,cargoBox,pads} from './apron.js'
import {stencil,transfer} from './stencil.js'
import {apronMirror} from './puddles.js'
import * as T from 'three'
import {M,v,light,PI,tau,box,round,cyl,face,label,rod,paint,mesh,group,flat,canvas,rng,batch,sphere,cos,sin,abs,clamp,smooth,mix,ease} from './art.js'
const H=PI/2
function tower(p,x,z,h,m=M.cream){
 let g=group(p,x,0,z),n=Math.round(h/7),sy=h/n
 utilityTower(g,h)
 for(let i=0;i<=n;i++){
  let y=sy*i
  box(g,i%4?M.iron:M.amber,0,y,0,10,.55,10)
  for(let s of [-1,1]){
   if(i<n){
    rod(g,M.cream,[-4.4,y,s*4.4],[4.4,y+sy,s*4.4],.27,6)
    rod(g,M.cream,[4.4,y,s*4.4],[-4.4,y+sy,s*4.4],.27,6)
    rod(g,M.iron,[4.4*s,y,-4.4],[4.4*s,y+sy,4.4],.37,6)
    box(g,m,s*4.4,y+sy*.5,4.4,.81,sy,.85)
    box(g,m,s*4.4,y+sy*.5,-4.4,.81,sy,.85)
   }
   for(let j=0;j<2;j++){
    box(g,M.dark,0,y+.69+j*.54,s*4.8,9.6,.066,.066)
    box(g,M.dark,s*4.8,y+.69+j*.54,0,.066,.066,9.6)
   }
   box(g,i%3?M.lamp:M.led,s*4.9,y+.43,4.86,.38,.21,.58)
  }
 }
 for(let s of [-1,1]){
  cyl(g,M.iron,5.44*s,h*.5,1,.53,h+.77,10)
  cyl(g,M.chrome,5.47*s,h*.5,-.12,.35,h+.72,8)
  box(g,M.red,4.77*s,h+1.14,4.6,.31,.57,.38)
 }
 cyl(g,M.iron,0,h+4,0,.16,11,8);sphere(g,M.red,0,h+9.69,0,.35)
 box(g,M.dark,0,h-3.54,0,10,5.69,10)
 box(g,M.cream,0,h-3.64,0,10.51,5.77,10.5)
 for(let z of [-1,1]){box(g,M.glass,0,h-3.1,5.32*z,10.42,1.76,.16)
  for(let x=0;x<6;x++)box(g,M.lamp,x*1.59-4,h-3.3,5.43*z,.86,.19,.12)}
 return g
}
function tug(p){
 let a=group(p)
 tractor(a)
 round(a,M.carbon,0,.72,0,2.647,.62,5.44,.136)
 round(a,M.patina,0,1.285,0,2.79,.917,5.18,.109)
 for(let s of [-1,1]){
  for(let j=0;j<7;j++)box(a,M.black,s*1.402,1.18,-.64-j*.081,.027,.316,.043,.29)
  box(a,M.ivory,s*1.411,1.523,0,.019,.124,4.93)
  for(let j=0;j<5;j++)box(a,M.rubber,s*1.422,1.466,1.037+j*.198,.022,.245,.113,.49)
  round(a,M.dark,s*1.296,1.931,-.57,.12,1.04,.111,.021)
  round(a,M.dark,s*1.296,2.294,-1.966,.09,1.021,.111,.019)
  box(a,M.iron,s*1.271,1.951,-.923,.128,.104,3.12)
  box(a,M.chrome,s*1.396,1.658,-.166,.063,.061,.286)
  box(a,M.carbon,s*1.421,1.25,-.488,.035,.282,.633)
  label(a,'G  4 1',s*1.445,1.255,-.486,.526,.213,s*H)
  rod(a,M.dark,[s*1.247,2.51,.519],[s*1.624,2.502,.61],.041)
  round(a,M.dark,s*1.589,2.32,.603,.184,.375,.145,.041)
  for(let z of [-1.69,1.69]){
   box(a,M.dark,s*1.4,1.26,z,.391,.141,1.582)
   cyl(a,M.dark,s*1.621,.664,z,.267,.068,12,0,H)
   for(let j=0;j<10;j++){
    let q=j*PI*.2;cyl(a,M.chrome,s*1.666,.664+.201*sin(q),z+.201*cos(q),.021,.052,6,0,H)
   }
   for(let j=0;j<24;j++){
    let q=j*PI/12;box(a,M.rubber,s*1.467,.659+.634*sin(q),z+.634*cos(q),.316,.126,.061,-q)
   }
  }
  rod(a,M.iron,[s*1.27,2.72,.591],[s*1.27,2.01,.688],.056)
  box(a,M.dark,s*.956,1.21,2.606,.641,.514,.186)
  for(let j=0;j<3;j++)box(a,M.red,s*(1.37+j*.057),1.38,-1.81,.047,.056,.08)
  for(let z of [-1.99,-.144])box(a,M.strut,s*.799,2.81,z,.063,.164,.063)
  rod(a,M.iron,[s*.799,2.913,-2.099],[s*.799,2.913,.114],.04)
 }
 for(let j=0;j<9;j++)box(a,M.strut,0,.971+j*.063,2.627,1.12,.038,.121)
 round(a,M.black,0,.691,2.717,2.917,.218,.28,.074)
 box(a,M.dark,0,2.31,.678,.11,.859,.056)
 rod(a,M.iron,[-1,2.721,-1.8],[-1.084,3.89,-1.865],.021)
 for(let x of [-.68,.71])box(a,M.dark,x,2.149,.687,1.06,.046,.044,0,0,.24)
 round(a,M.iron,0,2.859,-.92,1.541,.116,.386,.042)
 for(let i=0;i<5;i++)box(a,M.dark,0,1.758,1.243+i*.18,1.92,.078,.064)
 round(a,M.dark,0,1.83,-.92,2.52,1.86,3.13,.21)
 box(a,M.glass,0,2.22,-.92,2.57,.83,3.15)
 round(a,M.patina,0,2.77,-.92,2.72,.21,3.24,.067)
 box(a,M.led,0,2.98,-.92,1.18,.23,.29)
 for(let s of [-1,1]){
  for(let z of [-1.69,1.69]){
    cyl(a,M.rubber,s*1.28,.649,z,.65,.572,20,0,H)
    cyl(a,M.iron,s*1.28,.649,z,.39,.59,16,0,H)
  }
  box(a,M.lamp,.97*s,1.18,2.66,.41,.28,.021)
  box(a,M.red,.97*s,1.18,-2.66,.41,.28,.021)
 }
 return batch(a)
}
export function makePort(scene){
 const root=group(scene),p=group(root),r=rng(218)
 scene.userData.platform=root
 const t=canvas(1024,1024,(c,W,H)=>{
  c.fillStyle='#c2c3c4';c.fillRect(0,0,W,H)
  for(let i=0;i<55000;i++){
   c.fillStyle='rgba(28,24,19,'+(r()*.152)+')';c.fillRect(r()*W,r()*H,r()*11,r()*7)
  }
  for(let i=0;i<4;i++){
   c.fillStyle='#545450';c.fillRect(0,0,1024,5)
   c.fillStyle='#efefeb';c.fillRect(0,7,1024,1)
   c.fillStyle='#6b6c6c';c.fillRect(13,12,7,7)
   c.translate(512,512);c.rotate(H);c.translate(-512,-512)
  }
 })
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.repeat.set(57,57)
 let mat=runway
 mat.bumpMap=t;mat.bumpScale=.11
 const pad=mesh(p,new T.PlaneGeometry(802,802),mat,0,.037,0,-H)
 const wet=apronMirror(t)
 root.add(wet)
 const yellow=paint(0xebb24a,.03,.42)
 for(let R of [162,165,212])mesh(p,new T.RingGeometry(R-.71,R,196),R===165?yellow:M.cream,0,.071,0,-H)
 for(let s of [-1,1]){
  for(let j=0;j<19;j++){
   box(p,M.cream,s*60,.082,j*15-135,.53,.044,9.82)
   box(p,yellow,s*55,.083,j*15-135,.42,.044,14.88)
   box(p,M.lamp,s*61,.12,j*15-135,.69,.085,.33)
   box(p,M.grid,s*72,.079,j*16-144,2.27,.088,15.4)
  }
  for(let j=0;j<64;j++){
   let z=-200+s*7
   box(p,j%3?M.led:M.lamp,j*8-213,.23,z,.65,.32,.32)
   box(p,M.iron,j*8-213,.11,z,1.7,.22,.76)
  }
  box(p,yellow,0,.092,s*145,116,.091,.67)
  for(let j=0;j<26;j++)box(p,M.ivory,j*4-50,.096,s*150,1.068,.076,4.82,0,-.53)
 }
 for(let j=0;j<88;j++){
  let a=j*tau/88
  box(p,M.cream,159*cos(a),.072,159*sin(a),.42,.021,4.27,0,H-a)
 }
 for(let s of [-1,1]){
  stencil(p,'07',0,.106,180*s,63,31,-H,s<0?0:PI,'#f4dfb6',.096)
  stencil(p,'栈 湾    /    ZHANWAN',-54*s,.11,177*s,57,6,-H,s<0?0:PI,'#efe3bd',.074)
 }
 box(p,M.dark,0,.055,-200,800,.022,13.43)
 for(let i=-26;i<26;i++)box(p,M.cream,i*15,.085,-200,8.3,.027,.22)
 tower(p,-77,-81,98)
 tower(p,-86,98,74,M.rust)
 tower(p,89,64,61)
 tower(p,-109,-285,111)
 tower(p,178,-311,76)
 tower(p,277,-365,97)
 let arm=group(root,-77,22,-81)
 for(let i=0;i<12;i++){
  box(arm,M.strut,i*5,-.3,0,5.1,.642,4.5)
  for(let j of [-1,1]){
   box(arm,M.iron,i*5,2.73,j*1.82,5.2,.37,.32)
   rod(arm,M.ivory,[i*5-2.5,0,j*1.82],[i*5+2.5,2.72,j*1.82],.161)
   box(arm,M.led,i*5,1.38,j*2.3,.31,.31,.31)
  }
 }
 umbilical(arm)
 batch(arm)
 // Blast walls, service tanks, enclosed terminal and harbour skyline
 for(let i=0;i<47;i++){
  let x=-369+i*16
  if(x>44&&x<92)continue
  let y=8.3+cos(i*.63)
  box(p,kiln,x,y/2,-252,15.84,y,6.1,-.11)
  box(p,M.dark,x,y,-252,15.94,.292,7)
  box(p,M.amber,x,y-.92,-248.77,15,.51,.32)
  box(p,M.lamp,x,y+.13,-248.71,2.12,.21,.45)
 }
 for(let i=0;i<11;i++){
  let x=-316+i*18.64,h=28+r()*23
  cyl(p,M.hullWarm,x,h/2,-320,8.31,h,24)
  sphere(p,M.hullWarm,x,h,-320,8.28,5.1,8.28)
  for(let j=0;j<6;j++)cyl(p,j===4?M.amber:M.iron,x,4+j*(h-6)/5,-320,8.49,j===4?1.55:.31,24)
 }
 for(let s of [-1,1])for(let j=0;j<8;j++){
  let x=s*(210+r()*100),z=-161+j*68,h=12+35*r()
  box(p,factory,x,h*.5,z,104,h,52)
  box(p,M.dark,x,h+.56,z,110,1.5,55)
  for(let k=0;k<12;k++){
   box(p,M.glass,x-s*52.1,h-3,z+3.84*k-22,.61,3.76,3.58)
   if(r()>.35)box(p,M.lamp,x-s*52.53,h-4,z+3.84*k-22,.27,.29,3.42)
  }
 }
 for(let i=0;i<380;i++){
  let x=r()*3800-1900,z=-480-r()*253
  let h=(14+r()**4*151)*(abs(x)<410?.43:1),w=11+r()*39
  box(p,r()<.5?M.strut:factory,x,h*.5-22,z,w,h+45,28)
  if(i%2===0)box(p,M.led,x,h-3,z+14.1,w*.84,.48,.47)
  if(h>28){
   box(p,M.strut,x,h+1.49,z,w*.69,3.19,18.21)
   for(let a=1;a<Math.min(14,h/3.7);a++){
    let y=h-a*3.76
    box(p,M.glass,x,y,z+14.21,w*.92,1.57,.531)
    if((a*23+i*79)%7<4)box(p,a%4?M.lamp:M.blue,x+Math.sin(a*37+i)*w*.31,y,z+14.53,w*.112,.639,.324)
   }
   for(let s of [-1,1])box(p,M.iron,x+s*w*.381,h*.5,z+14.7,1.124,h,.816)
   if(i%3===0){cyl(p,M.iron,x,h+6,z,1.6,8,10);sphere(p,M.red,x,h+10,z,.41)}
  }
  if(i%7===0)cyl(p,M.strut,x,h+13,z,.47,29,6)
 }
 for(let x of [-149,-70,31,122]){
  let z=-229
  cyl(p,M.iron,x,15.5,z,.31,31,10)
  box(p,M.iron,x,30,z,7.2,2.1,.9)
  for(let i=0;i<6;i++)box(p,M.lamp,x-2.84+i*1.128,30,z+.58,.91,1.51,.23)
 }
 for(let i=0;i<88;i++){
  let X=83+r()*64,Z=-131+r()*270
  cargoBox(p,X,Z,i)
 }
 station(root,p)
 batch(p)
 const truck=tug(root),gate=group(root,76,0,-253)
 box(gate,M.strut,0,5.84,0,36,12.35,1)
 box(gate,M.amber,0,5.84,1,36,.84,.13)
 roadGate(gate)
 let blink=flat(0xffedb1,44),bulbs=group(truck)
 for(let s of [-1,1])box(bulbs,blink,s*.94,1.36,2.73,.74,.66,.23)
 const headlights=light(truck,0xffdcb5,0,1.24,3.45,114,28,1.75)
 const siren=light(truck,0xff8623,0,3.22,-.9,7,6)
 const halo=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.1,'#ffffff81');g.addColorStop(.37,'#ffffff22');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function glare(parent,x,y,z,size,color,strength){
   let a=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:strength,fog:false}))
   a.position.set(x,y,z);a.scale.set(size,size,1);parent.add(a);return a
 }
 for(let [x,y,z,tx,ty,tz,col] of pads){
   let d=v(tx-x,ty-y,tz-z).normalize()
   for(let [size,strength] of [[62,.18],[23,.62],[10,1.33]])glare(root,x+2*d.x,y+2*d.y,z+2*d.z,size,col,strength)
 }
 for(let s of [-1,1])glare(bulbs,s*.94,1.36,2.85,8,0xffdcaf,1.04)
 let amber=glare(truck,0,3.14,-.92,3.71,0xff9925,1)
 for(let x of [-149,-70,31,122]){
  glare(root,x,30,-228,27,0xffddaa,.37)
  glare(root,x,30,-228,10,0xffeabe,.69)
 }
 for(let x of [-77,-86,89,-109,178,277])glare(root,x,({[-77]:98,[-86]:74,89:61,[-109]:111,178:76,277:97})[x]+9.75,({[-77]:-81,[-86]:98,89:64,[-109]:-285,178:-311,277:-365})[x],10,0xff3311,.57)
 return {root,truck,arm,update(s,sec){
  root.visible=s.world===0&&s.alt<80000&&Math.hypot(s.x,s.z)<64000
  scene.userData.shadowPose=s.onGround&&!s.guide&&s.lift<.001&&sec==null?[s.x,s.z,s.alt,s.yaw,s.gear,s.outer,s.ramp].join('|'):''
  if(!root.visible)return
  root.position.set(-s.x,-s.alt,-s.z)
  let t=sec??80
  wet.material.uniforms.strength.value=1-ease(35,155,s.alt)
  wet.visible=s.alt<155&&(sec==null||t<11||t>=23&&t<33||t>40);wet.material.uniforms.seconds.value=s.time
  arm.rotation.y=-1.52*ease(33.3,38,t);gate.position.y=-12*(1-ease(32.7,34.1,t))
  truck.position.set(mix(-18,68,ease(-6,26,t))+.45*t*(1-ease(5,22,t)),.06,-131-87*ease(3,26,t)-70*ease(30,34,t))
  truck.rotation.y=(1.36+.98*ease(3.8,9,t))*(1-ease(21,25,t))
  bulbs.visible=t>26&&(t<26.48||t>27.02&&t<27.51)
  headlights.intensity=bulbs.visible?396:42;siren.intensity=9+8*sin(t*12);amber.material.opacity=siren.intensity*.07
 }}
}
