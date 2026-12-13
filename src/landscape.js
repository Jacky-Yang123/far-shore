import * as T from 'three'
import {ease} from './math.js'

// Keep the flight surface available while a new local map is prepared.
// The worker source lives in the game bundle so the file:// build stays offline.
export function landscape(parent,material){
 let worker,patch,previous,queue,loading=false,unavailable=false,since=0,ticket
 let switched=-Infinity
 const ghost=new T.ShaderMaterial({defines:material.defines,vertexColors:true,uniforms:{...material.uniforms,streamFade:{value:new T.Vector2(1,1)}},vertexShader:material.vertexShader,fragmentShader:material.fragmentShader})
 const info=parent.userData.survey={world:-1,weight:0,changes:0}
 function shutdown(){
  if(ticket)URL.revokeObjectURL(ticket)
  worker?.terminate();unavailable=true;loading=false
 }
 function request(w,x,z){
  try{
   if(!worker){
    ticket=URL.createObjectURL(new Blob([__SURVEY_WORKER__],{type:'text/javascript'}))
    worker=new Worker(ticket)
    worker.onmessage=e=>{
     loading=false;queue=e.data
     if(ticket){URL.revokeObjectURL(ticket);ticket=null}
    }
    worker.onerror=shutdown
   }
   worker.postMessage({w,cx:64*Math.round(x/64),cz:64*Math.round(z/64),
    rock:new T.Color(w.rock).toArray(),soil:new T.Color(w.base).toArray()})
   loading=true
  }catch{shutdown()}
 }
 function install(p){
  const g=new T.BufferGeometry()
  for(const [n,arr] of [['position',p.pos],['normal',p.norm],['color',p.rgb]])g.setAttribute(n,new T.BufferAttribute(arr,3))
  g.setIndex(new T.BufferAttribute(p.index,1))
  if(patch){
   if(patch.world!==p.planet){since=performance.now();patch.geometry.dispose()}
   else{
    previous=new T.Mesh(patch.geometry,ghost)
    previous.x=patch.x;previous.z=patch.z
    previous.frustumCulled=false;parent.add(previous)
    switched=performance.now()
   }
   patch.geometry=g
  }else{
   patch=new T.Mesh(g,material);parent.add(patch)
   patch.frustumCulled=false;patch.castShadow=patch.receiveShadow=true;patch.layers.enable(2)
   since=performance.now()
  }
  patch.world=p.planet;patch.x=p.cx;patch.z=p.cz
  Object.assign(info,{world:p.planet,x:p.cx,z:p.cz,ms:p.ms,levels:p.levels,vertices:p.pos.length/3,triangles:p.index.length/3,samples:p.samples})
  info.changes++
 }
 return (s,x,z)=>{
  const w=s.w,approach=s.guide==='land'&&s.dst<7500
  const tx=approach?s.site[0]:x,tz=approach?s.site[1]:z
  const d=(a,b)=>Math.max(Math.abs(tx-a),Math.abs(tz-b))
  if(previous){
   const progress=ease(0,270,performance.now()-switched)
   if(progress>=1||patch.world!==w.i){
    parent.remove(previous);previous.geometry.dispose();previous=null
    material.uniforms.streamFade.value.x=1
   }else{
    material.uniforms.streamFade.value.x=ghost.uniforms.streamFade.value.x=progress
    previous.position.set(previous.x-s.x,-s.alt,previous.z-s.z)
   }
  }
  if(queue&&!previous){
   if(queue.planet===w.i&&d(queue.cx,queue.cz)<330)install(queue)
   queue=null
  }
  const inland=w.i!==0||Math.hypot(tx,tz)>920
  if(!unavailable&&inland&&!loading&&s.agl<(approach||s.guide==='vertical'?6800:2500)&&
   (approach||s.onGround||s.horiz<145)&&
   (!patch||patch.world!==w.i||d(patch.x,patch.z)>74))request(w,tx,tz)
  info.weight=0
  if(!patch)return 0
  if(patch.world===w.i&&inland){
   const dist=Math.max(Math.abs(x-patch.x),Math.abs(z-patch.z))
   const factor=w.i===0?ease(920,1280,Math.hypot(x,z)):1
   info.weight=factor*ease(0,320,performance.now()-since)*(1-ease(108,530,dist))*(1-ease(680,1650,s.agl))
   patch.position.set(patch.x-s.x,-s.alt,patch.z-s.z)
  }
  patch.visible=info.weight>0
  if(previous)previous.visible=patch.visible
  return info.weight
 }
}
