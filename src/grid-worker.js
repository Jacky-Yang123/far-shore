import {flightGrid} from './flight-grid.js'
self.onmessage=({data})=>{
 const g=flightGrid(data)
 self.postMessage(g,[g.xyz.buffer,g.colors.buffer,g.uv.buffer,g.normal.buffer])
}
