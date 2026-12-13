import assert from 'node:assert/strict'
import {Flight} from '../src/flight.js'
import {height,feet} from '../src/geology.js'
import {v} from '../src/math.js'
import {spool,rise,coast} from '../src/transit.js'
const tick=(s,keys={})=>s.update(1/90,keys,{})
function run(s,seconds,keys){
 for(let i=0;i<Math.round(seconds*90);i++)tick(s,keys)
}
for(const [angle,yaw] of [[2.001,0],[2.036,0],[2.933,0],[2.203,0],[2.001,.6],[2.001,2.83]]){
 const s=new Flight()
 s.world=3;s.site=[0,0];s.targetSite=[1513,1182]
 s.positionAt(2603600*Math.sin(angle),2603600*Math.cos(angle))
 s.onGround=false;s.yaw=yaw;s.agl=5;s.alt=height(s.w,s.x,s.z)+5;s.orient()
 const spot=[s.x,s.z,s.yaw]
 s.land()
 assert.equal(s.drop.bad,'')
 const f=s.drop
 assert.ok(Math.max(...f.levels)-Math.min(...f.levels)>5)
 for(let i=0;i<720&&!s.onGround;i++){
  const before=s.alt
  tick(s)
  assert.ok(s.alt<before+.02)
  assert.deepEqual([s.x,s.z,s.yaw],spot)
 }
 assert.ok(s.onGround&&s.agl===0&&!s.bad)
 assert.deepEqual(s.targetSite,[1513,1182])
 const gap=(a,b,y)=>{
  const p=v(a,y,b).applyQuaternion(s.rotation)
  return Math.abs(p.y+s.alt-height(s.w,s.x+p.x,s.z+p.z))
 }
 feet.forEach(([a,b],i)=>assert.ok(gap(a,b,f.stroke[i])<.001))
 assert.ok(gap(-40,-69,f.exit-s.alt)<.001&&gap(-16.89,-76,f.pillar)<.001)
 const launch=angle===2.001
 if(launch)s.guideFlight()
 for(let i=0;i<360;i++){
  tick(s,launch?{}:{Space:true})
  if(s.onGround)assert.ok(Math.abs(s.pitch-f.pitch)+Math.abs(s.roll-f.roll)<.0001)
 }
 assert.ok(!s.onGround&&s.agl>6)
}
function ready(){
 const s=new Flight()
 s.onGround=false;s.alt=s.agl=8e7;s.gear=0;s.assist=false
 return s
}
const r={KeyR:true}
const tap=ready()
run(tap,spool-.1,r);assert.equal(tap.burst,0)
run(tap,.2);assert.ok(tap.pulseFX>0&&!tap.burst)
run(tap,.4);assert.equal(tap.pulseFX,0)
const s=ready()
run(s,spool+rise/2,r)
const mid=s.burst
run(s,rise/2+.5,r)
const peak=s.burst
assert.ok(mid>peak*.15&&mid<peak*.5&&peak>7.9e6)
let halfway
for(let i=1;i<=coast*90;i++){
 const speed=s.burst,fx=s.pulseFX
 tick(s)
 assert.ok(s.burst<=speed&&s.burst>speed-peak*.01&&s.pulseFX<=fx)
 if(i===90)halfway=s.burst
}
assert.ok(Math.abs(halfway-peak*.5)<1)
assert.equal(s.burst,0);assert.equal(s.pulseFX,0)
run(s,3.5,r);run(s,.85)
const warm=s.burst
tick(s,r);assert.ok(s.burst>=warm&&s.burst-warm<peak*.01)
run(s,.35,r);assert.ok(s.burst>warm)
tick(s,{KeyX:true});assert.equal(s.burst,0);assert.equal(s.pulseFX,0)
console.log('6 fixed-position slope landings and takeoffs, ramp, six feet, tap, restart, brake OK',{mid,peak,halfway})
