import * as T from 'three'
import {sz,flightGrid} from './flight-grid.js'
import {ease} from './math.js'
import {finish} from './surfaces.js'
export function stream(parent,tile,blend){
 const faces=[]
 for(let i=0;i<sz;i++)for(let j=0;j<sz;j++){
  const q=i*(sz+1)+j
  faces.push(q,q+sz+1,q+1,q+1,q+sz+1,q+sz+2)
 }
 const index=new T.Uint16BufferAttribute(faces,1)
 const layers=[0,1].map(()=>{
  const mat=finish(0xffffff,.025,.88,tile,'TERRAIN')
  mat.vertexColors=true
  mat.uniforms.coastLOD={value:new T.Vector2(0,1)}
  mat.uniforms.streamFade={value:new T.Vector2(1,0)}
  const geo=new T.BufferGeometry();geo.setIndex(index)
  const obj=new T.Mesh(geo,mat);parent.add(obj)
  obj.visible=obj.frustumCulled=false;obj.layers.enable(2)
  obj.renderOrder=-4
  return obj
 })
 let worker,loading=false,queue,current=0,start=-Infinity,url
 const report=parent.userData.stream={changes:0,world:-1}
 function stop(){worker?.terminate();worker=null;loading=false;if(url)URL.revokeObjectURL(url)}
 try{
  url=URL.createObjectURL(new Blob([__GRID_WORKER__],{type:'text/javascript'}))
  worker=new Worker(url)
  worker.onmessage=e=>{loading=false;queue=e.data;if(url){URL.revokeObjectURL(url);url=null}}
  worker.onerror=stop
 }catch{stop()}
 function install(obj,g){
  for(const [name,arr] of [['position',g.xyz],['normal',g.normal],['color',g.colors],['uv',g.uv]]){
   let attr=obj.geometry.attributes[name]
   if(attr){attr.array=arr;attr.needsUpdate=true}
   else obj.geometry.setAttribute(name,new T.BufferAttribute(arr,name==='uv'?2:3))
  }
  obj.userData={world:g.world,X:g.X,Z:g.Z,high:g.high}
  report.changes++;report.world=g.world
 }
 return (s,X,Z,step,high)=>{
  const w=s.w,now=performance.now()
  const gap=a=>Math.max(Math.abs(a.X-X),Math.abs(a.Z-Z))
  const faded=w.air>.07?ease(4500,23800,high):ease(14500,84000,high)
  const needed=faded<1&&(blend.x<1||high>380||s.horiz>6||Math.hypot(X,Z)>260)
  let last=layers[current].userData
  let valid=last.world===w.i&&gap(last)<Math.max(2700,step*95)
  if(queue&&(!valid||now-start>280)){
   if(queue.world===w.i&&gap(queue)<Math.max(2400,step*90)){
    current=1-current;install(layers[current],queue);last=layers[current].userData
    start=valid?now:-Infinity;valid=true
   }
   queue=null
  }
  if(needed&&!loading&&!queue&&(!valid||gap(last)>step*7||Math.abs(last.high-high)>Math.max(40,high*.185))){
   const msg={w,X,Z,step,high,big:new T.Color(w.base).toArray(),small:new T.Color(w.rock).toArray()}
   if(worker){loading=true;worker.postMessage(msg)}else queue=flightGrid(msg)
  }
  const progress=ease(0,280,now-start)
  report.progress=progress;report.coverage=1-faded
  for(const [i,o] of layers.entries()){
   const prev=i!==current,info=o.userData
   o.visible=valid&&faded<1&&blend.x<1&&(!prev||progress<1)&&info.world===w.i
   if(!o.visible)continue
   o.position.set(info.X-s.x,-s.alt,info.Z-s.z)
   const m=o.material
   m.uniforms.coastLOD.value.x=blend.x
   m.uniforms.streamFade.value.set(progress,+prev)
   m.roughness=[1,10,11].includes(w.i)?.39:.88
   m.transparent=faded>0;m.opacity=1-faded
  }
  return 1-faded
 }
}
