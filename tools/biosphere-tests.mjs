import assert from 'node:assert/strict'
import {worlds,giants} from '../src/worlds.js'
import {biomeAt,flora} from '../src/biomes.js'
import {height,surface,clearances,waterLevel} from '../src/geology.js'
import {Flight} from '../src/flight.js'
import {scatter} from '../src/growth.js'
import {nearby,siteVector,giantSpeed,aim} from '../src/system.js'
import {v} from '../src/math.js'
const run=(s,seconds,keys={})=>{for(let i=0;i<seconds*90;i++)s.update(1/90,keys,{})}
for(const w of worlds.filter(flora)){
 let samples=0,safe=0,wrong=0,visited=0
 for(let i=1;i<=800;i++){
  const x=w.R*Math.cos(i)*i/375,z=w.R*Math.sin(i)*i/375
  const h=height(w,x,z),b=biomeAt(w,x,z)
  if(Math.abs(b.coast)>.01&&Math.hypot(x,z)>15000){
   samples++
   if((b.coast>0)!==(h>waterLevel(w)))wrong++
  }
  if(h<0||clearances(w,x,z,0).bad)continue
  safe++
  if(visited>=4)continue
  const s=new Flight()
  s.world=s.target=w.i;s.positionAt(x,z);s.onGround=false;s.agl=900;s.alt=h+900
  s.targetSite=s.site=[x+3700,z+246];s.locked=true;s.vel.set(91,3,29)
  s.land();run(s,34)
  assert.ok(s.onGround&&!s.bad&&Math.hypot(s.x-x,s.z-z)<.001)
  assert.ok(s.dst>3700&&s.targetSite[0]===x+3700)
  visited++
 }
 assert.equal(visited,4);assert.equal(wrong,0)
 const tile={w,x:220,z:90,layer:'trees'}
 const a=scatter(tile);scatter({...tile,x:9000});assert.deepEqual(a,scatter(tile))
 console.log(w.name,{samples,safe,wrong,visited})
}
const s=new Flight()
s.alt=s.agl=120000;s.onGround=false
const giant=nearby(s).find(o=>o.w.giant)
assert.ok(giant.w.R/giant.range<.00002)
s.alt=s.agl=3460
const position=v(124,177,215),ray=v(.2,-1,-.4).normalize()
aim(s,{position,getWorldDirection:()=>ray})
assert.ok(siteVector(s,s.targetSite,surface(s.w,...s.targetSite)).sub(position).angleTo(ray)<.001)
for(const w of giants){
 s.world=w.parent;s.locked=true;s.target=w.i;s.targetSite=[0,0];s.beginJump();run(s,12)
 const r={KeyR:true}
 run(s,17,r);assert.equal(s.world,w.i)
 assert.ok(Math.abs(s.alt/w.R-1.38)<.00001)
 run(s,1);run(s,21,r);assert.ok(s.alt>=.085*w.R)
 assert.ok(!s.onGround&&s.world===w.i)
 const plane=v(-.31,.4,.87).normalize()
 s.frame.setFromUnitVectors(v(0,1,0),plane.clone().cross(v(1,0,0)).normalize().addScaledVector(plane,.0001).normalize())
 s.alt=s.agl=.7*w.R
 const limit=giantSpeed(s,plane.negate().applyQuaternion(s.frame.clone().invert()))
 assert.ok(limit<3000)
 console.log(w.name,'ring braking',limit)
}
