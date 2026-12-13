import * as T from 'three'
import {group,cyl,box,mesh,PI,tau,M,rod,loft,round,batch,v,flat,cos,sin,clamp} from './art.js'
import {bells,ductRadius} from './drive.js'
export const radius=ductRadius
// Turbine blades have chord, twist and sweep. One indexed rotor per duct.
function rotor(p,r){
 const o=group(p),pos=[],uv=[],idx=[]
 for(let j=0;j<19;j++){
  const initial=tau*j/19
  for(let k=0;k<=12;k++){
   const t=k/12,d=(.184+.639*t)*r,y=(1-t)*.32
   for(let l of [-1,1]){
    const a=initial+.26*t*t+l*(.164-.05*t)
    pos.push(d*cos(a),y+l*(.37-.24*t),d*sin(a));uv.push(t,l)
   }
   if(k){let i=pos.length/3-4;idx.push(i,i+1,i+2,i+1,i+3,i+2)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(o,geo,M.iron)
 return o
}
export function liftPods(body,outer){
 const parts=[],beacons=flat(0xffaa44,1)
 for(const [i,[x,y,z]] of bells.entries()){
  const s=Math.sign(x),r=radius(i),pivot=group(outer,x,y,z)
  const p=group(pivot),arm=group(body,x,y,z)
  const curve=(m,path)=>mesh(p,new T.LatheGeometry(path.map(([a,b])=>new T.Vector2(a*r,b*r)),80),m)
  // Upper lip returns into the lined throat, leaving a clear path for air.
  curve(M.carbon,[[.9,.77],[.84,.72],[.81,.52],[.81,-.47],[.87,-.77],[.93,-.78]])
  curve(M.basalt,[[.93,-.78],[.98,-.77],[1.,-.69],[1.03,-.44],[1.02,.42],[.99,.67],[.95,.75],[.9,.77]])
  curve(i<2?M.hullWarm:M.panel,[[1.024,-.39],[1.078,-.33],[1.09,.27],[1.05,.38],[1.02,.395]])
  curve(M.oxide,[[1.043,.33],[1.063,.357],[1.024,.438]])
  for(const [a,k,w,m] of [[.935,-.766,.096,M.chrome],[1.015,-.54,.14,M.iron],[1.027,.446,.091,M.strut],[.926,.745,.14,M.chrome],[.823,.29,.13,M.iron],[.843,-.55,.082,M.chrome]]){
   mesh(p,new T.TorusGeometry(a*r,w,10,80),m,0,k*r,0,PI/2)
  }
  for(let j=0;j<32;j++){
   const a=group(p);a.rotation.y=tau*j/32
   box(a,j%8===0?M.amber:M.ablative,0,-.567*r,.995*r,r*.184,.305*r,.27,.136)
   box(a,M.strut,0,0,1.088*r,.063,.61*r,.068)
   if(j%4===0){
    box(a,M.carbon,0,.02*r,1.085*r,r*.41,.42*r,.158)
    for(let n=-2;n<=2;n++)box(a,M.iron,0,n*.07*r,1.109*r,r*.394,.125,.126,-.29)
    rod(a,M.strut,[0,-.21,.18*r],[0,-.33,.816*r],.098,12)
    rod(a,M.chrome,[0,-.48*r,.21*r],[0,-.57*r,.86*r],.074,12)
    box(a,beacons,0,-.48*r,1.047*r,.57,.079,.09)
   }else box(a,M.chrome,0,.26*r,1.094*r,.105,.1,.086)
   if(j%2===0)box(a,M.strut,0,-.431*r,.608*r,.098,.133*r,.41*r,.07,.21)
  }
  cyl(p,M.strut,0,0,0,.204*r,r*1.16,56)
  cyl(p,M.chrome,0,.46*r,0,.211*r,.148*r,56,0,0,.84)
  cyl(p,M.carbon,0,.612*r,0,.18*r,.23*r,56,0,0,.45)
  cyl(p,M.iron,0,-.61*r,0,.136*r,.26*r,56,0,0,1.48)
  cyl(p,M.black,0,-.748*r,0,.122*r,.13,48)
  // Fixed box spar, bearing races and paired hydraulic rams.
  loft(arm,M.basalt,[[-9.8,-s*8,1.37,4.5,2],[-6.1,-s*8.3,1,7,4.8],[4.9,-s*8,1,7,5.67],[10,-s*8.54,2,4.8,2]])
  cyl(arm,M.strut,-s*(r+1.7),0,0,r*.47,5.6,56,0,PI/2)
  for(let j of [-1,1]){
   rod(arm,M.chrome,[-s*(r+4),1.4,j*5],[-s*r,0,j*2],.31,20)
   round(arm,M.hullWarm,-s*(r+3.3),2.58,j*3,5,1.27,4.8,.22,0,.06*j)
   for(let k=0;k<5;k++)box(arm,M.iron,-s*(r+3.3),3.24,j*3+(k-2)*.8,3.96,.17,.29)
  }
  batch(p)
  const blades=rotor(pivot,r);blades.position.y=.245*r
  parts.push({pivot,blades,s})
 }
 return state=>{
  for(const {pivot,blades,s} of parts){
   pivot.rotation.set(-(state?.sweep||0),0,s*(state?.cant??.048),'XYZ')
   blades.rotation.y=s*(state?.fanPhase||0)
  }
  beacons.color.setRGB(1.,.32,.056).multiplyScalar(.04+2.6*(state?.lift||0))
 }
}
// Opposed lateral, forward braking and dorsal jets sit outside the pressure hull.
export const trim=[]
for(const side of [-1,1]){
 for(const [x,y,z,axis] of [[43,16,4,'x'],[45.7,16,82,'x'],[28,15,-47,'z'],[32,31,1,'y'],[33,33,79,'y']]){
  trim.push({x:x*side,y,z,axis,side})
 }
}
export function trimPods(body){
 for(const {x,y,z,axis,side} of trim){
  const g=group(body,x,y,z)
  g.rotation.set(axis==='z'?-PI/2:0,0,axis==='x'?-side*PI/2:0)
  cyl(g,M.ablative,0,-1.45,0,1.86,3.2,48,0,0,.82)
  cyl(g,M.iron,0,.26,0,1.44,.36,56)
  cyl(g,M.black,0,.46,0,1.26,.12,56)
  mesh(g,new T.TorusGeometry(1.17,.084,8,56),M.chrome,0,.53,0,PI/2)
 }
}
