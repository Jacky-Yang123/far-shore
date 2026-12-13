import {bells,flowAxis,exitPoint} from './drive.js'
import * as T from 'three'
import {v,rng,group,sin,cos,PI,clamp,ease,abs,min,max,mix,canvas} from './art.js'
export function weather(scene){
 const r=rng(4174)
 let drops=new Float32Array(1400*6),field=[]
 for(let i=0;i<drops.length;i+=6)field.push([r()*45-22.5,r()*34-17,r()*45-22.5,r()])
 let g=new T.BufferGeometry(),pos=new T.BufferAttribute(drops,3)
 g.setAttribute('position',pos)
 const rain=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,color:0xabc9e0,opacity:.216,depthWrite:false,blending:T.AdditiveBlending}))
 rain.frustumCulled=false;scene.add(rain)
 let smoke=canvas(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'white');a.addColorStop(.36,'#ffffff88');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,128,128)})
 let lowMist=group(scene)
 let mat=new T.SpriteMaterial({map:smoke,color:0xbed0df,opacity:.139,transparent:true,depthWrite:false})
 let banks=[]
 for(let i=0;i<83;i++){
  let a=new T.Sprite(mat);a.scale.set(44+r()*181,6+r()*27,1);lowMist.add(a)
  banks.push([a,r()*670-335,r()*550-320,r()*7])
 }
 let spray=group(scene),plumes=[]
 let dust=new T.SpriteMaterial({map:smoke,color:0xc7cfce,transparent:true,opacity:.17,depthWrite:false})
 for(let j=0;j<258;j++){
  let a=new T.Sprite(dust);spray.add(a)
  plumes.push([a,tauRand(),r(),j%6])
 }
 function tauRand(){return r()*2*PI}
 lowMist.visible=rain.visible=spray.visible=false
 return function update(s,cam,sun,t,where,inside){
  let a=s.alt+cam.position.y,w=s.w
  let sea=s.world===0||s.world===3||s.world===19
  let edge=(1-ease(950,2300,a))*s.w.air
  rain.material.opacity=.216*(1-ease(450,970,a))
  rain.visible=sea&&a<970
  if(rain.visible){
   let j=0
   for(let [x,y,z,k] of field){
    let Y=((y+17-t*(11+k*8))%34+34)%34-17
    let X=x-Y*.076
    if(inside&&z+cam.position.z>-110.6&&Math.abs(X+cam.position.x)<16.5){X=0;Y=-600}
    drops[j++]=X;drops[j++]=Y;drops[j++]=z
    drops[j++]=X-.021;drops[j++]=Y+.18+k*.17;drops[j++]=z
   }
   rain.position.copy(cam.position)
   pos.needsUpdate=true
  }
  lowMist.visible=sea&&a<830
  if(lowMist.visible){
   for(let [o,x,z,y] of banks)o.position.set((x+335+t*2.01)%670-335,y-s.alt,z)
   mat.opacity=(.057+.026*sin(t*.16))*(1-ease(300,830,a))
  }
  const impact=Math.sqrt(s.lift||0)*(1-ease(7,94,s.agl))
  spray.visible=impact>.001
  if(spray.visible){
   let air=clamp(w.air*2)
   const footprint=bells.map((_,i)=>{
    const d=flowAxis(s,i).applyQuaternion(s.rotation),p=exitPoint(s,i).applyQuaternion(s.rotation)
    return p.addScaledVector(d,Math.min(135,(s.agl+p.y)/Math.max(.04,-d.y)))
   })
   dust.opacity=(.067+.126*air)*impact
   dust.color.set(w.i===0?0xc7d4df:w.rock)
   for(let [o,angle,k,index] of plumes){
    const center=footprint[index],a=(k+t*(.74+.39*k))%1
    const x=bells[index][0],radial=3+a*(32+29*impact)
    const size=8+36*a,F=ease(0,.11,a)*(1-ease(.53,1,a))
    const outward=Math.sign(x)*a*impact*18
    o.position.set(center.x+cos(angle)*radial+outward*cos(s.yaw),.34+a*(1-a)*(1.9+air*(11+26*k))-s.agl,center.z+sin(angle)*radial-outward*sin(s.yaw))
    o.scale.set(size*F,size*F*(.14+.31*air),1)
   }
  }
  return sea?edge*(w.i===19?.45:w.i===3?.75:1):0
 }
}
