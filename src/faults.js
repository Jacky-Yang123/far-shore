import * as T from 'three'
import {height,noise,waterLevel} from './geology.js'
import {rng,cos,sin,tau,v} from './art.js'
import {finish} from './surfaces.js'

// A bed of bedrock can fracture into narrow buttresses. The upper surface is
// tapered independently from the base, not a uniform extrusion of a height map.
function faultMesh(k){
 const g=new T.IcosahedronGeometry(1,5),p=g.attributes.position
 const rc=k%2?.37:.416
 for(let j=0;j<p.count;j++){
  let a=p.getX(j),b=p.getY(j),c=p.getZ(j)
  let n=noise(4*a+1.1*b,k*8+5*c),f=noise(8*c,b*7+a*11+k)
  const Y=Math.min(.78+.21*a-.15*c,b*(1+.11*n+.087*f))
  const r=1+.14*n+.111*f-.22*b
  let x=Math.sign(a)*Math.pow(Math.abs(a),rc)*r,z=Math.sign(c)*Math.pow(Math.abs(c),rc)*r
  let u=Math.floor(Y*5+1.41*x+k*6)
  let ledge=noise(u,11*k+z)*.13
  p.setXYZ(j,x+Y*(.15+k*.048)+ledge,Y+.066*n,z+ledge*.47)
  g.attributes.uv.setXY(j,x,Y+.41)
 }
 g.computeVertexNormals()
 return g
}
export function faults(parent){
 const stone=finish(0xffffff,.07,.78,null,'STONE')
 stone.uniforms.rockRange={value:new T.Vector2(568,3870)}
 stone.defines.BEDROCK=1
 const r=v(),c=new T.Color(),tint=new T.Color(),temp=new T.Object3D()
 const meshes=[0,1,2].map(i=>{
   const s=new T.InstancedMesh(faultMesh(i),stone,470)
   s.frustumCulled=false;s.castShadow=true;s.receiveShadow=true;s.layers.enable(2)
   parent.add(s);return s
 })
 let ox=Infinity,oz=Infinity,bi=-1
 return (s,x,z)=>{
  let w=s.w
  const enabled=s.agl<4100&&w.i>0
  meshes.forEach(m=>m.visible=enabled)
  if(!enabled)return
  if(bi!==w.i||Math.hypot(x-ox,z-oz)>217){
   ox=x;oz=z;bi=w.i
   const ice=[1,10,12,13].includes(bi),rubble=[2,4,6,7,9,14,17,18].includes(bi)
   const counts=[0,0,0]
   for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
    const a=i+Math.floor(x/71),b=j+Math.floor(z/71)
    let rand=rng(Math.imul(a,213839)+Math.imul(b,31393)+w.seed)
    const X=(a+rand())*71,Z=(b+rand())*71
    const h=height(w,X,Z)
    const dx=(height(w,X+11,Z)-h)/11,dz=(height(w,X,Z+11)-h)/11,slope=Math.hypot(dx,dz)
    if(Math.hypot(X,Z)<178||slope<(ice?.47:rubble?.36:.64)||w.wet&&h<waterLevel(w)||rand()>(ice?.55:rubble?.29:.18)||noise(X*.0018+bi,Z*.0032)<-.25)continue
    const base=Math.min(58,13+29*rand()+slope*2.1)
    const yaw=Math.atan2(dx,dz)
    for(let b=0,n=5+Math.floor(rand()*4);b<n;b++){
     let k=Math.floor(rand()*3),m=meshes[k]
     if(counts[k]>=m.instanceMatrix.count)continue
     const width=base*(.28+rand()*.77)
     let shift=(b-n*.5)*base*.54,x1=X+cos(yaw)*shift+width*(rand()-.5),z1=Z-sin(yaw)*shift+width*(rand()-.5),y=height(w,x1,z1)
     if(Math.hypot(x1,z1)<193||y<-1200||w.wet&&y<waterLevel(w))continue
     let H=width*(ice?1.6+rand()*1.43:.53+rand()*.94)
     temp.position.set(x1-ox,y+H*(rand()*.36-.61),z1-oz);temp.rotation.set(rand()*.29-.11,yaw+.58*(rand()-.5),.17*rand()-.09)
     temp.scale.set(width*(ice?.61:1.25),H,width*.81)
     temp.updateMatrix()
     c.set(w.rock).lerp(tint.set(w.base),.48+.43*rand()).multiplyScalar(.78+.36*rand())
     m.setMatrixAt(counts[k],temp.matrix);m.setColorAt(counts[k]++,c)
    }
   }
   meshes.forEach((m,i)=>{m.count=counts[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
  }
  meshes.forEach(m=>m.position.set(ox-s.x,-s.alt,oz-s.z))
 }
}
