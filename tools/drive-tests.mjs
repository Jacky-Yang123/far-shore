import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Flight} from '../src/flight.js'
import {worlds} from '../src/worlds.js'
import {bells,liftLimit} from '../src/drive.js'
const step=(s,keys={})=>s.update(1/90,keys,{x:0,y:0})
const run=(s,n,keys={})=>{for(let i=0;i<n;i++)step(s,keys)}
const up={Space:true}
let checks=[]
for(const w of worlds){
 const s=new Flight();s.world=w.i
 s.power=false;s.guideFlight();run(s,130,up)
 assert.ok(s.onGround&&!s.lift&&!s.alt&&!s.main&&!s.guide)
 s.power=true
 run(s,6,up);run(s,45);assert.ok(s.onGround&&!s.alt)
 let ticks=0,first=0,ratio=0
 while(s.onGround&&ticks<200){
  step(s,up);ticks++
  if(!first&&s.lift>0)first=ticks
  if(s.onGround){
   assert.ok(s.alt===0&&s.loadRatio<=1&&s.vel.length()===0)
   assert.ok(Math.abs(s.loadRatio+s.contactLoad-1)<1e-6)
   ratio=s.loadRatio
  }
  assert.equal(s.main,0)
  assert.ok(Math.abs(s.liftBanks.reduce((a,b)=>a+b)/6-s.lift)<1e-6)
 }
 assert.ok(ticks<200&&first>0&&first<ticks&&s.loadRatio>1&&s.vel.y>0)
 const release=s.loadRatio
 run(s,240,up);run(s,630)
 const lift=s.lift*liftLimit*Math.cos(s.cant)*Math.cos(s.sweep)
 assert.ok(Math.abs(s.vel.y)<.03&&Math.abs(lift-w.g)<.06)
 s.assist=false;s.power=false;run(s,60)
 assert.ok(s.vel.y<0&&s.lift<.002)
 const f=new Flight();f.target=w.i;f.insertOrbit();f.guideFlight()
 let terminal=0,steps=0
 while(!f.onGround&&steps++<90*220){terminal=f.vel.y;step(f)}
 assert.ok(f.onGround&&Math.abs(terminal)<1.5&&f.dst<2)
 run(f,150);assert.ok(f.onGround&&f.contactLoad>.999&&f.lift<.001)
 checks.push({world:w.code,first:first/90,release:ticks/90,pre:ratio,post:release,hover:lift,g:w.g,touchdown:terminal})
}
for(const [axis,datum] of [[0,0],[2,-2]])assert.equal(bells.reduce((k,q)=>k+q[axis]-datum,0),0)
const f=new Flight();f.guideFlight()
let prev=0,maxJump=0,steps=0
while(f.guide&&steps++<90*120){
 step(f);maxJump=Math.max(maxJump,Math.abs(f.rate-prev));prev=f.rate
 if(!f.onGround&&f.alt<20)assert.ok(f.lift>0&&f.main<.001)
}
assert.ok(f.orbit&&f.rate===1&&maxJump<=1)
console.log(checks.length,'worlds passed',checks[0],f.alt)
fs.mkdirSync('verification/transit',{recursive:true})
fs.writeFileSync('verification/transit/forces.json',JSON.stringify(checks,null,2))
