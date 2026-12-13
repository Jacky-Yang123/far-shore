import {height,treeAt,treeSpacing,noise,fractal} from './geology.js'
import {habitat} from './biomes.js'
import {rng,tau,ease} from './math.js'
export const capacities=[800,800,3600,3600,8100,8100,2300,5200]
const cache=new Map()
let planet=-1
function tree(w,x,z){
 const key=x*10000000+z
 if(cache.has(key))return cache.get(key)
 const plant=treeAt(w,x,z)
 cache.set(key,plant)
 return plant
}
export function scatter({w,x,z,layer}){
 if(planet!==w.i||cache.size>165000){cache.clear();planet=w.i}
 const bins=capacities.map(()=>[])
 const add=(i,X,Y,Z,size,yaw,tone,fade=1)=>{
  const list=bins[i]
  if(list.length>=capacities[i]*6)return
  const dx=X-x,dz=Z-z
  list.push(dx,Y-(dx*dx+dz*dz)/(2*w.R),dz,size*fade,yaw,tone)
 }
 if(layer==='trees'){
  const a=Math.floor(x/treeSpacing),b=Math.floor(z/treeSpacing)
  for(let i=-149;i<=149;i++)for(let j=-149;j<=149;j++){
   const d2=i*i+j*j
   if(d2>149*149)continue
   if(d2>58*58&&((Math.imul(a+i,70139)^Math.imul(b+j,35617))&1))continue
   const item=tree(w,a+i,b+j)
   if(!item)continue
   const {x:X,z:Z,h,size,angle,tone,type}=item,d=Math.hypot(X-x,Z-z)
   const k=d<185?0:d<630?2:4
   add(k+type,X,h-.45-d*.0014,Z,size,angle,tone,1-ease(1300,1640,d))
  }
 }else{
  for(let k=6;k<=7;k++){
   const spacing=k===6?3.8:.81,extent=k===6?38:42
   const a=Math.floor(x/spacing),b=Math.floor(z/spacing)
   for(let i=-extent;i<=extent;i++)for(let j=-extent;j<=extent;j++){
    const d=Math.hypot(i,j)/extent
    if(d>=1)continue
    const r=rng(Math.imul(a+i,3483713)^Math.imul(b+j,2798731)^w.seed)
    const X=(a+i+r())*spacing,Z=(b+j+r())*spacing
    if(w.i===0&&Math.hypot(X,Z)<445||Math.hypot(X+40,Z+69)<3.8)continue
    const h=height(w,X,Z),m=habitat(w,X,Z,h)
    if(h<-.5||m<.035||r()>(k===6?.64:1.13)*(.38+.62*m)+.41*noise(X*.037,Z*.037))continue
    const steep=Math.abs(height(w,X+1,Z)-h)+Math.abs(height(w,X,Z+1)-h)
    if(steep>.72)continue
    const size=(k===6?.35+1.65*r()**2:.38+.46*r())*(.68+.4*m)
    add(k,X,h-(k===6?.19:.125),Z,size,r()*tau,r(),1-ease(.74,1,d))
   }
  }
 }
 return {x,z,layer,id:w.i,plants:bins.map(b=>new Float32Array(b))}
}
