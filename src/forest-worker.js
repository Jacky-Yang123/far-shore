import {scatter} from './growth.js'
self.onmessage=({data})=>{
 const batch=scatter(data)
 self.postMessage(batch,batch.plants.map(a=>a.buffer))
}
