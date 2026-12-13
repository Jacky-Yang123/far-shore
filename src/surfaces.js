import {apronShadows} from './floods.js'
import bayShader from './bay.glsl'
import * as T from 'three'
import cabin from '../lighting/cabin.bin'
import hull from '../lighting/ship.bin'
import cladding from '../materials/hull.webp'
import service from '../materials/works.webp'
import ice from '../materials/frost.webp'
import grating from '../materials/deck.webp'
import fragment from './brdf.glsl'
import vertex from './mesh.glsl'
import {materialArrays} from './layers.js'
import panels from '../materials/pressure.webp'
import blackTile from '../materials/ablative.webp'
import rack from '../materials/avionics.webp'
import paintSkin from '../materials/lacquer.webp'
import thermalShield from '../materials/blanket.webp'
import nomex from '../materials/suit.webp'
import iceRaft from '../materials/iceRaft.webp'
import basaltland from '../materials/basaltland.webp'
import erosion from '../materials/erosion.webp'
import cloudfield from '../materials/cloudfield.webp'
import saltmarsh from '../materials/saltmarsh.webp'
import shuttle from '../materials/shuttle.webp'
import kiln from '../materials/kiln.webp'
import gantry from '../materials/gantry.webp'
import serac from '../materials/glacier.webp'
import homeport from '../materials/homeport.webp'
import locker from '../materials/stowage.webp'
import pipeBay from '../materials/truss.webp'
function volume(data,w,h,d){
 if(data.length!==w*h*d*4)throw Error('间接光照缓存损坏，请重新解压游戏')
 const a=new T.Data3DTexture(data,w,h,d)
 a.format=T.RGBAFormat;a.type=T.UnsignedByteType
 a.minFilter=a.magFilter=T.LinearFilter;a.unpackAlignment=1;a.needsUpdate=true
 return a
}
const loader=new T.TextureLoader(),waiting=[]
let loaded=0,total=0
function progress(){
 const el=document.getElementById('loading')
 loaded++
 if(el){el.textContent=loaded===total?'正在准备光照与着色器…':'材质解码　'+loaded+' / '+total;el.style.setProperty('--amount',loaded/total)}
}
const library=materialArrays(progress)
total=library.size
waiting.push(library.ready)
function photo(source){
 total++
 let ok,fail
 waiting.push(new Promise((resolve,reject)=>{ok=resolve;fail=reject}))
 const map=loader.load(source,asset=>{
  progress()
  ok(asset)
 },undefined,()=>fail(new Error('纹理解码失败')))
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}
export const maps={homeport:photo(homeport),iceRaft:photo(iceRaft),basaltland:photo(basaltland),erosion:photo(erosion),cloudfield:photo(cloudfield),saltmarsh:photo(saltmarsh),shuttle:photo(shuttle),kiln:photo(kiln),gantry:photo(gantry),hull:photo(cladding),service:photo(service),ice:photo(ice),deck:photo(grating),panels:photo(panels),blackTile:photo(blackTile),rack:photo(rack),paint:photo(paintSkin),blanket:photo(thermalShield),truss:photo(pipeBay),serac:photo(serac),nomex:photo(nomex),locker:photo(locker)}
export const ready=Promise.all(waiting)
const u=value=>({value})
const list=n=>u(Array.from({length:n},()=>new T.Vector4()))
export const worldLight={
 planetTone:u(new T.Color(0x456c9d)),planetDisk:u(new T.Vector4(0,-1,0,.71)),
 ...library.shared,roomCube:u(null),roomEnv:u(0),roomOrigin:u(new T.Vector3()),roomLow:u(new T.Vector3()),roomHigh:u(new T.Vector3()),
 paintMap:u(maps.paint),
 workDepth:u(null),workVP:u(new T.Matrix4()),workPos:u(new T.Vector3()),workColor:u(new T.Color(0)),
 workIndex:u(-1),
 sunDir:u(new T.Vector3()),solar:u(new T.Color()),hemi:u(new T.Color()),groundBounce:u(new T.Color()),
 mistColor:u(new T.Color()),density:u(0),raininess:u(0),clock:u(0),toShip:u(new T.Matrix3()),
 cabinLight:u(volume(cabin,88,44,356)),hullLight:u(volume(hull,108,50,290)),
 bayMap:u(null),bayActive:u(0),bayVP:u(Array.from({length:4},()=>new T.Matrix4())),
 rangeDepth:u(null),rangeVP:u(new T.Matrix4()),rangeActive:u(0),shadowTex:u(null),lightVP:u(new T.Matrix4()),lightScale:u(1),pointPos:list(16),pointRgb:list(16),spotCone:list(16),
 roomState:u(new T.Vector4(1,1,1,1)),zOffset:u(new T.Vector3()),detailOrigin:u(new T.Vector2()),localOffset:u(new T.Vector2()),biome:u(0),noiseMap:u(null),
 polarMap:u(maps.iceRaft),largeScale:u(maps.erosion),wetland:u(maps.saltmarsh),seracMap:u(maps.serac),iceMap:u(maps.ice),shipLamps:u(0),air:u(0),wet:u(0),gearLights:u(0),turbine:u(0),thermal:u(0),sunHeight:u(.5)
}
export function finish(color,metal,rough,map,style='BASE'){
 const col=new T.Color(color)
 let m=new T.ShaderMaterial({defines:{['FINISH_'+style]:1},uniforms:{
   ...worldLight,albedo:u(col),metal:u(metal),rough:u(rough),baseMap:u(map),alpha:u(1)
 },vertexShader:vertex,fragmentShader:bayShader+fragment})
 m.color=col;m.map=map;m.engineFinish=true;m.style=style
 for(const [name,param] of [['roughness','rough'],['metalness','metal'],['opacity','alpha']]){
  Object.defineProperty(m,name,{configurable:true,get:()=>m.uniforms[param].value,set:a=>m.uniforms[param].value=a})
 }
 return m
}
export function engineLight(scene,key,fill,renderer,eye){
 const mountain=new T.OrthographicCamera(-1400,1400,1400,-1400,2,6800)
 mountain.layers.set(2)
 const rangeMap=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048,T.UnsignedIntType)})
 rangeMap.depthTexture.minFilter=rangeMap.depthTexture.magFilter=T.NearestFilter
 worldLight.rangeDepth.value=rangeMap.depthTexture
 const lamp=new T.PerspectiveCamera(124,1,.14,16)
 const workMap=new T.WebGLRenderTarget(1792,1792,{depthTexture:new T.DepthTexture(1792,1792,T.UnsignedIntType)})
 workMap.depthTexture.minFilter=workMap.depthTexture.magFilter=T.NearestFilter
 worldLight.workDepth.value=workMap.depthTexture
 const localPos=new T.Vector3(),focus=new T.Vector3()
 lamp.layers.set(1)
 const u=worldLight, sunCam=new T.OrthographicCamera(), map=new T.WebGLRenderTarget(2048,2048,{
  minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(2048,2048,T.UnsignedIntType)})
 u.shadowTex.value=map.depthTexture
 const depth=new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,
  vertexShader:`void main(){vec4 P=vec4(position,1.);
   #ifdef USE_INSTANCING
    P=instanceMatrix*P;
   #endif
   gl_Position=projectionMatrix*modelViewMatrix*P;}`,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
 const bay=apronShadows(renderer,scene,u,depth)
 const stamps=new Map(),vp=new T.Matrix4()
 // Reuse a depth map only together with the projection that produced it.
 function drawDepth(target,camera,matrix,t,ttl){
  const terrain=scene.userData.terrain?.userData
  const pose=scene.userData.restPose
  const key=pose&&[pose,terrain?.survey?.changes,terrain?.stream?.changes,terrain?.survey?.weight].join('/')
  const cached=stamps.get(target)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(key&&cached?.key===key&&t>=cached.time&&t-cached.time<ttl&&
     vp.elements.every((n,i)=>Math.abs(n-matrix.elements[i])<.000025))return
  stamps.set(target,{key,time:t})
  matrix.copy(vp)
  renderer.setRenderTarget(target);renderer.render(scene,camera)
 }
 let initialized=false,emitters=[],p=new T.Vector3(),dir=new T.Vector3()
 sunCam.layers.set(1)
 return function prepare(t){
  if(!initialized){
   scene.traverse(o=>{
    if(o.isMesh&&o.castShadow)o.layers.enable(1)
    if(o.isPointLight||o.isSpotLight)emitters.push(o)
   })
   initialized=true
  }
  scene.updateMatrixWorld(true)
  u.clock.value=t
  if(scene.userData.vessel)u.toShip.value.setFromMatrix4(scene.userData.vessel.matrixWorld).transpose()
  u.sunDir.value.copy(key.position).sub(key.target.position).normalize()
  u.solar.value.copy(key.color).multiplyScalar(key.intensity)
  u.hemi.value.copy(fill.color).multiplyScalar(fill.intensity)
  u.groundBounce.value.copy(fill.groundColor).multiplyScalar(fill.intensity)
  u.mistColor.value.copy(scene.fog?.color??fill.color)
  u.density.value=scene.fog?.density||0
  let j=0
  bay(emitters)
  u.workIndex.value=-1
  for(let a of emitters){
   if(j>=16)break
   let q=a;while(q&&q.visible)q=q.parent
   if(q||a.intensity<=0)continue
   a.getWorldPosition(p)
   if(a.userData.cabinKey)u.workIndex.value=j
   u.pointPos.value[j].set(p.x,p.y,p.z,a.distance||1000)
   u.pointRgb.value[j].set(a.color.r*a.intensity,a.color.g*a.intensity,a.color.b*a.intensity,a.decay)
   if(a.isSpotLight){a.target.getWorldPosition(dir).sub(p).normalize();u.spotCone.value[j].set(dir.x,dir.y,dir.z,Math.cos(a.angle))}
   else u.spotCone.value[j].set(0,0,0,-2)
   if(a.userData.apron)u.pointRgb.value[j].w=-2-a.userData.slot
   ++j
  }
  for(;j<16;j++)u.pointPos.value[j].w=0
  sunCam.copy(key.shadow.camera,false);sunCam.layers.set(1)
  sunCam.position.copy(key.position);sunCam.lookAt(key.target.position)
  sunCam.updateProjectionMatrix();sunCam.updateMatrixWorld(true)
  u.lightScale.value=sunCam.right
  scene.overrideMaterial=depth
  drawDepth(map,sunCam,u.lightVP.value,t,.16)
  u.rangeActive.value=0
  if(scene.userData.terrain?.visible&&u.zOffset.value.y<2200&&u.sunDir.value.y>.012){
   let center=focus.set(eye.position.x,-u.zOffset.value.y,eye.position.z)
   mountain.position.copy(center).addScaledVector(u.sunDir.value,3300)
   mountain.lookAt(center);mountain.updateMatrixWorld(true)
   drawDepth(rangeMap,mountain,u.rangeVP.value,t,.38)
   u.rangeActive.value=Math.min(1,(2200-u.zOffset.value.y)/750,Math.max(0,(u.sunDir.value.y-.012)*32))
  }
  // The active pool of light casts its own filtered shadows, including glove and instrument shadows.
  localPos.copy(eye.position).applyMatrix3(u.toShip.value)
  const {x,y,z}=localPos
  const vessel=scene.userData.vessel
  const inBay=Math.abs(x)<12&&y>11&&y<19.5&&z>=-60&&z<28
  const inside=vessel&&(inBay||x>-16.7&&x<16.2&&z<-59.11&&z>-110.43&&y>5.4&&y<20.35)
  if(inside&&u.workIndex.value>=0){
   const k=u.workIndex.value,v=u.pointPos.value[k]
   lamp.position.set(v.x,v.y,v.z)
   const deck=Math.round((y-7.5)/5)*5+6
   focus.copy(lamp.position).applyMatrix3(u.toShip.value)
   if(deck===16&&z< -102.5&&Math.abs(x)<2.5){
    lamp.position.set(-1.16,18.95,-107.14).applyQuaternion(vessel.quaternion)
    focus.set(-.11,16.76,-106.8)
   }else{
    focus.y=deck+.82;focus.x=focus.x*.65+x*.35;focus.z=focus.z*.65+z*.35
   }
   lamp.up.set(0,0,-1).applyQuaternion(vessel.quaternion)
   lamp.lookAt(focus.applyQuaternion(vessel.quaternion))
   lamp.updateMatrixWorld(true)
   u.workPos.value.copy(lamp.position)
   v.set(lamp.position.x,lamp.position.y,lamp.position.z,8)
   drawDepth(workMap,lamp,u.workVP.value,t,.25)
  }else u.workIndex.value=-1
  scene.overrideMaterial=null
 }
}
