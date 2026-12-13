import * as T from 'three'
import {v,rng,clamp,sin,cos,PI,tau,group,paint,M,flat,canvas} from './art.js'
import {finish} from './surfaces.js'
import {height,noise,waterLevel} from './geology.js'
// Irregular split columns, uplifted ice slabs, talus fans and fumeroles.
// A grid of seeded patches around the explorer keeps local geology stable on revisits.
function shard(n,f,skew){
 let verts=[],tex=[],r=rng(198+n),rings=[]
 let angles=Array.from({length:n},(_,i)=>tau*(i+.28*r())/n)
 let rr=angles.map(()=>.8+.29*r()),top=angles.map(a=>.11*r()+Math.sin(a)*.085)
 for(let k=0;k<5;k++){
  let row=[],h=[-.4,.11,.76,.92,1][k]
  for(let i=0;i<n;i++){
   let rad=rr[i]*[.85,1,.94,.89,f][k]
   row.push([rad*Math.cos(angles[i])+h*skew,h+(k>1?top[i]:0),rad*Math.sin(angles[i])])
  }
  rings.push(row)
 }
 function tri(a,b,c){verts.push(...a,...b,...c);tex.push(a[0],a[1],b[0],b[1],c[0],c[1])}
 for(let k=1;k<5;k++)for(let i=0;i<n;i++){
  let j=(i+1)%n,a=rings[k-1],b=rings[k]
  tri(a[i],b[i],a[j]);tri(b[i],b[j],a[j])
 }
 for(let i=0;i<n;i++)tri([skew,1.07,0],rings[4][(i+1)%n],rings[4][i])
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.computeVertexNormals();return g
}
export function outcrops(base){
 let groups=[shard(7,.53,.22),shard(5,.19,.36),shard(6,.84,.061),shard(9,.28,-.06)]
 const mat=finish(0xffffff,.026,.74,null,'STONE')
 mat.uniforms.rockRange={value:new T.Vector2(497,3700)}
 const inst=new T.InstancedMesh(groups[0],mat,2360)
 inst.castShadow=inst.receiveShadow=true;inst.layers.enable(1);inst.layers.enable(2)
 inst.frustumCulled=false;base.add(inst)
 let temp=new T.Object3D(),c=new T.Color(),c2=new T.Color(),c3=new T.Color()
 let old=-1,lx=0,lz=0,plumes=group(base)
 let scroll=canvas(128,128,ctx=>{
  let g=ctx.createRadialGradient(64,64,2,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.42,'#ffffff69');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 let steam=new T.SpriteMaterial({map:scroll,color:0xaccce2,transparent:true,depthWrite:false,opacity:.113,blending:T.AdditiveBlending})
 let wisps=Array.from({length:144},()=>{let q=new T.Sprite(steam);plumes.add(q);return q})
 let style= [0,1,3,2,0,2,2,1,0,3,1,2,1,3,2,2,3,0,2,3]
 return function(s,x,z,time){
  let w=s.w,i=w.i
  inst.visible=s.agl<3900
  plumes.visible=[6,12,17].includes(i)&&s.agl<3500&&Math.hypot(x,z)<3900
  if(!inst.visible)return
  if(plumes.visible){
   for(let j=0;j<wisps.length;j++){
    let q=wisps[j],k=(j%24/24+time*.13)%1
    let X=375*Math.cos(Math.floor(j/24)*1.04),Z=385*Math.sin(Math.floor(j/24)*1.04)
    q.position.set(X+k*22*sin(j*33+time*.12)-s.x,height(w,X,Z)+k*rise(i)-s.alt,Z+14*k*cos(j*32+time*.38)-s.z)
    q.scale.setScalar(8+37*k)
   }
   steam.opacity=.113*clamp((3500-s.agl)/1000)*clamp((3900-Math.hypot(x,z))/730)
   steam.color.set(i===6?0xb96b49:0xa4c5db)
  }
  if(old!==i||Math.hypot(x-lx,z-lz)>113){
   old=i;lx=x;lz=z
   const type=style[i];inst.geometry=groups[type]
   let k=0
   c.set(w.rock);c2.set(w.base)
   for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
    let tx=Math.floor(x/104)+a,tz=Math.floor(z/104)+b
    const r=rng((Math.imul(tx,293477)+Math.imul(tz,92821)+w.seed)|0)
    let X=(tx+.1+r()*.8)*104,Z=(tz+.14+r()*.71)*104,dist=Math.hypot(X,Z)
    if((!i&&dist<411)||r()<.32)continue
    let scale=.4+Math.pow(r(),2.4)*7.4,lean=r()*3.14
    for(let l=0;l<17&&k<2360;l++){
     let len= r()**1.4*43,theta=r()*tau,dx=X+len*cos(theta),dz=Z+len*sin(theta)
     let size=(.081+.95*r())*scale*(1-len/48)
     let y=height(w,dx,dz),d=Math.hypot(dx,dz)
     if(w.wet&&y<waterLevel(w)||d<153||Math.hypot(dx-lx,dz-lz)>861)continue
     if(Math.abs(height(w,dx+1,dz)-y)>1.18)continue
     let h=size*(type===1?3.16:type===2?2.02:type===3?.69:.51)
     temp.scale.set(size,h,.29*size+size*.61*r())
     temp.rotation.set((r()-.5)*.36,lean+r()*.51,-.32+r()*.41)
     temp.position.set(dx-lx,y-.12*h-.3,dz-lz);temp.updateMatrix()
     c3.copy(c).lerp(c2,type===1?.46+.5*r():.34*r()).multiplyScalar(.46+.82*r())
     inst.setMatrixAt(k,temp.matrix);inst.setColorAt(k++,c3)
    }
   }
   inst.count=k;inst.instanceMatrix.needsUpdate=true
   if(inst.instanceColor)inst.instanceColor.needsUpdate=true
  }
  inst.position.set(lx-s.x,-s.alt,lz-s.z)
 }
}
function rise(i){return i===12?198:i===6?78:118}
