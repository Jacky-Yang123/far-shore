import {clamp} from './math.js'
import {groundTint,height,fractal,noise} from './geology.js'

// A terrain clipmap with one connected index buffer. Each level is a square
// annulus, snapped independently in planet coordinates. Neighbouring levels
// share indices and area-weighted normals along the entire transition edge.
export const half=128
const edge=half*2, stride=edge+1, grid=stride*stride
const mod=(x,n)=>(x%n+n)%n
export function surveyor(){
 let planet=-1,cache=[]
 return function survey(w,cx,cz,rock,soil){
  if(planet!==w.i){cache=[];planet=w.i}
  const levels=w.R>4100000?11:10
  const capacity=grid+(levels-1)*(grid-(half-1)**2)
  const pos=new Float32Array(capacity*3),rgb=new Float32Array(capacity*3)
  const norm=new Float32Array(capacity*3),index=new Uint32Array(capacity*6)
  let verts=0,ptr=0,samples=0
  function tri(a,b,c){
   if(a===b||b===c||a===c)return
   const A=a*3,B=b*3,C=c*3
   const x=pos[B]-pos[A],z=pos[B+2]-pos[A+2],u=pos[C]-pos[A],v=pos[C+2]-pos[A+2]
   const ny=z*u-x*v
   if(ny<=0)return
   const y=pos[B+1]-pos[A+1],m=pos[C+1]-pos[A+1],nx=y*v-z*m,nz=x*m-y*u
   norm[A]+=nx;norm[A+1]+=ny;norm[A+2]+=nz
   norm[B]+=nx;norm[B+1]+=ny;norm[B+2]+=nz
   norm[C]+=nx;norm[C+1]+=ny;norm[C+2]+=nz
   index[ptr++]=a;index[ptr++]=b;index[ptr++]=c
  }
  let prev,prevX=0,prevZ=0
  for(let lod=0;lod<levels;lod++){
   const step=2**lod, spacing=step*32
   const x0=Math.round(cx/spacing)*spacing-half*step,z0=Math.round(cz/spacing)*spacing-half*step
   const ix=(prevX-x0)/step,iz=(prevZ-z0)/step
   const scratch=cache[lod]??=new Float32Array(grid*6).fill(NaN)
   const map=new Uint32Array(grid)
   for(let j=0;j<=edge;j++){
    const z=z0+j*step,row=mod(z/step,stride)*stride
    for(let i=0;i<=edge;i++){
     const p=j*stride+i
     if(lod&&i>=ix&&i<=ix+half&&j>=iz&&j<=iz+half){
      if(i===ix||i===ix+half||j===iz||j===iz+half)
       map[p]=prev[2*((j-iz)*stride+i-ix)]
      continue
     }
     if(lod+1<levels){
      if((i===0||i===edge)&&(j&1)){map[p]=map[p-stride];continue}
      if((j===0||j===edge)&&(i&1)){map[p]=map[p-1];continue}
     }
     const x=x0+i*step,slot=6*(row+mod(x/step,stride))
     if(scratch[slot]!==x||scratch[slot+1]!==z){
      samples++
      const h=height(w,x,z,lod<=3)
      const f=clamp((w.i===1||w.i===13?.83:.61)+fractal(x*.0019,z*.0019,3)*.63+h*.00014)
      const m=.66+noise(x*.035,z*.035)*.14+f*.38
      scratch[slot]=x;scratch[slot+1]=z;scratch[slot+2]=h
      for(let c=0;c<3;c++)scratch[slot+3+c]=(rock[c]+(soil[c]-rock[c])*f)*m
      groundTint(w,x,z,h,scratch,slot+3)
     }
     const a=verts*3,dx=x-cx,dz=z-cz
     map[p]=verts++
     pos[a]=dx;pos[a+1]=scratch[slot+2]-(dx*dx+dz*dz)/(w.R*2);pos[a+2]=dz
     rgb[a]=scratch[slot+3];rgb[a+1]=scratch[slot+4];rgb[a+2]=scratch[slot+5]
    }
   }
   for(let j=0;j<edge;j++)for(let i=0;i<edge;i++){
    if(lod&&j>=iz&&j<iz+half&&i>=ix&&i<ix+half)continue
    const p=j*stride+i,a=map[p],b=map[p+stride],c=map[p+1],d=map[p+stride+1]
    // A corner on the outside edge can collapse in both directions.
    // Choose the diagonal through the interior point to retain full coverage.
    let alt=i===edge-1&&j===edge-1
    if(i&&j&&i<edge-1&&j<edge-1)alt=Math.abs(pos[a*3+1]-pos[d*3+1])<Math.abs(pos[b*3+1]-pos[c*3+1])
    if(alt){tri(a,b,d);tri(a,d,c)}
    else{tri(a,b,c);tri(b,d,c)}
   }
   prev=map;prevX=x0;prevZ=z0
  }
  for(let i=0;i<verts*3;i+=3){
   let d=Math.sqrt(norm[i]**2+norm[i+1]**2+norm[i+2]**2)||1
   norm[i]/=d;norm[i+1]/=d;norm[i+2]/=d
  }
  return {planet,cx,cz,levels,samples,pos:pos.subarray(0,verts*3),norm:norm.subarray(0,verts*3),rgb:rgb.subarray(0,verts*3),index:index.subarray(0,ptr)}
 }
}
