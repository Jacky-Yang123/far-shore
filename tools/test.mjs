import {Flight} from '../src/flight.js'
import {worlds} from '../src/worlds.js'
import assert from 'node:assert/strict'
let failed=0
for(let w of worlds){
 let s=new Flight();s.target=w.i;s.insertOrbit()
 s.guideFlight()
 let ticks=0
 while(!s.onGround&&ticks++<300*60){s.update(1/60,{},{});if(process.argv.includes('debug')&&ticks%300===0)console.log(ticks/60,s.x|0,s.z|0,s.alt|0,s.vel.y|0,s.guide,s.bad)}
 const down=ticks/60
 let ok=s.onGround&&s.dst<2
 s.guideFlight();ticks=0
 while(s.guide&&ticks++<450*60)s.update(1/60,{},{});ok&&=s.orbit
 console.log(w.name,ok?'OK':'FAILED','down',Math.floor(down),'up',Math.floor(ticks/60),s.alt|0,s.peri|0)
 if(!ok)failed++
}
assert.equal(failed,0)
