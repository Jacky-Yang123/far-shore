import {jump,transit,pulse,idlePulse,advanceInSpace} from './transit.js'
import {environment,integrate,resetDrive} from './drive.js'
import * as T from 'three'
import {v,sin,cos,abs,max,min,clamp,mix,ease,smooth,hypot,PI,tau,rad,exp} from './math.js'
import {switchFrame,approachOrbit,nearby,giantSpeed} from './system.js'
import {planet} from './worlds.js'
import {height,surface,clearances} from './geology.js'
const up=v(0,1,0)
export const wrap=a=>Math.atan2(sin(a),cos(a))
const tmp=new T.Quaternion(),axis=v(),pos=v()
export class Flight {
 constructor(tell=()=>{}){
  this.tell=tell
  this.frame=new T.Quaternion()
  this.vel=v();this.rotation=new T.Quaternion()
  Object.assign(this,{world:0,target:1,time:0,x:0,z:0,alt:0,yaw:0,pitch:0,roll:0,yawRate:0,pitchRate:0,rollRate:0,
   thrust:0,boost:0,gear:1,gearGoal:1,gearAuto:true,lights:false,onGround:true,power:true,assist:true,cruise:false,cruiseBrake:false,
   guide:'',drop:null,route:null,burst:0,pulseAge:0,pulseTail:null,pulseWarm:false,pulseFX:0,pulseStop:false,panorama:false,warp:0,rate:1,warpTime:0,agl:0,zoom:1,site:[0,0],targetSite:[0,0],view:0,lookX:0,lookY:0,
   landed:0,heat:0,shudder:0,mode:'seat',chosen:1,visited:[0],locked:false,approach:'推荐航道'})
  resetDrive(this);this.orient()
 }
 get w(){return planet(this.world)}
 get speed(){return this.vel.length()}
 get indicatedSpeed(){
  if(this.route)return this.route.speed
  return this.burst?this.vel.clone().add(v(0,0,-this.burst).applyQuaternion(this.rotation)).length():this.speed
 }
 get horiz(){return hypot(this.vel.x,this.vel.z)}
 get circ(){return Math.sqrt(this.w.g*this.w.R*this.w.R/(this.w.R+this.alt))}
 get peri(){let r=this.w.R+this.alt, mu=this.w.g*this.w.R**2, h=r*this.horiz, energy=.5*this.speed**2-mu/r
 return h*h/(mu*(1+Math.sqrt(max(0,1+2*energy*h*h/(mu*mu)))))-this.w.R}
 get orbit(){return this.peri>max(3800,this.w.air*70000)&&this.speed<this.circ*1.4142}
 get dst(){return hypot(this.x-this.site[0],this.z-this.site[1])}
 orient(){
  this.rotation.setFromEuler(new T.Euler(this.pitch,this.yaw,this.roll,'YXZ'))
 }
 coordinates(){
  pos.copy(up).applyQuaternion(this.frame)
  let q=hypot(pos.x,pos.z),k=this.w.R*Math.atan2(q,pos.y)/(q||1)
  this.x=pos.x*k;this.z=pos.z*k
 }
 positionAt(x,z){
  let len=hypot(x,z);this.frame.setFromAxisAngle(axis.set(z,0,-x).normalize(),len/this.w.R);this.coordinates()
 }
 land(){
  if(this.warpTime)return
  if(this.guide==='vertical')return this.guideFlight()
  if(this.onGround){this.guide='';this.rate=1;return this.tell('飞船已停稳　·　按 Z 自动起飞')}
  if(!this.power)return this.tell('长按 P 启动主机')
  if(this.w.giant)return this.tell('气态巨星没有固态地面　·　按 M 选择卫星')
  // Hold the current geodetic normal. Never write the navigation waypoint here.
  this.guide='vertical';this.cruiseBrake=false;this.assist=this.gearAuto=true;this.cruise=false;this.rate=1
  this.vel.setScalar(0);this.drive.setScalar(0);this.yawRate=this.rollRate=this.pitchRate=0
  this.drop=clearances(this.w,this.x,this.z,this.yaw)
  if(this.drop.bad||!this.panorama){this.panorama=false;idlePulse(this)}
  this.tell(this.drop.bad?this.drop.bad+'　·　已悬停，请手动横移':'锁定正下方　·　垂直着陆，按 N 接管',4)
 }
 vertical(dt){
  const s=this,foot=s.drop,dy=max(0,s.alt-foot.mid)
  s.pulseAge=0;s.pulseFX=exp(s.pulseFX,0,dt,5)
  const align=1-ease(16,85,dy)
  s.roll=exp(wrap(s.roll),foot.roll*align,dt,2.8)
  s.pitch=exp(s.pitch,foot.bad?0:foot.pitch*align-.82*ease(280,3200,dy),dt,dy<85?2.8:1.65)
  s.orient()
  // Compress high-altitude descent, taper back to real time for contact.
  s.rate=foot.bad?1:1+2.4*ease(3,39,dy)+12*ease(120,2100,dy)+165*ease(9000,175000,dy)+430*ease(400000,4000000,dy)
  const elapsed=dt*s.rate
  let vDown=foot.bad?0:min(.51+.33*dy,Math.sqrt(12*dy+.26),8600)
  if(dy<9&&(s.gear<.98||abs(s.pitch-foot.pitch)+abs(s.roll-foot.roll)>.012))vDown=0
  const ext=environment(s),a=clamp((-vDown-s.vel.y)/max(elapsed,.33),-19,21)
  integrate(s,v(0,a,0).sub(ext),ext,elapsed)
  if(foot.bad){s.vel.setScalar(0);s.drive.setScalar(0)}
 }
 guideFlight(){
  if(this.guide){this.guide='';this.rate=1;this.tell('已接管 · 手动驾驶');return}
  if(!this.power)return this.tell('长按 P 启动主机')
  if(this.warpTime)return
  if(this.w.giant)return this.tell('气态巨星无法着陆　·　按 M 选择 '+planet(this.w.parent).name,5)
  this.guide=(this.onGround||this.agl<3500&&this.vel.y>5)?'launch':'land'
  let diverted=0
  if(this.guide==='land'){
   // Test the complete footprint at the final heading, then expand the search.
   let [x,z]=this.site
   if(clearances(this.w,x,z,0).bad){
    search:for(const radius of [130,260,480,850,1500,2800,5000,9000]){
     for(let j=0;j<16;j++){
      let a=j*PI/8,site=[x+radius*cos(a),z+radius*sin(a)]
      if(!clearances(this.w,...site,0).bad){
       this.site=site;if(this.target===this.world)this.targetSite=[...site]
       diverted=radius;break search
      }
     }
    }
    // The surveyed pad is also a candidate, even on a narrow ridge between samples.
    const pad=hypot(x,z)
    if((!diverted||pad<diverted)&&pad<=9000&&!clearances(this.w,0,0,0).bad){
     this.site=[0,0];diverted=Math.ceil(pad)
     if(this.target===this.world)this.targetSite=[0,0]
    }
    if(!diverted){this.guide='';this.rate=1;return this.tell('附近未找到平地　·　按 M 重选落点',6)}
   }
  }
  this.assist=true;this.gearAuto=true;if(this.cruiseBrake)this.vel.setScalar(0);this.cruiseBrake=false;this.cruise=false;if(!this.panorama)idlePulse(this)
  this.tell(this.guide==='launch'?'自动离港 · 正在建立安全轨道':(diverted?'改降至附近 '+diverted+' 米外的平地':'自动着陆 · '+this.w.name)+'　再按 Z 接管')
 }
 beginJump(){jump(this)}
 insertOrbit(){
  let s=this
  resetDrive(s);idlePulse(s);s.panorama=false;s.world=s.target;s.site=[...s.targetSite];s.assist=true;s.onGround=false
  let w=s.w,R=w.R
  let orbitAlt=R*1.21
  if(s.approach==='推荐航道')s.positionAt(s.site[0],s.site[1]+R*.38)
  else approachOrbit(s)
  s.alt=orbitAlt;s.agl=orbitAlt;s.foot=null;s.thrust=0;s.heat=0;s.bad=''
  s.yaw=0;s.pitch=-1.368;s.roll=0;s.yawRate=s.pitchRate=s.rollRate=0
  s.vel.set(0,0,-s.circ);s.gear=s.gearGoal=0;s.lookX=s.lookY=0
  s.orient()
  this.tell('抵达 '+w.name+'　·　Z 引导下降　或自由绕行',5)
 }
 // Local tangent axes are parallel transported as the vehicle moves on the sphere.
 travel(dt){
  let r=this.w.R+this.alt
  let h=this.horiz
  if(this.guide==='vertical'){
   this.vel.x=this.vel.z=0
   if(!this.drop.bad)this.alt+=this.vel.y*dt
   return
  }
  if(h>1e-7){
   tmp.setFromAxisAngle(axis.set(this.vel.z,0,-this.vel.x).normalize(),h*dt/r)
   this.frame.multiply(tmp).normalize()
   this.coordinates()
  }
  this.alt+=this.vel.y*dt
 }
 ground(){
  let w=this.w
  if(w.giant){
   const floor=w.R*.085
   if(this.alt<floor){
    this.alt=floor;this.vel.y=max(0,this.vel.y);this.cruise=false
    if(!this.pulseStop)this.tell('接近云顶　·　已停止下降，转向后继续飞行')
    this.pulseStop=true;this.burst=0
   }
   this.agl=this.alt;this.bad='';return
  }
  let y=surface(w,this.x,this.z)
  this.agl=this.alt-y
  if(this.agl>100){this.foot=null;this.bad='';return}
  let foot=this.guide==='vertical'?this.drop:clearances(w,this.x,this.z,this.yaw)
  this.foot=foot;this.bad=foot.bad
  // AGL on final approach measures travel to the fitted gear plane. The
  // terrain directly under the centreline can be in a hollow or on a rise.
  if(!foot.bad)this.agl=this.alt-mix(foot.mid,y,ease(28,72,this.agl))
  if(this.agl>7||this.guide==='vertical'&&foot.bad)return
  if(this.guide==='land'&&this.dst>2){this.alt=max(this.alt,y+6);this.vel.y=max(0,this.vel.y);return}
  if(this.bad||this.gear<.97||max(abs(this.roll),abs(this.pitch))>.2||this.horiz>9){
   const safe=this.bad?max(y,foot.mid)+5:foot.mid+(this.gear<.97?3:5)
   if(this.alt<safe){this.alt=safe;this.vel.y=max(this.vel.y,0)}
   this.bad=this.bad||(this.gear<.97?'请按 G 放下起落架':'请改平并减速')
   if(this.guide==='land'&&this.agl<6&&foot.bad&&this.dst<170){this.guide='';this.rate=1;this.tell(this.bad+' · 请横移或复飞')}
  }else if(this.vel.y<=0&&this.alt<=foot.mid+.015){
   this.shudder=clamp(abs(this.vel.y)*.085+.19);this.alt=foot.mid;this.agl=0
   this.onGround=true;this.contactLoad=clamp(1-this.loadRatio);this.ignition=0;this.thrust=0;this.landed=this.time;this.vel.set(0,0,0);this.guide='';this.cruise=false;this.rate=1
   this.pitch=foot.pitch;this.roll=foot.roll;this.rollRate=this.pitchRate=this.yawRate=0
   if(!this.visited.includes(this.world))this.visited.push(this.world)
   this.tell('支脚稳定　·　长按 P 停机，随后长按 H 起身',7)
  }
 }
 pilot(dt){
  let s=this,w=s.w
  let launch=s.guide==='launch',h=s.alt,dist=s.dst
  const da=max(9500,w.air*105000,w.R*.025)
  let goalV=v(),desired=0,bank=0
  s.rate=launch?1+ease(1200,23000,h)*7:1+ease(350,45000,h)*18+ease(50000,350000,h)*155
  if(!launch)s.rate=max(s.rate,1+23*ease(14000,36000,dist))
  s.rate*=1+ease(1300,8600,h)*.78
  if(!launch){
   const height=max(0,s.agl)
   const fast=1+1.36*ease(.65,12,height)+2.3*ease(16,490,height)+8*ease(440,4800,height)
   s.rate=max(s.rate,fast)
  }
  // Ease time compression away as both components converge on a circular orbit.
  if(launch){
   let remaining=max(da-h,Math.abs(s.circ-s.horiz)*3)
   s.rate=1+(s.rate-1)*ease(0,1560,remaining)
  }
  let elapsed=dt*s.rate
  if(launch){
   goalV.y=min(440,4.8+max(0,s.agl)*.44,Math.sqrt(max(0,(da-h)*16)))
   if(h>da)goalV.y=-min(20,(h-da)*.2)
   // First clear the service towers, then blend into a forward climb.
   const clearance=w.i===0&&Math.hypot(s.x,s.z)<5000?124:260
   const turn=ease(clearance,clearance+570,s.agl)
   const horizontal=min(s.circ*.42,430,Math.max(0,h-clearance)*.33)*turn
   goalV.z=-mix(horizontal,s.circ,ease(4200,da*.86,h))
   s.yaw+=clamp(wrap(-s.yaw),-dt*.25,dt*.25)*ease(12,200,s.agl)
   desired=turn*(.72-.22*ease(1900,12500,h))*(1-ease(5000,da*.82,h))
   if(s.foot&&!s.foot.bad){
    // Keep all six shoes planted through spool-up. Level after liftoff.
    const align=1-ease(8,48,s.agl)
    desired+=s.foot.pitch*align;bank=s.foot.roll*align
   }
   if(h>=da-12&&s.orbit&&abs(s.vel.y)<10&&abs(s.horiz-s.circ)<6){
    s.guide='';s.rate=1;goalV.y=0;s.tell('安全轨道　·　M 选择目标，长按 J 跃迁',7)
   }
  }else{
   let dx=s.site[0]-s.x,dz=s.site[1]-s.z
   // Express the geodesic to the landing marker in the current tangent frame.
   let D=hypot(...s.site)
   let g=v(0,1,0).applyAxisAngle(axis.set(s.site[1],0,-s.site[0]).normalize(),D/w.R).applyQuaternion(tmp.copy(s.frame).invert())
   let dir= Math.atan2(-g.x,-g.z)
   let next=dist>1?dir:s.yaw
   s.yaw+=clamp(wrap(next-s.yaw),-dt*.98,dt*.98)
   const feet=dist<3&&s.agl<80&&!s.foot?.bad?s.foot:null
   let ground=feet?.mid??surface(w,...s.site),dy=h-ground
   // Stay above the dense air until horizontal braking leaves room to descend.
   // A fixed 3.8 km cruise floor used to put the ship at terminal speed
   // thousands of kilometres short of the site on high-pressure worlds.
   const entryHeight=9500+w.air*34000
   let corridor=min(entryHeight,dist*.128)
   // Look ahead over ridgelines. Start clearing relief before the terminal descent.
   if(dist>184&&dist<12500){
    const lead=min(dist,560+s.horiz*6.4)
    for(let i=0;i<=5;i++){
     const frac=lead*i/(dist*5),terrain=surface(w,s.x+dx*frac,s.z+dz*frac)
     corridor=max(corridor,terrain-ground+min(290,(dist-172)*.38))
    }
   }
   let vlim=min(max(0,s.circ),Math.sqrt(2*11*dist),dist*(.15+.4*(1-ease(100,1000,dist))),max(5,h*.36+50))
   if(dist<.08)vlim=0
   if(dist>0){
    let f=max(1e-20,hypot(g.x,g.z))
    goalV.x=g.x/f*vlim;goalV.z=g.z/f*vlim
   }
   if(dy<corridor&&dist>80)goalV.y=min(320,Math.sqrt(max(0,corridor-dy)*18))
   else goalV.y=-min(max(1.1,dy*.23),Math.sqrt(max(.8,dy-corridor)*12),max(460,dy*.013),9000)
   if(s.agl<1900&&dist>2300)goalV.y=max(goalV.y,min(150,(1900-s.agl)*.25))
   if(dist>9000&&h<4200)goalV.y=max(goalV.y,min(250,(4200-h)*.12))
   desired=-.97*ease(450,1900,dy)*(1-.94*ease(18000,92000,dist)*(1-ease(entryHeight,entryHeight*2,h)))-.18*ease(80,640,dy)*(1-ease(850,2500,dy))
   if(dy<60&&dist>2)goalV.y=max(goalV.y,(12-dy)*.6)
   if(dy<50){s.yaw=exp(s.yaw,s.yaw+wrap(-s.yaw),dt);s.rate=1}
   if(feet){
    const align=1-ease(15,55,dy)
    desired+=feet.pitch*align;bank=feet.roll*align
   }
   if(dy<6&&dist<2)goalV.y=-.48-.62*ease(.1,5,dy)
  }
  s.roll=wrap(s.roll)
  const previousPitch=s.pitch,previousRoll=s.roll
  s.pitch=exp(s.pitch,desired,dt,1.24);s.roll=exp(s.roll,bank,dt,2.4)
  s.pitchRate=(s.pitch-previousPitch)/elapsed;s.rollRate=(s.roll-previousRoll)/elapsed;s.yawRate=0
  s.orient()
  const external=environment(s),command=v()
  for(let q of ['x','y','z']){
   let a=q==='y'?(launch?13.5:24):36
   const tau=launch?1.06-.68*ease(16,83,s.agl):.38
   command[q]=clamp((goalV[q]-s.vel[q])/Math.max(elapsed,tau),-a,a)
  }
  if(s.onGround)external.set(0,-w.g,0)
  integrate(s,command.sub(external),external,elapsed)
 }
 free(dt,keys,look){
  let s=this
  let k=(a,b)=>Number(!!keys[a])-Number(!!keys[b])
  let upInput=k('Space','ControlLeft'),drive=k('KeyW','KeyS'),side=k('KeyD','KeyA')
  let r=s.w.R+s.alt,G=s.w.g*(s.w.R/r)**2
  s.rate=1
  if(s.onGround){
   const y=s.power&&upInput>0?(s.assist?G+14:21):0
   if(!y){s.ignition=0;s.drive.y=Math.max(0,Math.min(s.drive.y,G*.992))}
   integrate(s,v(0,y,0),v(0,-G,0),dt)
   return
  }
  let held=keys.AltLeft||keys.AltRight
  let yawCmd=held?0:clamp(-(look.x||0)*.14+k('ArrowLeft','ArrowRight'),-1,1)
  let pitchCmd=held?0:clamp(-(look.y||0)*.14+k('ArrowUp','ArrowDown'),-1,1)
  let assist=s.assist
  for(let [n,cmd] of [['yaw',yawCmd],['pitch',pitchCmd],['roll',k('KeyQ','KeyE')]]){
   let q=n+'Rate'
   s[q]=exp(s[q],cmd*(keys.ShiftLeft?1.32:.76),dt,cmd?3.8:4.8)
   s[n]+=s[q]*dt
  }
  // Level along the short arc even after multiple complete rolls.
  s.roll=wrap(s.roll)
  if(assist&&!keys.KeyQ&&!keys.KeyE&&!keys.KeyB){
   const neutral=(s.foot?.roll||0)*(1-ease(8,48,s.agl))
   s.roll=exp(s.roll,neutral,dt,1.8)
  }
  if(keys.KeyB){s.pitch=exp(s.pitch,0,dt,3);s.roll=exp(s.roll,0,dt,3)}
  // Leave clearance for the aft engine bells (197 m aft, 10 m high).
  if(assist&&s.agl<215){
   const tailLimit=.042+Math.asin(clamp((s.agl-2)/201))
   const pitchBound=min(.004+1.55*ease(0,215,s.agl),s.pitch>0?tailLimit:1.55)
   const rollBound=.009+1.55*ease(0,133,s.agl)
   const align=s.foot&&!s.foot.bad?1-ease(8,48,s.agl):0
   const p=align*(s.foot?.pitch||0),b=align*(s.foot?.roll||0)
   const dp=s.pitch-p,dr=wrap(s.roll-b)
   const normalized=abs(dp)/pitchBound+abs(dr)/rollBound
   if(normalized>1){s.pitch=p+dp/normalized;s.roll=b+dr/normalized}
  }
  // The panorama is pitched just past nadir to clear the bow in the cockpit.
  if(s.pitch< -1.55&&!s.panorama)s.pitch=min(-1.55,s.pitch+dt*.29)
  s.pitch=clamp(s.pitch,-1.638,1.55)
  s.orient()
  let boost=keys.ShiftLeft?3.5:1
  let throttle=drive*boost*(assist?ease(1,32,s.agl):1)
  let accel=v(side*14*boost,upInput*21*boost,-throttle*30).applyQuaternion(s.rotation)
  const external=environment(s)
  let radial=s.horiz**2/r-G
  if(assist){
   accel.y-=clamp(radial,-24,24)
   if(drive&&!side&&!upInput&&!s.cruise){
    // Cancel cross-track drift using finite thruster authority. Preserve forward speed.
    const forward=v(0,0,-1).applyQuaternion(s.rotation)
    const slip=s.vel.clone().addScaledVector(forward,-s.vel.dot(forward))
    accel.sub(slip.multiplyScalar(1.55).clampLength(0,34))
   }
   if(!upInput&&!drive&&!side)accel.y-=clamp(s.vel.y*1.56,-36,36)
   if(!drive&&!side&&s.agl<1800){
    accel.x-=clamp(s.vel.x*.9,-25,25);accel.z-=clamp(s.vel.z*.9,-25,25)
   }
  }
  if(s.cruise){
   let cruiseSpeed=min(3.6e6+ease(1.8e8,1.8e9,s.alt)*4e10,900+s.agl*.34)
   let desired=v(0,0,-cruiseSpeed).applyQuaternion(s.rotation)
   if(s.locked&&s.target!==s.world){
    let dest=nearby(s).find(a=>a.w.i===s.target)
    if(dest&&dest.dir.dot(desired.clone().normalize())>.969)desired.copy(dest.dir).multiplyScalar(cruiseSpeed)
   }
   if(s.w.giant&&desired.y<0&&s.agl>s.w.R*1.45){
    cruiseSpeed=min(cruiseSpeed,5000+(s.agl-s.w.R*1.45)*.86)
    desired.setLength(cruiseSpeed)
   }
   if(s.w.giant&&s.agl<=s.w.R*1.45&&desired.y<0){
    s.cruise=false;s.vel.set(0,0,0);s.tell('已退出巡航　·　星环观测区')
   }else if(s.locked&&s.target===s.world&&s.agl<s.w.R*1.32&&s.speed>180000){
    s.cruise=false;s.vel.set(0,0,-s.circ);s.tell('已到达目标近空 · Z 引导着陆')
   }
   if(s.cruise){
    const cap=s.w.giant?min(cruiseSpeed*1.3,giantSpeed(s,desired.clone().normalize())):cruiseSpeed*1.3
    s.vel.lerp(desired,1-Math.exp(-1.55*dt)).clampLength(0,cap)
   }
   if(s.agl<2100){s.cruise=false;s.tell('接近地表 · 已退出巡航')}
  }
  if(s.cruise){s.main=.83;s.forwardJet=-91.3;s.trimX=0;s.fanRPM=0;s.thrust=.9;s.lift=0;s.liftBanks.fill(0);s.drive.setScalar(0);s.cruiseBrake=true;advanceInSpace(s,s.vel.clone().multiplyScalar(dt));return}
  if(s.cruiseBrake){
   s.vel.multiplyScalar(Math.exp(-dt*9))
   if(s.speed<1){s.cruiseBrake=false;s.vel.setScalar(0)}
  }
  if(keys.KeyX){
   s.cruise=false
   accel.copy(s.vel).multiplyScalar(-Math.min(2.1,38/Math.max(.01,s.speed))).sub(external)
  }
  if(assist&&s.agl<4000&&s.vel.y<0){
   const safe=Math.sqrt(Math.max(0,s.agl)*14+.62)
   const limit=clamp((-safe-s.vel.y)*5+7*clamp(-s.vel.y/safe),-32,28)
   accel.y=Math.max(accel.y,limit-external.y)
  }
  integrate(s,accel,external,dt)
 }
 update(dt,keys,look){
  this.shudder*=Math.exp(-dt*2.8)
  if(this.warpTime>0){transit(this,dt);return}
  if(!this.power){this.guide='';this.rate=1;this.cruise=false}
  if(keys.KeyX)this.cruise=false
  if(this.panorama&&!this.guide&&(this.cruise||!this.assist||abs(this.pitchRate)>.08||abs(this.yawRate)>.08||['KeyW','KeyS','KeyA','KeyD','KeyB','KeyQ','KeyE','Space','ControlLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(k=>keys[k])))this.panorama=false
  if(this.guide&&this.panorama){
   this.rate=1;pulse(this,dt,keys)
  }else if(this.guide==='vertical'){
   this.vertical(dt)
  }else if(this.guide){
   this.pulseAge=0;this.pulseFX=exp(this.pulseFX,0,dt,4.5)
   this.pilot(dt)
  }else{this.free(dt,keys,look);pulse(this,dt,keys)}
  if(!this.onGround){switchFrame(this);this.ground()}
  this.orient()
  if(this.gearAuto)this.gearGoal=this.agl>160?0:1
  this.gear+=clamp(this.gearGoal-this.gear,-dt*.44,dt*.44)
  this.heat=clamp(this.w.air*Math.exp(-max(0,this.alt)/15400)*Math.pow(this.speed/2300,3))
  this.time+=dt*this.rate
 }
}
