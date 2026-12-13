import * as T from 'three'
import {height,noise,fractal} from './geology.js'
import {clamp,tau,sin,cos} from './math.js'

// Keep the visible skyline fixed to the coast while the camera or ship moves.
// The central disc is the graded launch facility. Angular sectors maintain
// approximately constant projected detail on cliffs from the launch pad.
export function headland(w){
 const radial=136,steps=1408
 const n=steps*radial+1
 const pos=new Float32Array(n*3),rgb=new Float32Array(n*3),uv=new Float32Array(n*2)
 const idx=new Uint32Array(steps*(6*radial-3))
 const rock=new T.Color(w.rock),turf=new T.Color(w.base),tint=new T.Color()
 function vertex(i,x,z,d){
  const h=height(w,x,z,false),a=3*i
  pos[a]=x;pos[a+1]=h-d*d/(2*w.R);pos[a+2]=z
  const v=h<9?.38:clamp(.56+fractal(x*.0019,z*.0019,3)*.66+h*.00012)
  tint.copy(rock).lerp(turf,v).multiplyScalar(.65+noise(x*.035,z*.035)*.17+v*.33).toArray(rgb,a)
  uv[i*2]=x*.102;uv[i*2+1]=z*.102
 }
 vertex(0,0,0,0)
 let k=0
 for(let j=0;j<radial;j++){
  const d=j<=116?395*Math.exp(j*.023):395*Math.exp(116*.023+(j-116)*.151)
  for(let i=0;i<steps;i++){
   const a=tau*(i+(j%2)*.5)/steps
   const r=d*(1+.0039*sin(i*29.135+j*78.27))
   const cur=1+j*steps+i,next=1+j*steps+(i+1)%steps
   vertex(cur,r*sin(a),r*cos(a),r)
   if(!j){idx[k++]=0;idx[k++]=cur;idx[k++]=next}
   else if(j%2){
    idx[k++]=cur-steps;idx[k++]=cur;idx[k++]=next-steps
    idx[k++]=next-steps;idx[k++]=cur;idx[k++]=next
   }else{
    idx[k++]=cur-steps;idx[k++]=cur;idx[k++]=next
    idx[k++]=cur-steps;idx[k++]=next;idx[k++]=next-steps
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals()
 return g
}
