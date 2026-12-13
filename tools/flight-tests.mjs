import {Flight} from '../src/flight.js'
import {clearances, surface} from '../src/geology.js'
import {nearby} from '../src/system.js'
import {worlds,sunlight} from '../src/worlds.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const log=[]
function pass(name,data){console.log(name,JSON.stringify(data));log.push({name,data})}
function run(s,n,k={}){for(let i=0;i<n*90;i++)s.update(1/90,k,{x:0,y:0})}
function until(s,test,key={},limit=270){
 let i=0
 while(!test()&&i++<90*limit)s.update(1/90,key,{x:0,y:0})
 if(!test())throw Error('timeout '+[s.world,s.x,s.z,s.alt,s.agl,s.guide,s.bad])
 return i/90
}
for(let i of [0,1]){
 const s=new Flight();s.world=i
 run(s,30);assert.equal(s.onGround,true);assert.equal(s.alt,0)
 run(s,4,{Space:true});let peak=s.agl
 run(s,3,{KeyX:true});run(s,1,{KeyD:true})
 run(s,2,{KeyX:true})
 until(s,()=>s.onGround,{ControlLeft:true})
 const pose=[s.x,s.alt,s.z];run(s,120)
 assert.deepEqual(pose,[s.x,s.alt,s.z]);assert.equal(s.bad,'')
 pass('manual '+s.w.name,{peak,pose,hold:120})
}
{
 const s=new Flight()
 s.guideFlight();until(s,()=>s.agl>3400);s.guideFlight()
 run(s,8,{KeyX:true,KeyB:true})
 until(s,()=>s.agl<750,{ControlLeft:true})
 run(s,4,{KeyX:true})
 run(s,3,{KeyA:true,KeyW:true});run(s,3,{ArrowLeft:true,KeyW:true})
 run(s,3,{KeyX:true})
 assert.ok(s.agl>400&&Math.abs(s.yaw)>1)
 pass('cloud return and turn',{agl:s.agl,yaw:s.yaw,x:s.x,z:s.z})
}
{
 const s=new Flight();s.target=1;s.insertOrbit();s.assist=false
 const v0=s.vel.clone().applyQuaternion(s.frame)
 run(s,4,{ArrowRight:true,KeyQ:true})
 const diff=v0.distanceTo(s.vel.clone().applyQuaternion(s.frame));assert.ok(diff<2);assert.ok(s.orbit)
 let stable=s.peri;s.vel.multiplyScalar(.03);assert.ok(!s.orbit&&s.peri<0)
 run(s,60);assert.ok(s.vel.y<0)
 pass('inertia orbit decay',{diff,stable,fall:s.vel.y})
}
{
 const s=new Flight();s.target=1;s.insertOrbit();s.target=18;s.locked=true
 s.beginJump();run(s,2);s.beginJump();assert.ok(!s.warpTime&&s.world===1)
 s.approach='夜侧';s.beginJump();run(s,11.21);assert.ok(s.world===18&&s.alt>s.w.R)
 let elevation=sunlight(s.w,s.time).applyQuaternion(s.frame.clone().invert()).y
 assert.ok(elevation<-.98)
 s.target=0;s.approach='日照侧';s.beginJump();run(s,11.21);assert.equal(s.world,0)
 pass('warp cancel night and home',{elevation,alt:s.alt})
}
{
 const s=new Flight();s.target=1;s.insertOrbit()
 let nr=nearby(s).find(a=>a.w.i===2)
 s.target=2;s.locked=true;s.cruise=true
 // Steer the free-flight controls along the moving line of sight, keeping the velocity continuous.
 let i=0
 while(s.world!==2&&i++<240*90){
  let d=nearby(s).find(a=>a.w.i===2).dir
  s.pitch=Math.asin(d.y);s.yaw=Math.atan2(-d.x,-d.z)
  run(s,1/90)
 }
 assert.equal(s.world,2)
 pass('interplanetary cruise without jump',{secs:i/90,range:nr.range,alt:s.alt})
}
{
 const s=new Flight();s.world=1
 let x=393,z=-82
 s.positionAt(x,z);s.alt=surface(s.w,x,z)+8;s.agl=8;s.onGround=false
 run(s,3,{ControlLeft:true})
 assert.ok(!s.onGround&&s.bad)
 const error=s.bad;run(s,5,{Space:true})
 assert.ok(s.agl>30)
 pass('slope refusal and climb',{error,agl:s.agl})
}
{
 const s=new Flight()
 for(let a of [1.5707963,3.1415925,3.1415928,4.71]){
  s.positionAt(s.w.R*a,0)
  s.alt=1400;s.agl=1400;s.onGround=false;s.vel.set(600,0,-120);run(s,.28)
  assert.ok([s.alt,s.x,s.z,s.agl,...s.frame.toArray()].every(Number.isFinite))
 }
 pass('coordinate seams',{tests:4})
}
fs.mkdirSync('verification',{recursive:true});fs.writeFileSync('verification/flights.json',JSON.stringify(log,null,2))
