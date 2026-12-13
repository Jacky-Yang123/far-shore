import * as T from 'three'
// Four independent light-space depth views share one sampler. Only the
// structures in the service bay can cast a shadow within this short range.
export function apronShadows(renderer,scene,u,depth){
 const side=1024,atlas=new T.WebGLRenderTarget(2*side,2*side,{
   depthTexture:new T.DepthTexture(2*side,2*side,T.UnsignedIntType),
   minFilter:T.NearestFilter,magFilter:T.NearestFilter
 })
 atlas.depthTexture.minFilter=atlas.depthTexture.magFilter=T.NearestFilter
 atlas.scissorTest=true;u.bayMap.value=atlas.depthTexture
 const cam=new T.PerspectiveCamera(85,1,6,188);cam.layers.set(3)
 const dir=new T.Vector3()
 let key='',slots=[]
 return (lamps)=>{
  if(!slots.length){
   slots=lamps.filter(o=>o.userData.apron)
   // Reserve the first four light slots so interior fittings cannot starve the bay.
   lamps.sort((a,b)=>Number(!!b.userData.apron)-Number(!!a.userData.apron))
   slots.forEach((o,i)=>o.userData.slot=i)
   scene.userData.exterior?.traverse(o=>{if(o.isMesh&&o.castShadow)o.layers.enable(3)})
   scene.userData.platform?.traverse(o=>{if(o.isMesh&&o.castShadow)o.layers.enable(3)})
  }
  const off=u.zOffset.value
  u.bayActive.value=0
  if(u.biome.value!==0||!scene.userData.platform?.visible||Math.abs(off.y)>230||Math.hypot(off.x,off.z)>430||slots.length!==4){key='';return}
  u.bayActive.value=1
  const pose=scene.userData.shadowPose||''
  if(pose&&key===pose)return
  key=pose
  scene.overrideMaterial=depth
  for(const [i,o] of slots.entries()){
   o.getWorldPosition(cam.position)
   o.target.getWorldPosition(dir);cam.lookAt(dir);cam.updateMatrixWorld(true)
   u.bayVP.value[i].multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   atlas.viewport.set((i%2)*side,(i>>1)*side,side,side)
   atlas.scissor.copy(atlas.viewport)
   renderer.setRenderTarget(atlas)
   renderer.render(scene,cam)
  }
  scene.overrideMaterial=null
 }
}
