import * as T from 'three'
import {v,PI,clamp,sin,cos,hypot,min,max} from './math.js'
import {surface} from './geology.js'
import {worlds,giants,destinations,sunlight} from './worlds.js'
// The four systems are kept in independent Cartesian frames. Distances in metres.
// Fixed ephemeris over a short survey mission. World rotations are applied to lighting.
const centres=worlds.map((w,i)=>{
 const k=i%5,scale=1+.3*w.system
 const positions=[[0,0,0],[15100,11000,-79000],[-421,-80,-860],[173000,17000,48000],[-240000,39000,87000]]
 return v(...positions[k]).multiplyScalar(1e6*scale)
})
for(const w of giants){
 const moon=worlds[w.parent]
 // Place both bodies in the outer system, retaining the view from the moon.
 const primary=v(.27,.11,-.96).normalize().multiplyScalar(w.i===20?1.24e12:1.63e12)
 centres.push(primary)
 centres[w.parent]=primary.clone().addScaledVector(v(.22,.32,-.94).normalize(),-w.R*11.8).sub(v(0,moon.R,0))
}
const up=v(0,1,0),inv=new T.Quaternion()
export function nearby(s){
 let home=centres[s.world],p=up.clone().applyQuaternion(s.frame).multiplyScalar(s.w.R+s.alt).add(home)
 let list=[]
 inv.copy(s.frame).invert()
 for(const body of destinations){
  if(body.system!==s.w.system)continue
  const i=body.i
  if(i===s.world)continue
  let w=body,delta=centres[i].clone().sub(p).applyQuaternion(inv),range=delta.length()
  list.push({w,delta,range,dir:delta.clone().normalize()})
 }
 return list
}
// Endpoint relative to the vessel, expressed in its transported tangent frame.
export function siteVector(s,site,altitude=0){
 const d=hypot(...site)
 const n=up.clone().applyAxisAngle(v(site[1],0,-site[0]).normalize(),d/s.w.R)
 return n.applyQuaternion(s.frame.clone().invert()).multiplyScalar(s.w.R+altitude).addScaledVector(up,-s.w.R-s.alt)
}
// Limit powered approaches to the cloud tops and optically dense bands.
export function giantSpeed(s,dir){
 const R=s.w.R,r=R+s.alt,axis=v(-.31,.4,.87).normalize().applyQuaternion(s.frame.clone().invert())
 const y=r*axis.y,dy=dir.dot(axis),t=-y/dy
 let gap=dir.y<0?Math.max(0,s.alt-.085*R)/-dir.y:Infinity
 if(t>0&&Number.isFinite(t)){
  const ring=Math.hypot(dir.x*t,r+dir.y*t,dir.z*t)/R
  if(ring>1.23&&ring<2.25&&Math.abs(ring-1.87)>.018)gap=Math.min(gap,t)
 }
 return 320+gap*.57
}
export function departure(w){
 const heading=.97+w.system*1.53
 return v(-sin(heading)*cos(.48),sin(.48),-cos(heading)*cos(.48))
}
// Resolve the sight line from the actual eye, including the third-person boom.
function aimSurface(s,eye,dir){
 const R=s.w.R,origin=eye.clone().addScaledVector(up,R+s.alt)
 const b=-origin.dot(dir),d=b*b-origin.lengthSq()+R*R
 if(b<=0||d<0)return
 let t=Math.max(0,b-Math.sqrt(d)),site
 for(let j=0;j<9;j++){
  const p=origin.clone().addScaledVector(dir,t)
  const k=p.length(),slope=p.dot(dir)/k
  p.applyQuaternion(s.frame)
  const a=hypot(p.x,p.z),scale=R*Math.atan2(a,p.y)/(a||1)
  site=[p.x*scale,p.z*scale]
  const err=k-R-surface(s.w,...site)
  if(Math.abs(err)<.04||slope>-.009)break
  t=max(0,t-err/slope)
 }
 return site
}
export function aim(s,cam){
 let dir=cam.getWorldDirection(v())
 let options=nearby(s).map(o=>({...o,angle:Math.acos(clamp(dir.dot(o.dir),-1,1))}))
 const ring=options.find(o=>{
  if(!o.w.giant||o.angle>1.56)return false
  const radius=o.w.R/o.range
  if(radius<.00003)return false
  if(Math.sin(o.angle)<=radius)return true
  // Intersect the visible annulus with the same axis as the fragment shader.
  const N=v(-.31,.4,.87).normalize().applyQuaternion(s.frame.clone().invert())
  const t=o.dir.dot(N)/dir.dot(N),r=dir.clone().multiplyScalar(t).distanceTo(o.dir)/radius
  return t>0&&r>=1.22&&r<=2.26
 })
 const foreground=ring&&options.find(o=>o.range<ring.range&&o.angle<Math.asin(min(1,o.w.R/o.range)))
 let item=foreground||ring||options.sort((a,b)=>a.angle-b.angle)[0]
 if((ring||item.w.R/item.range>=.00003&&item.angle<max(item.w.giant?.019:.069,item.w.R/item.range+.014))&&dir.y>-Math.sqrt(1-(s.w.R/(s.w.R+max(0,s.alt)))**2)){
  s.target=item.w.i;s.targetSite=[0,0];s.locked=true;s.approach='推荐航道'
  s.tell('目视锁定　'+item.w.name+'　·　C 巡航或长按 J 跃迁')
 }else if(dir.y<-.09){
  if(s.w.giant)return s.tell('气态巨星没有坚实地表　·　按 M 选择卫星')
  const site=aimSurface(s,cam.position||v(),dir)
  if(!site)return s.tell('请对准行星圆面或航标')
  s.target=s.world;s.targetSite=s.site=site;s.locked=true
  s.tell('目视着陆点已标记　·　Z 飞往标记点')
 }else s.tell('请将航标或地表置于视野中央')
}
export function switchFrame(s){
 if(s.alt<12000000||s.panorama||s.guide||s.warpTime)return
 let p=up.clone().applyQuaternion(s.frame).multiplyScalar(s.w.R+s.alt).add(centres[s.world])
 let next=s.world,range=s.alt+s.w.R
 for(const w of destinations){
  if(w.system!==s.w.system)continue
  const j=w.i
  if(s.world===j)continue
  let d=centres[j].distanceTo(p)
  if(d<range*.98&&(!s.w.giant||d<18e6||range>s.w.R*13)){next=j;range=d}
 }
 if(next===s.world)return
 let old=s.frame.clone()
 s.frame.setFromUnitVectors(up,p.sub(centres[next]).normalize())
 const q=s.frame.clone().invert().multiply(old)
 let angles=new T.Euler().setFromQuaternion(s.rotation.premultiply(q),'YXZ')
 s.pitch=angles.x;s.yaw=angles.y;s.roll=angles.z
 s.vel.applyQuaternion(q)
 s.world=next;s.site=next===s.target?[...s.targetSite]:[0,0]
 s.alt=range-s.w.R;s.coordinates();s.agl=s.alt
 s.tell('当前引力参考系　·　'+s.w.name)
}
export function approachOrbit(s){
 let n=sunlight(s.w,s.time)
 if(s.approach==='夜侧')n.negate()
 else if(s.approach==='晨昏线')n=new T.Vector3(-n.z,0,n.x).normalize()
 s.frame.setFromUnitVectors(up,n)
 s.coordinates()
}
