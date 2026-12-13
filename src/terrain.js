import * as T from 'three'
import {forest} from './forest.js'
import {headland} from './headland.js'
import {landscape} from './landscape.js'
import {faults} from './faults.js'
import {outcrops} from './outcrops.js'
import {finish,worldLight} from './surfaces.js'
import {v,abs,cos,sin,PI,tau,max,min,clamp,group,rng,canvas,paint,ease,flat} from './art.js'
import {height,waterLevel,noise,fractal} from './geology.js'
import {stream} from './stream.js'
function groundPattern(){
 let random=rng(3818),w=1024
 let pixels=new Uint8Array(w*w*4)
 const per=(x,y,n)=>{
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  let at=(x,y)=>table[(x%n)+n*(y%n)]
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
 }
 let table=new Float32Array(w*w)
 for(let i=0;i<table.length;i++)table[i]=random()
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  let val=0
  for(let j=0;j<7;j++){let n=8<<j;val+=per(x*n/w,y*n/w,n)*Math.pow(.71,j)}
  let i=(y*w+x)*4
  pixels[i]=clamp((val-1)*.8+random()*.09)*255
  pixels[i+1]=random()*255;pixels[i+2]=per(x/4,y/4,256)*255;pixels[i+3]=255
 }
 let tex=new T.DataTexture(pixels,w,w)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=8;tex.needsUpdate=true
 return tex
}
export function makeTerrain(scene){
 let base=group(scene);scene.userData.terrain=base
 const tile=groundPattern()
 const nearMat=finish(0xffffff,.025,.88,tile,'TERRAIN')
 const blend=new T.Vector2(0,0)
 nearMat.vertexColors=true
 nearMat.uniforms.coastLOD={value:blend}
 nearMat.uniforms.streamFade={value:new T.Vector2(1,0)}
 worldLight.noiseMap.value=tile
 const streamGrid=stream(base,tile,blend)
 let seaMat=finish(0x243c48,.52,.31,tile,'WATER')
 seaMat.bumpMap=tile;seaMat.bumpScale=.3;seaMat.side=T.DoubleSide
 const water=new T.Mesh(new T.PlaneGeometry(2,2,128,128),seaMat);base.add(water)
 water.rotation.x=-PI/2;water.frustumCulled=false
 const seaMesh=water.geometry.attributes.position
 for(let i=0;i<seaMesh.count;i++){
  const x=seaMesh.getX(i),y=seaMesh.getY(i)
  const u=x*(1200+x*x*285000),v=y*(1200+y*y*285000)
  seaMesh.setXYZ(i,u,v,-(u*u+v*v)*.5)
 }
 // Match the local curvature of the terrain instead of a finite flat ocean.
 const origin=worldLight.detailOrigin.value
 const survey=landscape(base,nearMat),plants=forest(base)
 let coast=null
 let pebbles=rocks(base,tile),steps=footprints(base),formations=outcrops(base),shelves=faults(base)
 function update(s,cam,t){
  const w=s.w
  if(Math.hypot(s.x-origin.x,s.z-origin.y)>16384){
   origin.set(Math.round(s.x/8192)*8192,Math.round(s.z/8192)*8192)
  }
  worldLight.localOffset.value.set(s.x-origin.x,s.z-origin.y)
  worldLight.biome.value=w.i;worldLight.zOffset.value.set(s.x,s.alt,s.z)
  base.visible=s.alt<110000
  if(!base.visible)return
  let px=s.x+(s.mode==='walk'?cam.position.x:0),pz=s.z+(s.mode==='walk'?cam.position.z:0)
  let high=max(0,s.agl),step=max(.79,high*.014)
  let X=Math.round(px/step)*step,Z=Math.round(pz/step)*step
  // Complementary pixel coverage avoids a hard LOD switch on lateral departure.
  const harbor=w.i===0?(1-ease(1300,1760,s.alt))*(1-ease(475,920,Math.hypot(px,pz))):0
  const detailed=survey(s,px,pz)
  blend.x=max(harbor,detailed)
  nearMat.roughness=detailed>0&&[1,10,11].includes(w.i)?.39:.88
  if(harbor>0&&!coast){
   coast=new T.Mesh(headland(w),nearMat);base.add(coast)
   coast.frustumCulled=false;coast.layers.enable(2);coast.layers.enable(1)
   coast.receiveShadow=coast.castShadow=true
  }
  if(coast){
   coast.visible=harbor>0
   if(coast.visible)coast.position.set(-s.x,-s.alt,-s.z)
  }
  const visible=streamGrid(s,X,Z,step,high)
  water.visible=w.wet&&visible>0&&high<28000
  seaMat.transparent=visible<1;seaMat.opacity=visible;water.renderOrder=-3
  if(water.visible){
   water.position.set(0,-s.alt+waterLevel(w),0);water.scale.set(1,1,1/w.R);seaMat.color.set(w.sea)
   seaMat.map.offset.set((s.x+t*.2)*.001,(-s.z-t*.16)*.001)
   seaMat.map.repeat.set(171,171)
  }
  pebbles(s,px,pz);plants(s,px,pz)
  steps(s);formations(s,px,pz,t);shelves(s,px,pz)
 }
 return {base,update}
}
function lithic(k,detail){
 const mesh=new T.IcosahedronGeometry(1,detail),p=mesh.attributes.position,uv=mesh.attributes.uv
 const wraps=4+1.6*k
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let a=noise(x*wraps+7*k,z*wraps+y*3+k*45)
  let d=1+noise(x*1.71+y+18*k,z*2.1+k)*.29+.117*a
  let Y=max(-.72,min(.68+.21*x+.061*a,y*d))
  let X=min(x*d+.12*y,.78-.31*z),Z=z*d-.19*x
  p.setXYZ(i,X,Y,Z);uv.setXY(i,X,Y)
 }
 mesh.computeVertexNormals()
 // Partially blend normals along fracture edges, preserving the chipped profile.
 for(let i=0;i<p.count;i++){
  const n=mesh.attributes.normal
  let r=v(n.getX(i),n.getY(i),n.getZ(i)).lerp(v(p.getX(i),p.getY(i),p.getZ(i)).normalize(),.29)
  n.setXYZ(i,r.x,r.y,r.z)
 }
 return mesh
}
function rocks(base,tile){
 // Nested stable grids of breccia, gravel and talus surround the airlock as the player walks.
 const belts=[[4,6,34,.016,.146,0],[14,5,23,.065,.371,1],[51,6,17,.09,1.82,1],[113,5,6,.46,5.2,2]]
 let rings=belts.map(([cell,n,num,lo,hi,detail],k)=>{
  const mat=finish(0xffffff,.055,.8,tile,'STONE')
  mat.uniforms.rockRange={value:new T.Vector2(cell*(n-1.1),cell*20)}
  const cloud=new T.InstancedMesh(lithic(k,detail),mat,(n*2+1)**2*num)
  cloud.receiveShadow=cloud.castShadow=true;cloud.frustumCulled=false;base.add(cloud)
  const temp=new T.Object3D(),tint=new T.Color(),second=new T.Color()
  let lx=Infinity,lz=Infinity,which=-1
  return (s,x,z)=>{
   let w=s.w
   cloud.visible=s.agl<cell*21&&!(w.i===0&&Math.hypot(x,z)+n*cell*1.6<428)
   if(!cloud.visible)return
   if(Math.abs(lx-x)>cell||Math.abs(lz-z)>cell||which!==w.i){
    lx=x;lz=z;which=w.i
    let i=0
    for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
     const u=Math.floor(x/cell)+a,v=Math.floor(z/cell)+b
     let r=rng((Math.imul(u,2215837)+Math.imul(v,473591)+w.seed+k*17657)|0)
     let jmax=3+Math.floor((num-3)*r())
     let local= .7+.44*r()
     for(let j=0;j<jmax;j++){
      let X=(u+r())*cell,Z=(v+r())*cell
      let d=Math.hypot(X,Z),scale=(lo+(hi-lo)*r()**4)*local
      let tilt=r()-.5,yaw=r()*tau,t=r(),skew=r(),color=r(),a=r()
      if(w.i===0&&d<430||d<155&&k===3||k>0&&abs(X+40)<2.9&&abs(Z+69)<3.61)continue
      if(d<155&&k>1)scale*=.34
      let h=height(w,X,Z)
      if(w.wet&&h<waterLevel(w))continue
      if(k>0&&abs(height(w,X+1,Z)-h)>.9)continue
      let H=scale*(.24+.55*t)
      temp.position.set(X-lx,h-.19*H-.009,Z-lz)
      temp.rotation.set(tilt*.83,yaw,skew*.62-.31);temp.scale.set(scale*(.5+a),H,scale);temp.updateMatrix()
      cloud.setMatrixAt(i,temp.matrix)
      tint.set(w.rock).lerp(second.set(w.base),color*(w.i===1?.89:.62)).multiplyScalar(.5+.68*color)
      cloud.setColorAt(i++,tint)
     }
    }
    cloud.count=i;cloud.instanceMatrix.needsUpdate=true
    if(cloud.instanceColor)cloud.instanceColor.needsUpdate=true
   }
   cloud.position.set(lx-s.x,-s.alt,lz-s.z)
  }
 })
 return (s,x,z)=>rings.forEach(r=>r(s,x,z))
}
function footprints(base){
 const tex=canvas(96,192,c=>{
  c.fillStyle='white'
  for(let i=0;i<13;i++){let w=i<3?46+i*9:i>9?60:78;c.fillRect(48-w/2,i*14+6,w,10)}
 })
 let mat=new T.MeshBasicMaterial({map:tex,color:0x16242b,transparent:true,opacity:.47,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const tracks=new T.InstancedMesh(new T.PlaneGeometry(.176,.34),mat,400);tracks.frustumCulled=false;base.add(tracks)
 let o=new T.Object3D()
 return s=>{
  tracks.visible=s.onGround
  if(!tracks.visible)return
  let visible=s.tracks.filter(a=>a.world==null||a.world===s.world)
  tracks.count=visible.length
  for(let [i,a] of visible.entries()){
   o.position.set(a.x+a.dir*.14*cos(a.yaw),a.y+.042,a.z-a.dir*.14*sin(a.yaw))
   o.position.applyQuaternion(s.rotation)
   if(a.tx!=null)o.position.set(a.tx-s.x+a.dir*.14*cos(a.head),a.alt-s.alt+.037,a.tz-s.z-a.dir*.14*sin(a.head))
   o.rotation.set(-PI/2,a.head??s.yaw+a.yaw,0,'YXZ')
   o.updateMatrix();tracks.setMatrixAt(i,o.matrix)
  }
  tracks.instanceMatrix.needsUpdate=true
 }
}
