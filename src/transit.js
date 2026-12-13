import * as T from 'three'
import {v,PI,sin,cos,clamp,ease,mix,max,min,exp} from './math.js'
import {nearby,approachOrbit,departure,giantSpeed} from './system.js'
import {planet} from './worlds.js'
import {surface} from './geology.js'
import {resetDrive} from './drive.js'

export const CHARGE=2.4,HANDOFF=5.6,ARRIVAL=11.2
export const lowExit=s=>!s.w.giant&&s.approach==='近地航道'
export const exitHeight=(s,w)=>w.giant?w.R*7.6:s.approach==='推荐航道'?w.R*4:s.approach==='近地航道'?22000:1.21*w.R
export const spool=1.05,rise=1.65,coast=2
export function idlePulse(s){
 s.burst=s.pulseAge=s.pulseFX=0;s.pulseStop=false;s.pulseTail=null;s.pulseWarm=false
}
export function legDistance(s,w){
 if(s.world===w.i)return s.dst
 const local=nearby(s).find(o=>o.w.i===w.i)
 // Inter-system travel uses a compressed game distance between the system frames.
 return local?max(1e6,local.range-w.R):1e9*(1+Math.abs(s.w.system-w.system))
}
export function jump(s){
 if(s.warpTime){
  if(s.warpTime<CHARGE){
   const r=s.route
   s.warpTime=s.warp=0;s.route=null;s.guide=r.guide;s.cruise=r.cruise
   s.thrust=r.thrust;s.main=r.main;s.tell('已取消跃迁　·　保留当前航线')
  }else{s.abort=true;s.tell('加快驶出航道')}
  return
 }
 if(!s.locked||!planet(s.target))return s.tell('先按 M 规划航线，或对准星球按 T 锁定')
 if(s.world===s.target)return s.tell('已在目标星附近　·　按 N 垂直着陆，或按 M 选择其他星球')
 if(!s.power||s.onGround||s.agl<2200)return s.tell('先起飞至离地 2.2 km 以上')
 const w=planet(s.target),dir=nearby(s).find(o=>o.w===w)?.dir||departure(w)
 const heading=dir?Math.atan2(-dir.x,-dir.z):s.yaw
 const delta=heading-s.yaw
 s.route={from:s.world,to:s.target,length:legDistance(s,w),guide:s.guide,cruise:s.cruise,main:s.main,thrust:s.thrust,
  pitch:s.pitch,roll:s.roll,yaw:s.yaw,turn:Math.atan2(sin(delta),cos(delta)),rise:clamp(dir?Math.asin(dir.y):.48,.24,1.16),
  start:s.alt,lookX:Math.atan2(sin(s.lookX),cos(s.lookX)),lookY:s.lookY,progress:0,speed:0}
 s.guide='';s.rate=1;s.cruise=false;idlePulse(s);s.warpTime=.001;s.abort=false
 s.tell('自动对准　·　'+w.name+'　再次按 J 取消')
}
function destination(s,r){
 resetDrive(s)
 s.world=r.to;s.site=[...s.targetSite];s.assist=true;s.onGround=false
 s.yaw=s.roll=s.yawRate=s.pitchRate=s.rollRate=0
 s.gear=s.gearGoal=0;s.gearAuto=true;s.heat=0;s.foot=null;s.bad=''
 s.vel.setScalar(0)
 s.panorama=s.w.giant||s.approach==='推荐航道'
 if(s.panorama){
  s.positionAt(s.site[0],s.site[1])
  r.exit=exitHeight(s,s.w)
 }else if(lowExit(s)){
  s.positionAt(s.site[0],s.site[1])
  r.exit=surface(s.w,s.x,s.z)+22000
 }else{
  if(s.approach==='环绕轨道')s.positionAt(s.site[0],s.site[1]+s.w.R*.38)
  else approachOrbit(s)
  r.exit=s.w.R*1.21
 }
}
export function transit(s,dt){
 const r=s.route
 if(!r){s.warpTime=s.warp=0;return}
 const last=s.warpTime,step=dt*(s.abort?2.25:1)
 const t=s.warpTime=min(ARRIVAL,last+step)
 const turning=ease(0,CHARGE,t),ignite=ease(CHARGE-.45,HANDOFF-.36,t)
 s.time+=dt
 if(last<CHARGE&&t>=CHARGE)s.shudder=.81
 if(last<9.45&&t>=9.45)s.shudder=.24
 s.warp=max(ignite,.45*ease(CHARGE,CHARGE+.19,t))*(1-ease(6.5,10.35,t))
 s.lookX=r.lookX*(1-turning);s.lookY=r.lookY*(1-turning)
 const before=r.progress
 // Spend more of the exit on the final few radii, even on billion-kilometre routes.
 const scale=planet(r.to).R*3
 const inboundDistance=u=>scale*Math.expm1(Math.log1p(r.length/scale)*u)
 // Match distance and its derivative across the two local reference frames.
 const outbound=HANDOFF-CHARGE,inbound=ARRIVAL-HANDOFF
 const fraction=2*inbound/(3.5*outbound+2*inbound)
 if(t<HANDOFF){
  const u=clamp((t-CHARGE)/outbound)
  r.progress=1-inboundDistance(1-(1-fraction)*u*u)/r.length
  r.progress=clamp(r.progress)
  s.pitch=mix(r.pitch,r.rise,turning);s.roll=r.roll*(1-turning);s.yaw=r.yaw+r.turn*turning
  s.alt=r.start+r.length*r.progress
  s.agl=s.alt-(s.alt<110000?surface(s.w,s.x,s.z):0)
 }else{
  if(last<HANDOFF)destination(s,r)
  const u=clamp((ARRIVAL-t)/inbound)
  r.progress=1-inboundDistance(fraction*Math.pow(u,3.5))/r.length
  s.alt=r.exit+r.length*(1-r.progress)
  s.agl=s.alt-(s.alt<110000?surface(s.w,s.x,s.z):0)
  s.pitch=mix(-PI/2,s.panorama?-1.638:lowExit(s)?-.846:-1.368,ease(7.9,ARRIVAL,t))
 }
 r.speed=(r.progress-before)*r.length/dt
 s.orient()
 s.main=mix(r.main,1,turning)*(1-ease(8.2,ARRIVAL,t))
 s.thrust=s.main;s.forwardJet=-110*s.main;s.trimX=0;s.fanRPM=s.lift=0;s.liftBanks.fill(0)
 if(t>=ARRIVAL){
  s.warp=s.warpTime=0;s.route=null;s.abort=false
  if(!s.panorama&&!lowExit(s))s.vel.set(0,0,-s.circ)
  s.tell('抵达 '+s.w.name+(s.w.giant?'　·　按住 R 靠近星环，M 选择卫星':s.panorama?'　·　按住 R 靠近，N 垂直着陆':'　·　N 垂直着陆'),6)
 }
}
// Additional thrust is a transient velocity contribution, independent of the
// normal flight velocity. Releasing the key sheds only this contribution.
export function pulse(s,dt,keys){
 const guided=s.panorama&&!s.w.giant
 const held=(keys.KeyR||guided&&!!s.guide)&&!keys.KeyX
 if(!held)s.pulseStop=false
 const active=held&&!s.pulseStop&&!s.onGround&&s.agl>2300&&s.power
 if(s.guide){s.main=s.thrust=s.forwardJet=0}
 if(keys.KeyX||!s.power||s.onGround){idlePulse(s);return}
 if(!active&&!s.pulseAge&&!s.pulseTail)return
 const level=ease(2300,12000,s.agl)
 const floor=s.w.giant?s.w.R*1.38:guided?surface(s.w,s.x,s.z)+22000:2300
 const remaining=max(0,s.alt-floor)
 const ceiling=s.w.giant?28e6:8e6
 const deep=ease(1.8e8,1.8e9,s.alt)
 let limit=level*min(ceiling+deep*min(6e10,.42*s.alt),(s.w.giant?22000:1800)+remaining*1.18)
 if(s.w.giant&&!s.panorama){
  const forward=v(0,0,-1).applyQuaternion(s.rotation)
  limit=min(28e6+deep*6e10,giantSpeed(s,forward))
 }
 // On the radial approach, brake to zero before the protected altitude.
 // A directional free burn still obeys the giant's ring-speed envelope.
 const trim=s.w.giant?22000:1800
 const proximity=s.panorama?ease(0,trim*7,remaining):level
 if(s.panorama&&remaining<trim)limit=min(limit,Math.sqrt(8*trim*remaining))
 if(active){
  if(s.pulseTail){
   // A hot restart picks up the current boost without a second ignition.
   const tail=s.pulseTail
   s.pulseWarm=tail.fired&&s.burst>1
   const demand=clamp(s.burst/max(1,limit))
   s.pulseAge=s.pulseWarm?spool+rise*(.5-Math.sin(Math.asin(1-2*demand)/3)):tail.fired?0:tail.clock*(1-tail.age/tail.duration)
   s.pulseTail=null
  }
  const prev=s.pulseAge
  s.pulseAge+=dt
  if(prev<spool&&s.pulseAge>=spool)s.shudder=.68
  const ignition=ease(spool,spool+rise,s.pulseAge)
  s.burst=min(limit,exp(s.burst,ignition*limit,dt,6))
  const charge=ease(0,spool,s.pulseAge)
  const fx=.19*charge+.29*ease(spool,spool+.22,s.pulseAge)+.52*ignition
  s.pulseFX=exp(s.pulseFX,fx*proximity,dt,9)
 }else{
  if(!s.pulseTail){
   const fired=s.pulseAge>=spool
   s.pulseTail={age:0,duration:fired?coast:.48,speed:s.burst,fx:s.pulseFX,clock:s.pulseAge,fired}
   if(fired)s.shudder=max(s.shudder,.18*s.pulseFX)
   s.pulseAge=0
  }
  const tail=s.pulseTail
  tail.age+=dt
  const u=clamp(tail.age/tail.duration)
  // Capture velocity on release. Do not let a growing local speed limit
  // re-accelerate the ship while the pilot is already braking.
  s.burst=min(s.burst,limit,tail.speed*(1-ease(0,1,u)))
  s.pulseFX=min(tail.fx*(1-ease(0,1,u)),proximity)
  if(u>=1-1e-8){s.pulseTail=null;s.pulseWarm=false;s.burst=s.pulseFX=0}
 }
 if(s.pulseFX>.002){
  s.main=max(s.main,s.pulseFX);s.thrust=max(s.thrust,s.pulseFX);s.forwardJet=-110*s.main
 }
 if(s.burst<1){s.burst=0;return}
 if(s.panorama){
  // A surveyed approach follows the radial to the entry corridor until manual steering.
  s.alt-=min(remaining,s.burst*dt)
  if(guided)s.pitch=mix(-.846,-1.638,ease(23500,126000,s.alt))
  else{
   // Approach the outer edge on a shallow inclined track, staying above the ring plane.
   const arc=.235*(1-ease(1.38,6.8,s.alt/s.w.R))*s.w.R
   s.positionAt(.3357*arc,-.94198*arc)
   s.pitch=-1.638+.165*(1-ease(1.38,3.2,s.alt/s.w.R))
  }
  if(s.alt<=floor+.01){
   idlePulse(s);s.pulseStop=true;s.panorama=false;s.shudder=.12
   if(!s.guide)s.tell(s.w.giant?'已抵达星环外缘　·　M 选择卫星':'进入近地航道　·　N 垂直着陆',5)
  }
  return
 }
 const dir=v(0,0,-1).applyQuaternion(s.rotation)
 // Move on a chord in inertial space. Transport the local axes as the
 // horizon falls away, so a tangential burn doesn't follow the ground.
 advanceInSpace(s,dir.multiplyScalar(s.burst*dt))
 s.drive.setScalar(0)
}
export function advanceInSpace(s,next){
 next.y+=s.w.R+s.alt
 s.alt=next.length()-s.w.R
 const bend=new T.Quaternion().setFromUnitVectors(v(0,1,0),next.normalize())
 s.frame.multiply(bend).normalize()
 s.coordinates()
 bend.invert()
 s.vel.applyQuaternion(bend)
 const pose=new T.Euler().setFromQuaternion(s.rotation.premultiply(bend),'YXZ')
 if(s.pitch< -PI/2&&cos(pose.y-s.yaw)<0){pose.x=-PI-pose.x;pose.y+=PI;pose.z+=PI}
 s.pitch=pose.x;s.yaw=pose.y;s.roll=Math.atan2(sin(pose.z),cos(pose.z))
}
