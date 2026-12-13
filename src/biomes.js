import {rng,mix,ease,clamp} from './math.js'
// The CPU and the orbital shader use the same 3D lattice, interpolation and octave rotation.
export const lattice=new Uint8Array(256*256*2)
const random=rng(777)
for(let i=0;i<lattice.length;i+=2)lattice[i]=random()*256
for(let j=0;j<256;j++)for(let i=0;i<256;i++)lattice[(i+j*256)*2+1]=lattice[((i+37)%256+((j+71)%256)*256)*2]
function field(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
 x-=i;y-=j;z-=k
 x*=x*(3-2*x);y*=y*(3-2*y);z*=z*(3-2*z)
 const a=(i+37*k)&255,b=(j+71*k)&255,c=(a+1)&255,d=(b+1)&255
 const A=(b*256+a)*2,B=(b*256+c)*2,C=(d*256+a)*2,D=(d*256+c)*2
 return mix(mix(mix(lattice[A],lattice[B],x),mix(lattice[C],lattice[D],x),y),
  mix(mix(lattice[A+1],lattice[B+1],x),mix(lattice[C+1],lattice[D+1],x),y),z)/255
}
function fb(x,y,z,n){
 let s=0,a=.51
 for(let i=0;i<n;i++){
  s+=a*field(x,y,z)
  const X=(-.8*y-.6*z)*2.05+3.7,Y=(.8*x+.36*y-.48*z)*2.05+3.7
  z=(.6*x-.48*y+.64*z)*2.05+3.7;x=X;y=Y;a*=.494
 }
 return s
}
export const flora=w=>[0,3,16,19].includes(w.i)
export const seaLine=w=>.51+({3:.089,11:-.066,16:-.041,17:-.024,19:-.016}[w.i]||0)
export function biomeAt(w,x,z){
 const d=Math.hypot(x,z),factor=Math.sin(d/w.R)/(d||1),seed=w.i*9.71+.52
 const lat=z*factor
 const X=x*factor*5.8+seed,Y=Math.cos(d/w.R)*5.8+seed,Z=lat*5.8+seed
 const big=fb(X*.46,Y*.46,Z*.46,6),u=big*3.5
 const land=fb(X*1.22+u,Y*1.22+u,Z*1.22+u,10)*.59+big*.41
 const v=land*9,terrain=fb(X*17+v,Y*17+v,Z*17+v,8)
 const h=land+terrain*.046
 const polar=ease(.81,.95,Math.abs(lat)+.138*terrain)
 const drought=ease(.49,.716,h+terrain*.11+.12*Math.sin(lat*11)-(w.i===3?.125:0))
 return {coast:h-seaLine(w),moist:(1-drought)*(1-polar),polar,terrain}
}
// A bounded, direct-mapped cache per worker. Interpolate only the continental field.
// Local drainage, cliffs, the shoreline and walking collision stay at metre scale.
const count=16384,cache=new Float64Array(count*6).fill(NaN)
function cell(w,i,j){
 const k=((Math.imul(i,443)+Math.imul(j,2111))&(count-1))*6
 if(cache[k]!==i||cache[k+1]!==j||cache[k+2]!==w.i){
  const b=biomeAt(w,i*384,j*384)
  cache[k]=i;cache[k+1]=j;cache[k+2]=w.i;cache[k+3]=b.coast;cache[k+4]=b.moist;cache[k+5]=b.polar
 }
 return k
}
export function continent(w,x,z,channel=0){
 x/=384;z/=384
 const i=Math.floor(x),j=Math.floor(z),k=3+channel
 const a=cell(w,i,j)+k,b=cell(w,i+1,j)+k,c=cell(w,i,j+1)+k,d=cell(w,i+1,j+1)+k
 return mix(mix(cache[a],cache[b],x-i),mix(cache[c],cache[d],x-i),z-j)
}
export function habitat(w,x,z,h){
 if(!flora(w)||h< -2||h>3050)return 0
 const local=1-ease(3500,12500,Math.hypot(x,z))
 return clamp(mix(continent(w,x,z,1),w.i===16?.35:w.i===3?.94:.78,local))*(1-ease(1400,3050,h))
}
