import {groundTint,height,noise,fractal} from './geology.js'
import {clamp} from './math.js'
export const sz=244
// Sample in body-fixed coordinates. Share this path with the no-worker fallback.
export function flightGrid({w,X,Z,high,step,big,small}){
 const mid=sz/2,stride=sz+1,n=stride*stride
 const xyz=new Float32Array(n*3),colors=new Float32Array(n*3),uv=new Float32Array(n*2),normal=new Float32Array(n*3)
 const range=Math.min(w.R*.55,Math.max(30000,Math.sqrt((high+500)*w.R*2)))
 const span=[]
 for(let i=0;i<=sz;i++){
  let j=i-mid,u=Math.abs(j)/mid
  span.push(Math.sign(j)*(step*Math.abs(j)+2450*u**4.55+range*u**14.6))
 }
 for(let i=0,k=0;i<=sz;i++)for(let j=0;j<=sz;j++,k++){
  const x=span[j],z=span[i],tx=x+X,tz=z+Z,d2=x*x+z*z
  let h=height(w,tx,tz,d2<2200000)
  xyz[k*3]=x;xyz[k*3+1]=h-d2/(w.R*2);xyz[k*3+2]=z
  let n=fractal(tx*.0019,tz*.0019,3),f=clamp(.61+n*.66+h*.00015)
  if(w.i===1||w.i===13)f=clamp(.83+n*.5+h*.00013)
  if(!w.i&&h<9)f=.38
  let gain=.66+noise(tx*.035,tz*.035)*.14+f*.38
  for(let c=0;c<3;c++)colors[k*3+c]=(small[c]+(big[c]-small[c])*f)*gain
  groundTint(w,tx,tz,h,colors,k*3)
  uv[k*2]=tx*.102;uv[k*2+1]=tz*.102
 }
 for(let i=0,k=0;i<=sz;i++)for(let j=0;j<=sz;j++,k+=3){
  const a=j?k-3:k,b=j<sz?k+3:k,c=i?k-3*stride:k,d=i<sz?k+3*stride:k
  const x=(xyz[a+1]-xyz[b+1])/(xyz[b]-xyz[a]),z=(xyz[c+1]-xyz[d+1])/(xyz[d+2]-xyz[c+2])
  const m=1/Math.sqrt(x*x+z*z+1)
  normal[k]=x*m;normal[k+1]=m;normal[k+2]=z*m
 }
 return {xyz,colors,uv,normal,world:w.i,X,Z,high}
}
