import * as T from 'three'
// Interior probes are captured from the actual rooms. Project each ray against
// the compartment bounds before filtering to keep the reflection attached to the walls.
export function probes(scene,renderer,cam,u){
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const node=new T.Group()
 const probe=new T.CubeCamera(.075,2e6,null)
 const point=new T.Vector3()
 const captures=new Map()
 const blocked=new T.Color(0x263439)
 node.add(probe)
 function record(name,center,lo,hi){
   let data=captures.get(name)
   if(!data){
    const rt=new T.WebGLCubeRenderTarget(name==='bridge'?384:192,
       {type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
    data={rt,center:new T.Vector3(...center),lo:new T.Vector3(...lo),hi:new T.Vector3(...hi)}
    captures.set(name,data)
    const ship=scene.userData.vessel
    probe.renderTarget=rt
    probe.position.copy(data.center)
    node.quaternion.copy(ship.quaternion)
    node.updateMatrixWorld(true)
    const save=scene.background
    const hidden=[]
    for(const obj of scene.children){
     if(obj!==ship&&obj.visible){hidden.push(obj);obj.visible=false}
    }
    const hull=ship.children[0],was=hull.visible
    hull.visible=false
    scene.background=blocked
    u.roomCube.value=null;u.roomEnv.value=0
    probe.update(renderer,scene)
    scene.background=save
    hull.visible=was
    for(let obj of hidden)obj.visible=true
   }
   u.roomCube.value=data.rt.texture
   u.roomOrigin.value.copy(data.center);u.roomLow.value.copy(data.lo);u.roomHigh.value.copy(data.hi)
   u.roomEnv.value=1
 }
 return ()=>{
  const vessel=scene.userData.vessel
  if(!vessel||!vessel.children[1]?.visible){u.roomEnv.value=0;return}
  point.copy(cam.position).applyMatrix3(u.toShip.value)
  const {x,y,z}=point
  if(y>11&&y<15&&z>-60.2&&z<28&&Math.abs(x)<12){
   if(z< -48)record('tunnel',[-9,12.71,-54],[-11,11,-60],[-7,14.54,-48])
   else record('bay',[0,13.1,-12],[-11.8,11,-48],[11.8,19.3,27.8])
   return
  }
  if(y<5.6||y>20.2||Math.abs(x)>16.5||z>-59||z< -110.4){u.roomEnv.value=0;return}
  const k=Math.round((y-7.55)/5),base=6+5*k
  if(k===2&&z< -92&&Math.abs(x)<8)record('bridge',[.11,17.81,-106.9],[-5.5,16,-109.7],[5.5,19.2,-92.3])
  else if(k===0&&x< -10&&z< -65&&z> -74)record('lock',[-13.4,7.75,-69],[-16.1,6,-71],[-10.8,9.3,-67])
  else if(k===1&&z<-79){
   const n=x< -5.8?-1:x>5.8?1:0
   record('quarters'+n,[n===0?-.97:n*10.2,12.75,-87],[n===0?-5.8:n*10.6-4.8,11,-109],[n===0?5.8:n*10.6+4.8,14.7,-79])
  }else if(k===0&&z< -78)record('hold',[0,8,-90],[-15.6,6,-109],[15.6,10.8,-78])
  else record('deck'+k,[0,base+1.68,-70.2],[-15.6,base,-92],[15.6,base+3.8,-60.5])
 }
}
