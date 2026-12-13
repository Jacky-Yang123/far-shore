import {v,clamp,exp,mix,smooth,abs,hypot,max,min,sin,cos,PI} from './math.js'
import {localGround,trunkAt} from './geology.js'
import {feet} from './ship.js'
const inBay=(x,z)=>z>=-60.6&&z<27.35&&(z< -47.52?abs(x+9)<1.52:abs(x)<11.35)
const inCar=(x,z)=>abs(x)<1.49&&z> -64.21&&z< -60.2
const threshold=(x,z)=>abs(x)<1.59&&z> -64.93&&z< -63.50
const docked=(s,y)=>s.liftDoor>.985&&abs(s.liftY-y)<.015&&abs((y-6)/5-Math.round((y-6)/5))<.003
import {SEAT} from './cabin.js'
export function initWalk(s){
 Object.assign(s,{standing:0,player:v(1.52,16,-105.85),wyaw:-PI*.5,wpitch:0,eye:1.65,bob:0,walkSpeed:0,vy:0,
  suit:false,inner:0,innerGoal:0,outer:0,outerGoal:0,pressure:1,pressureGoal:1,ramp:0,rampGoal:0,liftY:16,liftGoal:16,liftDoor:1,remote:0,deck:2,dim:false,cargo:true,dining:true,reading:true,blind:false,head:false,returning:false,guideHome:false,tracks:[],samples:[],stowed:[],sway:0})
}
const near=(v,t)=>abs(v-t)<.01
export function surfaceLocal(s,x,z){
 return localGround(s.w,s.x,s.z,s.alt,s.rotation,x,z)
}
export function place(s){
 const {x,y,z}=s.player
 if(y>10.6&&y<11.6&&inBay(x,z))return '穿梭机库'
 if(x< -16||x>15.66||z< -110||z> -60||y<4&&x> -16||y<5.56&&abs(z+69)>1.6){
  if(x<-16&&x>-40&&abs(z+69)<1.4&&s.ramp>.992&&y>.1)return '舷梯'
  return '地表'
 }
 if(inCar(x,z))return '升降机'
 if(x>3.62&&x<6.96&&z>=-76.2&&z<=-66.1)return '楼梯'
 if(y>15.6)return z<-92?'舰桥':x>10?'观景廊':z<-81?'航图台':'升降厅'
 if(y>10.61)return z>-79?'居住甲板':x>6?'船长室':x<-6?'勘测室':'餐叙区'
 return x<-11?'气闸':x<-5&&z>-76?'整备间':z<-79?'货舱':'作业甲板'
}
export const seatEnable=s=>s.ramp<.002&&s.outer<.002&&s.pressure>.99&&s.outerGoal===0&&s.inner<.01&&s.innerGoal===0
export function interaction(s,cabin){
 if(s.mode!=='walk')return null
 let eye=s.player.clone();eye.y+=s.eye
 let f=v(-sin(s.wyaw)*cos(s.wpitch),sin(s.wpitch),-cos(s.wyaw)*cos(s.wpitch)),best=1e4,chosen=null
 const test=(name,pos,id,r)=>{
  let d=pos.clone().sub(eye),l=d.length();if(l>r)return
  if(id==='sit'&&s.player.z<-106.28)return
  if(id==='remote'&&s.player.y>pos.y+2.75)return
  if((id==='inner'||id==='outer')&&(s.player.x-(id==='inner'?-11:-16))*(pos.x-(id==='inner'?-11:-16))<-.04)return
  let dot=d.normalize().dot(f)
  let value=(1-dot)*5+l*.16
  if(dot<.49&&l>.86||value>best)return
  for(let b of cabin.solids){
   if(b.y>eye.y||b.y+b.h<eye.y||b.X>.5&&b.Z>.5)continue
   let ax=(b.x-eye.x)/(d.x||1e-9),az=(b.z-eye.z)/(d.z||1e-9)
   if((b.X<.5&&ax>.05&&ax<l-.26&&abs(eye.z+d.z*ax-b.z)<b.Z)||(b.Z<.5&&az>.05&&az<l-.26&&abs(eye.x+d.x*az-b.x)<b.X))return
  }
  best=value;chosen={name,id,pos}
 }
 for(let o of cabin.objects){
  if(inCar(s.player.x,s.player.z)!==!!o.lift)continue
  let p=o.pos
  if(o.lift){p=p.clone();p.y+=s.liftY;if(place(s)!=='升降机')continue}
  let id=o.action,name=o.name
  if(id==='inner'||id==='outer')name=abs(s[id]-s[id+'Goal'])>.006?(s[id+'Goal']?'正在开启':'正在关闭')+o.name:(s[id+'Goal']?'关闭':'打开')+o.name
  if(id==='pressure')name=abs(s.pressureGoal-s.pressure)>.005?'正在调压 · 再按取消':s.pressureGoal?'调至舱外气压':'恢复舱压'
  if(id==='ramp')name=abs(s.ramp-s.rampGoal)>.005?(s.rampGoal?'正在展开':'正在收拢'):s.rampGoal?'收回舷梯':'放下舷梯'
  if(id==='remote')name=s.rampGoal?'收梯并关门':'呼叫舷梯'
  if(id==='suit')name=s.suit?'检查头盔密封':'接通头盔'
  test(name,p,id,o.r)
 }
 if(!chosen&&place(s)==='地表'&&s.wpitch<-.39)chosen={name:'采集地质样本',id:'collect'}
 return chosen
}
export function use(s,id){
 const say=s.tell,p=s.player
 if(!id)return
 if(id==='sit'){s.mode='sit';s.startPos=s.player.clone();s.fromYaw=s.wyaw;s.fromPitch=s.wpitch;s.guideHome=false;return}
 if(id==='suit'){s.suit=true;say('头盔已密封　·　生命维持在线');return}
 if(id==='inner'){
  if(s.pressure<.99||s.pressureGoal!==1||s.outer>.01)return say('请先关外门，在气闸内恢复舱压')
  s.innerGoal=1-s.innerGoal
 }else if(id==='outer'){
  if(s.pressure>.01||s.pressureGoal===1||s.inner>.01)return say('先关内门并调至舱外气压')
  if(s.ramp>.01||s.rampGoal)return say('请先收回舷梯')
  s.outerGoal=1-s.outerGoal
 }else if(id==='pressure'){
  if(!s.suit){s.suit=true;say('已接通头盔')}
  if(s.inner>.01||s.innerGoal||s.outer>.01||s.outerGoal)return say('请先关闭两道舱门')
  s.pressureGoal=1-s.pressureGoal
 }else if(id==='ramp'){
  if(s.outer<.99||!s.outerGoal)return say('请打开外门')
  if(s.foot?.bad)return say(s.foot.bad)
  s.rampGoal=1-s.rampGoal
 }else if(id==='remote'){
  if(s.rampGoal){s.remote=-1;s.rampGoal=0}
  else{s.remote=1;s.pressureGoal=0;s.innerGoal=0}
 }else if(id.startsWith('call')||id.startsWith('deck')){
  if(threshold(p.x,p.z))return say('请离开升降机门槛')
  if(id.startsWith('deck')&&!inCar(p.x,p.z))return
  if(s.liftGoal!==s.liftY)return say('升降机正在运行')
  s.liftGoal=6+Number(id.at(-1))*5
  say('升降机　→　0'+(Number(id.at(-1))+1)+' 层')
 }else if(id==='map'||id==='log'){s.open(id)}
 else if(id==='collect'){
  if(!s.samples.includes(s.world))s.samples.push(s.world)
  say('已收集 '+s.w.name+' 岩样　·　可带至 02 层勘测室')
 }else if(id==='sample'){
  s.stowed=[...new Set([...s.stowed,...s.samples])];s.samples=[]
  say('样本柜　·　已陈列 '+s.stowed.length+' 份样本')
 }else{s[id]=!s[id];say('设备已切换')}
}
function approach(s,key,goal,step){s[key]+=clamp(goal-s[key],-step,step)}
function mechanism(s,dt){
 let p=s.player
 let inDoor=threshold(p.x,p.z)&&p.y>5.5
 let lift=s.mode==='walk'&&inCar(p.x,p.z)&&abs(p.y-s.liftY)<.1
 if(!near(s.liftGoal,s.liftY)){
  approach(s,'liftDoor',inDoor?1:0,dt*1.39)
  if(!s.liftDoor){
   approach(s,'liftY',s.liftGoal,dt*2.33)
   if(lift){p.y=s.liftY;s.vy=0}
  }
 }else{ s.liftY=s.liftGoal;if(lift)p.y=s.liftY;approach(s,'liftDoor',1,dt*1.39)}
 if(s.remote===1){
  if(s.pressure<.01&&s.inner<.01)s.outerGoal=1
  if(s.outer>.99){s.rampGoal=1;s.remote=0}
 }else if(s.remote===-1&&!s.ramp){s.outerGoal=0;s.remote=0}
 for(let id of ['inner','outer','ramp','pressure']){
  let x=id==='inner'?-11:-16
  if(id!=='pressure'&&s[id+'Goal']===0&&s[id]>0&&abs(p.z+69)<1.66&&
   (id==='ramp'?p.x< -15.8&&p.x>-40.52:abs(p.x-x)<.57)){
   s[id+'Goal']=1;s.remote=0;s.tell('通道被占用　·　已停止收拢')
  }
  approach(s,id,s[id+'Goal'],dt*({inner:.79,outer:.52,ramp:.29,pressure:.41}[id]))
 }
}
function floorAt(s,x,z,foot){
 if(foot>10.6&&foot<11.6&&inBay(x,z))return 11
 let out=surfaceLocal(s,x,z)
 if(x< -15.62&&x>=-40.1&&abs(z+69)<1.49&&s.ramp>.992){
  let h=mix(6,s.foot?s.foot.exit-s.alt:surfaceLocal(s,-40,-69),clamp((-16-x)/24))
  if(foot>h-.62)return h
 }
 if(foot<5.36||x< -16||x>15.95||z> -60||z< -110)return out
 if(inCar(x,z))return s.liftY
 if(x>3.7&&x<6.95&&z>-76.2&&z<-66.1){
  let y=16-(z+76.2)*5/10.1
  return clamp(y+5*Math.round((foot-y)/5),6,16)
 }
 return 6+clamp(Math.round((foot-6)/5),0,2)*5
}
function move(s,e,x,z){
 let p=s.player,y=p.y
 let f=floorAt(s,x,z,y)
 if(f>y+.43)return false
 if(x< -42||x>42||Math.abs(z)>124){
  const offset=v(x,f,z).applyQuaternion(s.rotation),X=s.x+offset.x,Z=s.z+offset.z
  if(trunkAt(s.w,X,Z))return false
 }
 if(y<5.4||x< -16){
  if(!s.world){
   const offset=v(x,f,z).applyQuaternion(s.rotation),X=s.x+offset.x,Z=s.z+offset.z
   for(let [a,b] of [[-77,-81],[-86,98],[89,64],[-109,-285],[178,-311],[277,-365]])if(abs(X-a)<5.47&&abs(Z-b)<5.47)return false
  }
  for(let [fx,fz] of feet)if(abs(x-fx)<3.24&&abs(z-fz)<4.7)return false
  if(abs(x+16.89)<.65&&abs(z+76)<.69)return false
  if(x< -16&&x>-39.3&&abs(z+69)>1.02&&abs(z+69)<1.5&&y>.45)return false
 }else{
  const bay=y>10.6&&y<11.6&&inBay(x,z)
  if(x>15.23||z> -60.6&&!bay||z< -109.05)return false
  if(!bay&&abs(x)<1.85&&z> -64.93){
   if(z< -63.50&&(!docked(s,y)||abs(x)>.79))return false
   if(abs(x)>1.14||z> -61.04)return false
  }
  if(inCar(p.x,p.z)&&!inCar(x,z)&&!docked(s,y))return false
  if(x< -15.17&&abs(z+69)>1.07)return false
  for(let b of e.solids){
   if(y+s.eye+.14<b.y||y>b.y+b.h-.08)continue
   if(abs(x-b.x)<b.X+.296&&abs(z-b.z)<b.Z+.296)return false
  }
  if(!bay&&abs(x)>1.14&&abs(x)<2.22&&z>-64.82)return false
  if(y<10&&abs(z+69)<1.89){
   if(abs(x+11)<.52&&(s.inner<.97||abs(z+69)>1.025))return false
   if(x<-15.43&&(s.outer<.97||s.ramp<.997))return false
  }
 }
 p.x=x;p.z=z
 return true
}
export function walk(s,e,dt,keys){
 mechanism(s,dt)
 if(s.mode==='stand'||s.mode==='sit'){
  let out=s.mode==='stand'
  approach(s,'standing',out?1:0,dt*.66)
  if(out&&s.standing===1){
   s.mode='walk';s.player.set(1.43,16,-105.43);s.wyaw=-PI*1.0125;s.wpitch=0;s.eye=1.65;s.vy=0
   s.tell('步行　WASD　·　对准设备按 E　·　向后前往升降厅',5)
  }
  if(!out&&s.standing===0){s.mode='seat';s.lookX=s.lookY=0;s.view=0;s.tell('返回舰桥　·　长按 P 启动主机',5)}
 }
 if(s.mode!=='walk')return
 const k=(a,b)=>Number(!!keys[a])-Number(!!keys[b])
 let p=s.player,x=k('KeyD','KeyA'),z=k('KeyS','KeyW')
 let speed=(keys.ShiftLeft?4.72:keys.ControlLeft?1.17:2.37),d=hypot(x,z)
 let ground=floorAt(s,p.x,p.z,p.y),on=p.y<=ground+.08
 let a=cos(s.wyaw),b=sin(s.wyaw),dist=speed*dt/max(1,d)
 const outside=place(s)==='地表'
 if(outside)s.returning=true
 s.walkSpeed=exp(s.walkSpeed,d?speed:0,dt,outside&&s.world===1?8:16)
 if(d){s.dx=(x*a+z*b)/d;s.dz=(-x*b+z*a)/d}
 let step=s.walkSpeed*dt
 if(step>.0001){
  move(s,e,p.x+(s.dx||0)*step,p.z);move(s,e,p.x,p.z+(s.dz||0)*step)
  if(on)s.bob+=step*4.02
 }
 let f=floorAt(s,p.x,p.z,p.y)
 if(outside&&on&&keys.Space&&s.vy<=0)s.vy=min(3.28,Math.sqrt(s.w.g*2.05))
 if(on&&s.vy<=0&&abs(p.y-f)<.32){p.y=f;s.vy=0}
 else{
  s.vy-=(outside?s.w.g:9.8)*dt;p.y+=s.vy*dt
  if(p.y<f){p.y=f;s.vy=0}
 }
 s.eye=exp(s.eye,keys.ControlLeft?1.16:1.65,dt,8)
 if(outside&&on&&s.walkSpeed>.3){
  let last=s.tracks.at(-1)
  if(!last||last.world!==s.world||hypot(last.x-p.x,last.z-p.z)>.67){
   const step=v(p.x,f,p.z).applyQuaternion(s.rotation),tx=s.x+step.x,tz=s.z+step.z
   s.tracks.push({world:s.world,tx,tz,alt:step.y+s.alt,head:s.yaw+s.wyaw,x:p.x,y:f,z:p.z,yaw:s.wyaw,dir:(s.trackSide=!s.trackSide)?1:-1})
   if(s.tracks.length>400)s.tracks.shift()
  }
 }
}
export function walkCamera(s,cam){
 let p=s.player
 if(s.mode==='walk'){
  cam.position.copy(p);cam.position.y+=s.eye+sin(s.bob)*s.walkSpeed*.006
  cam.rotation.set(s.wpitch,s.wyaw,.004*s.walkSpeed*cos(s.bob*.5),'YXZ')
 }else{
  let t=s.standing,f=smooth(t),out=s.mode==='stand'
  cam.position.copy(SEAT).lerp(out?v(1.43,17.65,-105.43):s.startPos.clone().add(v(0,s.eye,0)),f)
  cam.position.y+=.145*sin(PI*t)
  const yaw=out?(s.standYaw??0):0,pitch=out?(s.standPitch??-.115):-.115
  const delta=out?-PI*1.0125-yaw:s.fromYaw
  cam.rotation.set(mix(pitch,out?0:s.fromPitch,f)-.14*sin(t*PI),yaw+Math.atan2(sin(delta),cos(delta))*f,0,'YXZ')
 }
 cam.position.applyQuaternion(s.rotation);cam.quaternion.premultiply(s.rotation)
}
