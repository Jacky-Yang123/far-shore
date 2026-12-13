import {surveyor} from './relief.js'
const survey=surveyor()
self.onmessage=({data:d})=>{
 const t=performance.now()
 const patch=survey(d.w,d.cx,d.cz,d.rock,d.soil)
 patch.ms=Math.round(performance.now()-t)
 self.postMessage(patch,[patch.pos.buffer,patch.norm.buffer,patch.rgb.buffer,patch.index.buffer])
}
