import * as T from 'three'
export const {PI,sin,cos,abs,pow,min,max,sqrt,atan2,hypot}=Math, tau=PI*2, rad=PI/180
export function rng(seed=11){return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}}
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,x)=>a+(b-a)*x,smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=(a,b,x)=>smooth((x-a)/(b-a)),exp=(a,b,t,k=5)=>mix(a,b,1-Math.exp(-k*t))
