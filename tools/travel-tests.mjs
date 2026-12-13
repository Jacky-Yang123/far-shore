import assert from 'node:assert/strict'
import {Flight} from '../src/flight.js'
import {aim,nearby} from '../src/system.js'
import {worlds,giants} from '../src/worlds.js'
import {ARRIVAL} from '../src/transit.js'
import fs from 'node:fs'
const rows=[]
const tick=(s,k={})=>s.update(1/90,k,{x:0,y:0})
const run=(s,t,k)=>{for(let i=0;i<Math.round(t*90);i++)tick(s,k)}
function setup(){
 const s=new Flight()
 s.alt=s.agl=158540;s.onGround=false;s.gear=0
 s.vel.set(0,0,-s.circ)
 return s
}
const probe=setup()
probe.beginJump();assert.equal(probe.warpTime,0)
probe.target=probe.world;probe.locked=true;probe.beginJump();assert.equal(probe.warpTime,0)
probe.target=1;probe.beginJump();run(probe,1.5);probe.beginJump()
assert.equal(probe.warpTime,0);assert.equal(probe.world,0)
probe.beginJump();run(probe,3);probe.beginJump();run(probe,4)
assert.equal(probe.world,1);assert.equal(probe.warpTime,0)
for(const w of worlds){
 const s=setup()
 if(!w.i){s.world=1;s.alt=s.agl=68000}
 s.target=w.i;s.locked=true;s.beginJump()
 let progress=0,frames=0
 while(s.warpTime&&frames++<1200){
  tick(s)
  const fraction=s.route?.progress??1
  assert.ok(fraction>=progress&&fraction<=1&&Number.isFinite(s.alt))
  progress=fraction
 }
 assert.equal(w.i,s.world)
 assert.ok(Math.abs(frames/90-ARRIVAL)<.02&&Math.abs(s.agl-w.R*4)<3)
 const agl=s.agl
 run(s,1.5);assert.ok(s.agl>21800)
 if(w.i%2){
  run(s,.41,{KeyR:true});assert.equal(s.burst,0)
  run(s,1.8,{KeyR:true});assert.ok(s.burst>0&&s.alt<agl)
  run(s,2.7);assert.equal(s.burst,0)
  run(s,16,{KeyR:true})
  assert.ok(Math.abs(s.agl-22000)<4)
 }
 const anchor=[s.x,s.z]
 s.land()
 let n=0
 while(!s.onGround&&n++<90*90)tick(s)
 const result={name:w.name,agl,seconds:+(n/90).toFixed(2),offset:+Math.hypot(s.x-anchor[0],s.z-anchor[1]).toFixed(3),landed:s.onGround}
 console.log(result)
 assert.ok(n<90*55&&s.onGround&&s.gear>.98&&result.offset<.001&&!s.bad)
 rows.push(result)
}
for(const w of giants){
 const s=setup();s.world=w.parent
 const ring=nearby(s).find(o=>o.w===w)
 aim(s,{getWorldDirection:()=>ring.dir})
 assert.equal(s.target,w.i);s.beginJump();run(s,12);assert.equal(s.world,w.i)
 s.land();assert.equal(s.guide,'')
 run(s,18,{KeyR:true});assert.ok(s.agl>=s.w.R*1.36)
 s.target=w.parent;s.approach='近地航道';s.beginJump();run(s,12)
 assert.ok(Math.abs(s.agl-22000)<3)
}
const diverted=setup()
diverted.world=1;diverted.locked=true;diverted.site=[393,-82];diverted.positionAt(...diverted.site)
diverted.alt=diverted.agl=280;diverted.vel.setScalar(0)
const before=[diverted.x,diverted.z,diverted.alt]
diverted.land();run(diverted,5)
assert.deepEqual([diverted.x,diverted.z,diverted.alt],before)
assert.equal(diverted.guide,'vertical');assert.ok(diverted.drop.bad)
diverted.land();assert.equal(diverted.guide,'');diverted.guideFlight();run(diverted,42)
assert.ok(diverted.onGround&&!diverted.bad&&diverted.dst<2)
const local=setup()
local.world=1;local.alt=local.agl=1700;local.yaw=.37;local.positionAt(12,-8)
local.locked=true;local.site=local.targetSite=[120000,-87000]
local.land();run(local,40)
assert.ok(local.onGround&&Math.hypot(local.x-12,local.z+8)<.001)
assert.deepEqual(local.targetSite,[120000,-87000]);assert.equal(local.yaw,.37)
const coasting=setup(),boosted=setup()
run(coasting,4);run(boosted,4,{KeyR:true})
const ratio=boosted.dst/coasting.dst
assert.ok(ratio>10)
run(boosted,2)
assert.equal(boosted.burst,0)
const down=setup();down.pitch=-1.54
run(down,14,{KeyR:true})
assert.ok(down.agl>2200)
console.log('boost distance ratio',ratio,'downward limit',down.agl)
fs.mkdirSync('verification/transit',{recursive:true})
fs.writeFileSync('verification/transit/routes.json',JSON.stringify({rows,ratio},null,2))
