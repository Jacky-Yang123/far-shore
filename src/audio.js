import {CHARGE,spool} from './transit.js'
import voices from './voices.json'
import {rng,clamp,abs,min,max,sin} from './math.js'
export function makeAudio(){
 let outputNode,context,mix,noise,hum,rumble,gale,wind,aux,voice,lastStep=-1,info={},music=-1
 let volume=.65,muted=false
 function bus(type,f,g){
  let osc=context.createOscillator(),a=context.createGain()
  osc.type=type;osc.frequency.value=f;a.gain.value=g;osc.connect(a).connect(mix);osc.start()
  return {osc,a}
 }
 function filtered(f,vol,kind='lowpass'){
  let src=context.createBufferSource(),filter=context.createBiquadFilter(),a=context.createGain()
  filter.type=kind;filter.frequency.value=f;src.buffer=noise;src.loop=true;src.connect(filter).connect(a).connect(mix)
  a.gain.value=vol;src.start(0,Math.random())
  return {filter,a}
 }
 function init(){
  if(context){context.resume();return}
  context=new AudioContext()
  mix=context.createGain();mix.gain.value=muted?0:volume
  let comp=context.createDynamicsCompressor();outputNode=comp;mix.connect(comp).connect(context.destination)
  let n=2*context.sampleRate;noise=context.createBuffer(1,n,context.sampleRate)
  let a=noise.getChannelData(0),r=rng(955)
  for(let i=0;i<n;i++)a[i]=r()*2-1
  hum=bus('sine',54,.02);aux=bus('triangle',112,.003)
  rumble=filtered(112,.02);gale=filtered(412,.01);wind=filtered(4900,.01,'bandpass')
 }
 function blip(f=750,d=.12,a=.04,kind='sine',after=0,end=f*.87){
  if(!context)return
  let o=context.createOscillator(),g=context.createGain(),t=context.currentTime+after
  o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+min(.019,d*.15));g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(g).connect(mix);o.start(t);o.stop(t+d)
 }
 function burst(f=1100,d=.1,a=.2,after=0){
  if(!context)return
  let src=context.createBufferSource(),g=context.createGain(),b=context.createBiquadFilter(),t=context.currentTime+after
  src.buffer=noise;b.type='lowpass';b.frequency.value=f;src.connect(b).connect(g).connect(mix)
  g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.start(t);src.stop(t+d)
 }
 function click(heavy=false){
  burst(3600,.066,.23);blip(heavy?89:276,.11,.084,'triangle');burst(612,.14,.3,.054)
  if(heavy){blip(58,.91,.15,'sine',.13,33);burst(1700,.65,.36,.15)}
 }
 function speak(i){
  if(!context)return
  burst(4700,.22,.11)
  voice?.pause()
  voice=new Audio('data:audio/mpeg;base64,'+voices[i]);context.createMediaElementSource(voice).connect(mix);voice.volume=1
  voice.play().catch(()=>{})
 }
 function musicCue(minor=false){
  if(!context)return
  let now=context.currentTime
  if(now-music<8&&music>=0)return
  music=now
  let tones=minor?[55,82.407,110,164.81,220,261.63,329.63]:[36.71,55,110,146.83,220,293.66,369.99]
  tones.forEach((f,i)=>{
   for(let h of [1,1.004]){
    let a=context.createGain(),o=context.createOscillator(),t=now+.3*i
    o.frequency.value=f*h;a.gain.setValueAtTime(0,t)
    a.gain.linearRampToValueAtTime(.048/(1+i*.29),t+3.91);a.gain.exponentialRampToValueAtTime(.00001,t+17)
    o.connect(a).connect(mix);o.start(t);o.stop(t+17)
   }
  })
 }
 function update(s,place,dt,intro){
  if(!context||context.state!=='running')return
  let t=context.currentTime,walk=s.mode==='walk',outer=walk?['地表','舷梯'].includes(place):s.view!==0
  const air=clamp(s.w.air*Math.exp(-max(0,s.agl)/8600)),power=+s.power
  const armed=s.warpTime>=CHARGE||s.pulseAge>=spool
  if(armed&&!info.firing&&!s.pulseWarm){
   const amp=s.route?1:.84
   blip(158,.22,.24*amp,'triangle',0,36)
   blip(77,1.43,.32*amp,'sine',.028,26)
   burst(4900,.105,.35*amp);burst(580,.84,.92*amp,.035)
  }
  if(s.pulseAge&&!info.charging&&!s.pulseWarm)blip(72,spool,.11,'sine',0,426)
  if(!armed&&info.firing){
   const tail=s.pulseTail
   if(tail?.fired){
    burst(1220,1.46,.42*tail.fx);blip(104,1.52,.19*tail.fx,'sine',.045,32)
    burst(390,.72,.62*tail.fx,.16)
   }else{burst(900,.48,.52);blip(118,.52,.14,'sine',0,42)}
  }
  info.firing=armed;info.charging=!!s.pulseAge
  let m=outer?air:.76,h=power*min(1,s.thrust+.15)
  let set=(param,val,d=.12)=>param.setTargetAtTime(val,t,d)
  set(hum.osc.frequency,42+h*17+s.warp*135,.34);set(hum.a.gain,m*(.021+h*.138))
  set(aux.a.gain,m*(power?.008:.003)+s.pulseFX*.021);set(aux.osc.frequency,129+h*26+s.warp*116+s.pulseFX*117,.18)
  set(rumble.a.gain,m*(.18+h*1.06+s.shudder)+s.warp*2+s.pulseFX*1.65);set(rumble.filter.frequency,115+h*63+s.warp*190)
  set(gale.a.gain,air*(outer?.129:.035)+min(1,s.speed*.001)*air*.7+(place==='气闸'&&s.pressure!==s.pressureGoal?.45:0))
  set(wind.a.gain,s.warp*.069+s.pulseFX*.058+(walk?.017*(.61+.39*sin(t*2.17)):0)+(s.world===0?.04*air:0))
  if(walk&&Math.floor(s.bob/Math.PI)!==lastStep&&s.walkSpeed>.7&&abs(s.vy)<.5){
    lastStep=Math.floor(s.bob/Math.PI);burst(outer?1010:1800,.17,.19);blip(outer?91:130,.143,.051,'triangle',0,52)
  }
  for(let name of ['outer','inner','ramp','pressure','liftY','power','warpTime','onGround']){
   let status=name==='warpTime'?!!s.warpTime:name in s&&name+'Goal' in s?s[name]===s[name+'Goal']:name==='liftY'?s.liftGoal===s.liftY:s[name]
   if(info[name]!==undefined&&info[name]!==status){
    if(name==='warpTime'){musicCue(true);blip(status?42:292,3,.09,'sine',0,status?410:52)}
    else click(true)
   }
   info[name]=status
  }
 }
 return {init,click,blip,burst,speak,update,musicCue,
  pause(b){if(!context)return;if(b){context.suspend();voice?.pause()}else{context.resume();if(voice?.paused&&!voice.ended)voice.play().catch(()=>{})}},
  set(level,mute=false){volume=level;muted=mute;if(mix)mix.gain.value=muted?0:level;if(voice)voice.volume=1},
  stopVoice(){voice?.pause();voice=null},get bus(){return outputNode},get muted(){return muted},get context(){return context}}
}
