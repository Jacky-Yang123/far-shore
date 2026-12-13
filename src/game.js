import {resetDrive} from './drive.js'
import {HANDOFF,ARRIVAL,CHARGE,spool,exitHeight,idlePulse} from './transit.js'
import {worldLight as lighting,ready} from './surfaces.js'
import {surface} from './geology.js'
import {nearby,aim} from './system.js'
import {controls} from './controls.js'
import {film} from './film.js'
import {weather} from './weather.js'
import {makeTerrain} from './terrain.js'
import {makePort} from './port.js'
import * as T from 'three'
import {v,sin,cos,PI,rad,clamp,max,min,abs,exp,mix,group,ease} from './art.js'
import {Flight} from './flight.js'
import {makeCabin,SEAT} from './cabin.js'
import {initWalk,walkCamera,walk,interaction,use,place,seatEnable} from './walk.js'
import {sunlight,destinations as worlds} from './worlds.js'
export function game(view,ship,title){
 let {cam,scene,renderer,fill,key}=view
 const $=id=>document.getElementById(id)
 let control={},look={x:0,y:0},time=0,paused=false,screen='title',review=false,toast='',ttl=0
 let tell=(msg,t=3)=>{toast=msg;ttl=t}
 let s=new Flight(tell);initWalk(s)
 let cabin=makeCabin(ship.root);cabin.c.visible=false
 let land=makeTerrain(scene),port=makePort(scene)
 land.base.visible=port.root.visible=false
 let fog=new T.FogExp2(0xa6b5c6,.00092)
 const play=$('play')
 function begin(resume=false){
  $('title').hidden=true;play.hidden=false;screen='play';cabin.c.visible=true
  if(!resume){intro=0;s.power=false;input.clear()}
 }
 let intro=-1,previewOffset=false,chase=0,flow=0,pan=0
 const input=controls(s,view,cabin,{keys:control,look,playing:()=>screen==='play',intro:()=>intro>=0,review:()=>review,pause:b=>paused=b,start:begin,skip:finishIntro,lockTarget:()=>aim(s,cam)})
 const movie=film(ship,port,cam,input,cabin),meteo=weather(scene)
 function finishIntro(){intro=-1;movie.stop();input.sound.stopVoice();s.power=true;s.lights=false;input.clear();tell('按 Z 自动升空　·　或按住空格起飞',6)}
 let accumulator=0
 const bulb=new T.SpotLight(0xe0f1ff,0,87,.48,.65,1.9)
 scene.add(bulb,bulb.target)
 function renderGame(dt){
  let f=s.mode==='seat'
  const manual=f&&!s.onGround&&!s.guide&&(!review||s.warpTime>0)
  chase=exp(chase,manual?1:0,dt,2.7)
  const jumpView=ease(0,2.38,s.warpTime)*(1-ease(9.1,ARRIVAL,s.warpTime))
  const panoramic=s.panorama?(s.route?(s.warpTime>=HANDOFF?ease(6.3,10.75,s.warpTime):1-ease(0,CHARGE,s.warpTime)):1)*ease(.35,2.5,s.alt/s.w.R):0
  pan=exp(pan,panoramic,dt,5)
  const motion=input.prefs.motion*.01
  const tail=s.pulseTail
  const beat=s.route?s.warpTime-CHARGE:s.pulseWarm?3:tail?tail.clock+tail.age-spool:s.pulseAge-spool
  const wave=clamp(beat/(s.route?.62:.82))
  const cancel=tail&&!tail.fired
  const ignition=cancel?-ease(-spool,0,tail.clock-spool)*.48*(1-ease(0,tail.duration,tail.age)):
   beat>=0?Math.exp(-beat*(s.route?5:3.65))*Math.cos(beat*(s.route?12:10)):-ease(s.route?-.51:-spool,0,beat)*(s.route?.52:.48)
  const recoil=tail?.fired?tail.fx*Math.sin(tail.age*5.5)*Math.exp(-tail.age*2.2)*.58:0
  const kick=(s.route?1:.84)*ignition-recoil
  const rushing=max(s.warp,.88*s.pulseFX,s.cruise?.22*ease(15000,950000,s.speed):0)
  flow+=dt*(.5+2.62*rushing)
  cam.up.set(0,1,0)
  ship.root.quaternion.copy(s.rotation)
  if(s.mode==='walk'||s.mode==='stand'||s.mode==='sit'){
   walkCamera(s,cam);cam.fov=72
  }else if(s.view===0){
    cam.position.copy(SEAT);cam.position.y+=.32*pan;cam.position.z-=.32*pan;cam.position.applyQuaternion(s.rotation)
    cam.quaternion.setFromEuler(new T.Euler(s.lookY-.115,s.lookX,0,'YXZ')).premultiply(s.rotation);cam.fov=75
  }else if(s.view===1){
   const autoFrame=previewOffset?0:1-jumpView
   const reveal=(1-ease(25,1950,s.agl))*autoFrame
   const coast=ease(200,4400,s.agl)*(1-ease(54000,175000,s.agl))*autoFrame
   const climb=ease(85,740,s.agl)*ease(.002,.36,s.pitch)*(1-ease(.83,1.4,s.pitch))*autoFrame
   const angle=autoFrame*(1-chase)*(1-ease(.89,1.32,Math.abs(s.pitch)))
   const portView=s.world===0?(1-ease(0,350,s.agl))*(1-ease(100,450,Math.hypot(s.x,s.z))):0
   cam.position.set(0,mix(104-56*reveal+21*coast+28*chase,111,pan)+s.lookY*164+portView*114,364+37*pan-3*reveal-19*Math.abs(s.lookY)).applyAxisAngle(v(0,1,0),s.lookX-angle*(.643+.536*reveal-.25*portView-.086*coast+.196*climb)).applyAxisAngle(v(1,0,0),-.58*s.pitch*climb*(1-chase)).applyQuaternion(s.rotation)
   cam.position.y=max(6-s.agl,cam.position.y)
   if(s.agl<2000){
    for(let j=4;j<=10;j++){
     let k=j/10,h=surface(s.w,s.x+cam.position.x*k,s.z+cam.position.z*k)
     cam.position.y=mix(max(cam.position.y,(h-s.alt+11)/k),cam.position.y,ease(1050,2000,s.agl))
    }
   }
   const orbitView=ease(.24,.98,s.alt/s.w.R)
   const tilt=ease(.31,1.24,Math.abs(s.pitch))
   let track=mix(Math.max(tilt,orbitView),.58,jumpView)
   if(track>.001||cam.aspect<1.25){
    cam.position.multiplyScalar((1+.168*track)*max(1,min(2.1,1.32/cam.aspect)))
    cam.position.y=max(6-s.agl,cam.position.y)
   }
   if(portView>0){
    const apron=max(ease(155,220,abs(cam.position.x)),ease(245,320,abs(cam.position.z)))
    cam.position.y=max(cam.position.y,(6+95*apron)*portView-s.agl)
   }
   cam.up.set(0,1,0).applyQuaternion(s.rotation).lerp(v(0,1,0),max(1-ease(8,60,s.agl),climb*.94*(1-chase))).normalize()
   cam.lookAt(v(0,20+44*pan,10+track*7+11*reveal-32*chase).applyQuaternion(s.rotation))
   cam.fov=cam.aspect<1.2?63:44-5*ease(3200,34000,s.agl)+track*8.2+pan*2.6
  }else{
    cam.position.set(0,3.87,-10).applyQuaternion(s.rotation)
    cam.rotation.set(-PI/2,0,0);cam.quaternion.premultiply(s.rotation);cam.fov=90
  }
  if(intro>=0)movie.run(intro,s)
  else if(s.mode==='seat'&&s.view!==2){
   let strength=input.prefs.motion*.01*(s.shudder*.029+(!s.onGround&&s.thrust>0?.0011*s.thrust:0))
   cam.rotateZ(sin(time*23.1)*strength);cam.rotateX(sin(time*31.5)*strength*.39)
  }
  if(intro<0)cam.fov=clamp(2*Math.atan(Math.tan(cam.fov*rad/2)/(s.zoom||1))/rad+motion*(rushing*(s.view===0?13:9)+kick*10),12,104)
  cam.updateProjectionMatrix()
  let sun=sunlight(s.w,s.time).applyQuaternion(s.frame.clone().invert())
  if(s.warp>0)sun.lerp(v(-.53,.77,.41).applyQuaternion(s.rotation),s.warp).normalize()
  const sky=scene.userData.sky
  sky.course.value.set(0,0,-1).applyQuaternion(s.rotation)
  sky.courseRight.value.set(1,0,0).applyQuaternion(s.rotation)
  let size=0;sky.ringCourse.value.set(0,0)
  if(s.route&&s.warpTime<HANDOFF+.9){
   const dest=worlds[s.route.to]
   sky.beacon.value.setHex(dest.base)
   if(dest.giant&&s.warpTime<HANDOFF)sky.ringCourse.value.set(s.warp,+(dest.i===21))
   if(!dest.giant||s.warpTime<HANDOFF)size=dest.R/(dest.R+s.route.length*(1-s.route.progress)+exitHeight(s,dest))
  }
  sky.impulse.value.set(wave,(s.route?1.32:cancel?0:1.12)*motion*ease(0,.055,wave)*(1-ease(.49,1,wave)))
  sky.driveFX.value.set(rushing,flow,size,ease(2.6,3.95,s.warpTime)*(1-ease(HANDOFF,HANDOFF+.9,s.warpTime)))
  let where=place(s),inside=(s.mode!=='seat'||s.view===0)&&where!=='地表'&&where!=='舷梯'
  if(s.mode==='seat')inside=s.view===0
  let day=clamp(sun.y*8+.35)
  if(intro>=0)inside=intro>=11&&(intro<33||intro>=38)
  let mist=meteo(s,cam,sun,time,where,inside)
  view.u.climate.value.set(s.w.R,s.alt+cam.position.y,s.w.air>.07&&s.w.cloud>.07?s.w.cloud:0,s.time)
  let height=cam.position.y+s.alt,cloud=s.w.cloud>.07?ease(1010,1440,height)*(1-ease(1910,2420,height)):0
  view.light(sun,inside?cam.position:v(),inside?54:209)
  const vacuum=ease(3400,28500,height)
  key.intensity=day*(s.w.air?mix(3.66,4.27,vacuum):4.27)*(1-.86*mist);key.color.set(0xffddbc).lerp(new T.Color(0xfff3e4),ease(.03,.22,sun.y)).lerp(new T.Color(0xffe7cb),inside?1:ease(.015,.21,mist))
  fill.intensity=inside?.36:mix(s.w.air?.94:[1,10,12].includes(s.world)?.42:.245,.245,vacuum);fill.color.set(0xacccee);fill.groundColor.set([1,10,12].includes(s.world)?0x98b0c4:0x626e88).lerp(new T.Color(0x626e88),vacuum)
  scene.environmentIntensity=inside?.19:.23
  bulb.position.copy(cam.position)
  bulb.target.position.set(0,0,-20).applyQuaternion(cam.quaternion).add(cam.position)
  bulb.intensity=s.head&&s.mode==='walk'?121:0
  const rel=max(0,s.alt)/s.w.R
  const stationLight=s.w.air>.2&&s.w.wet?0x659ed3:s.w.base
  lighting.planetTone.value.set(stationLight).multiplyScalar((.026+.86*day)/((1+rel)*(1+rel)))
  lighting.planetDisk.value.set(0,-1,0,Math.sqrt(Math.max(0,1-1/((1+rel)*(1+rel)))))
  lighting.roomState.value.set(s.cargo?1:.18,s.dining?1:.22,s.reading?1:.16,s.dim?.18:1)
  lighting.shipLamps.value=s.lights?1:0;view.u.shaftStrength.value=inside?.23:1
  lighting.raininess.value=mist;lighting.air.value=s.w.air;lighting.wet.value=+s.w.wet
  lighting.thermal.value=s.heat;lighting.turbine.value=s.main;lighting.gearLights.value=s.gearLights=(s.power||s.mode!=='seat'?1:0)*s.gear*(1-ease(36,176,s.agl));lighting.sunHeight.value=sun.y
  // Never reuse moving or cinematic casters. The view matrix is checked separately.
  scene.userData.restPose=intro<0&&s.onGround&&s.ignition===0?
   [s.world,s.x,s.z,s.alt,s.yaw,s.pitch,s.roll,s.gear,s.outer,s.inner,s.ramp,s.liftY,s.liftDoor,s.blind,where,s.mode,s.view].join('|'):null
  ship.update(s.gear,s.thrust,s.lights,s)
  cabin.c.visible=true;cabin.update(s,time)
  // Only the bridge windows and the open port lock give an outside camera a line of sight inside.
  const eye=cam.position.clone().applyQuaternion(s.rotation.clone().invert())
  const sealed=where==='穿梭机库'||Math.abs(eye.x)<15.55&&eye.y>5.44&&eye.y<20.6&&eye.z>-110.2&&eye.z<-59.95
  const ladder=eye.z>=-78.5&&eye.x>-.6&&eye.x<8.6
  const deck=Math.max(0,Math.min(2,Math.floor((eye.y-5.77)/5)))
  cabin.rooms.forEach((room,i)=>{
    room.visible=sealed?(ladder||i===deck||i===deck+1):i===2||i===0&&(s.outer>.01||s.ramp>.01)
  })
  scene.fog=fog
  fog.color.set(s.w.sky).multiplyScalar(.33+.33*day)
  fog.color.lerp(new T.Color(s.world===19?0x6e928c:s.world===3?0x5f849b:0x6b849d).multiplyScalar(s.world===19?.55:.314),ease(0,.36,mist))
  fog.density=s.w.air*(.00045+.0015*mist*(1-.76*ease(75,1150,height)))*Math.exp(-max(height,0)/3150)+cloud*.00018
  fill.intensity=mix(fill.intensity,inside?.3:.861,ease(.01,.51,mist))
  view.u.exposure.value=input.prefs.exposure*mix(.0102,.00934,ease(0,.44,mist))
  view.u.mist.value=mist
  view.u.dof.value=intro<0?0:intro<5?1.1:intro<11?.55:intro<16?1.27:intro<20.61?2.5:intro<23?2:intro<29?2.6:intro<30.27?1.65:intro<38?1.05:intro<40.1?2:0
  view.u.focus.value=intro<5?18:intro<11?250:intro<16?1:intro<20.61?.49:intro<23?.91:intro<29?130:intro<30.27?.5:intro<33?139:intro<38?62:.39
  view.u.warp.value=s.warp
  port.update(s,intro>=0?intro:null)
  land.update(s,cam,time)
  const others=nearby(s)
  input.marker(others)
  view.backdrop(cam,s.w,s.alt+cam.position.y,sun,s.time,false,s.warp,new T.Matrix4().makeRotationFromQuaternion(s.frame),mist,others)
 }
 function preview(mode,w,x,y,z,yaw,pitch){
  review=true;screen='play';$('title').hidden=true;play.hidden=true
  input.clear()
  // Select the framing once per authored shot, never on the first pixel of a drag.
  previewOffset=(mode==='high'||mode==='exterior')&&Math.abs(yaw)>.001
  if(mode!=='intro'){intro=-1;movie.stop()}
  resetDrive(s);idlePulse(s);s.panorama=false;pan=0;s.guide='';s.roll=0;s.rate=1;s.burst=0;s.warpTime=s.warp=0;s.route=null;s.cruise=false
  s.outer=s.ramp=s.inner=0;s.view=0;s.foot=null;s.thrust=0;s.standing=0;s.vel.set(0,0,0);s.time=0
  s.world=w;s.mode='seat';s.view=0;s.lookX=s.lookY=0
  s.alt=0;s.agl=0;s.pitch=0;s.yaw=0;s.power=true;s.gear=1;s.onGround=true;s.positionAt(0,0);s.orient()
  if(mode==='intro'){intro=x;play.hidden=false;$('flight').hidden=true}
  else if(mode==='walk'){s.mode='walk';s.player.set(x,y===0?surface(s.w,x,z):y,z);s.wyaw=yaw;s.wpitch=pitch;s.ramp=s.outer=1;s.standing=1;s.power=false}
  else if(mode==='high'){s.alt=s.agl=x;s.view=y||0;s.pitch=pitch;s.lookX=yaw;s.onGround=false;s.thrust=s.main=.61;s.gear=+(x<150);s.orient()}
  else if(mode==='exterior'){s.view=1;s.lookX=yaw}
  else if(mode==='orbit'){s.target=w;s.insertOrbit();s.view=x||0}
  else if(mode==='seat'){s.lookY=pitch;s.lookX=yaw;s.standing=0}
 }
 function update(dt){
   input.poll()
   if(paused)return
   time+=dt;ttl-=dt
   if(screen==='title'){title(time);return}
   if(!review&&!paused){
    if(intro>=0){
      intro+=dt;s.time+=dt;s.power=intro>=17.54
      if(intro>=43)finishIntro()
    }else{
    accumulator+=dt
    while(accumulator>=1/90){
     let h=1/90
     input.tick(h)
     if(s.mode==='seat')s.update(h,control,look)
     else s.time+=h
     walk(s,cabin,h,control)
     look.x=look.y=0;accumulator-=h
    }
    }
    input.draw(time,ttl>0?toast:'')
    input.sound.update(s,place(s),dt,intro)
   }
   renderGame(dt)
 }
 let last=0,frames=0,ft=0,stats={}
 function draw(now){
   if(review&&location.search.includes('capture=1'))return
   const elapsed=now-last
   let dt=min(elapsed/1000,.06);last=now
   if(!review&&!paused&&screen==='play')view.adapt(elapsed,input.prefs.adaptive)
   update(dt)
   renderer.info.autoReset=false;renderer.info.reset()
   view.render(time)
   frames++;ft+=dt
   if(ft>.5){stats={...renderer.info.render,...renderer.info.memory,fps:Math.round(frames/ft)};frames=0;ft=0}
   $('loading').hidden=true
   requestAnimationFrame(draw)
 }
 if(location.search.includes('review'))window.far={frame:t=>{time=t;update(0);view.render(t)},preview,s,view,ship,cabin,input,movie,update,get paused(){return paused},walkStep:dt=>walk(s,cabin,dt,control),keys:control,physics:(dt=1/90)=>{input.tick(dt);if(s.mode==='seat')s.update(dt,control,look);walk(s,cabin,dt,control)},use:()=>input.keydown('KeyE'),stats:()=>stats,interaction:()=>interaction(s,cabin)}
 ready.then(()=>requestAnimationFrame(draw)).catch(error=>{
  let el=$('loading');el.hidden=false;el.textContent=error.message+'　·　点击重新载入';el.onclick=()=>location.reload()
 })
}
