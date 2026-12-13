import {bells,flowAxis,exitPoint} from './drive.js'
import {radius,trim} from './lift.js'
import * as T from 'three'
import {M,PI,group,box,round,cyl,rod,face,sphere,batch,label,mesh,v,clamp,sin,cos,tau} from './art.js'
import {worldLight as L} from './surfaces.js'
import {pipe} from './machinery.js'
const vertex=`varying vec3 point;varying float logD;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 point=world.xyz;
 gl_Position=projectionMatrix*viewMatrix*world;
 logD=1.+gl_Position.w;
}`
const depth='gl_FragDepth=log2(max(.0001,logD))/20.9315693;'
export function engines(root){
 const grouping=group(root),jets=[],axisZ=v(0,0,1),dir=v()
 const frag=`varying vec3 point;varying float logD;
 uniform float clock,energy,vertical;
 uniform mat4 inv;
 void main(){
  ${depth}
  vec3 p=(inv*vec4(point,1.)).xyz;
  vec3 start=(inv*vec4(cameraPosition,1.)).xyz;
  vec3 dir=normalize(p-start);
  // Intersect the finite exhaust volume and integrate along the local viewing ray.
  vec3 v=sign(dir)/max(abs(dir),vec3(.00001));
  vec3 t1=(vec3(-1.,-1.,0.)-start)*v,t2=(vec3(1.)-start)*v;
  vec3 a=min(t1,t2),b=max(t1,t2);
  float nearT=max(max(a.x,a.y),a.z),farT=min(min(b.x,b.y),b.z);
  if(nearT>=farT)discard;
  float stepD=(farT-nearT)/18.;
  vec3 sum=vec3(0.);
  for(int i=0;i<18;i++){
   vec3 q=start+dir*(nearT+(float(i)+.5)*stepD);
   float axial=q.z;
   float plume=sin(22.*q.x+7.*q.y-12.*clock+26.*axial)*cos(17.*q.y+43.*axial-24.*clock);
   float flicker=.016*sin(56.*q.x+17.*q.y+31.*clock+18.*axial)+(.025+.21*axial)*plume;
   float taper=.548+axial*(.246+.14*vertical)-.048*cos(33.*axial+.51*energy);
   float r=length(q.xy)/taper+flicker;
   float emission=exp(-(3.88+.91*plume)*axial)*(1.-smoothstep(.78,1.,axial));
   float wave=exp(-19.*abs(r-.72+.08*sin(21.*axial)));
   vec3 c=vec3(.105,.42,1.)*(exp(-r*r*2.9)*.76+wave*.52)+vec3(.65,.94,1.)*exp(-6.*r*r-6.*axial);
   float k=fract(axial*4.3)-.5;
   float disk=exp(-48.*abs(r-.066-abs(k)*.79))*(1.-abs(k));
   c+=vec3(.92,1.33,1.72)*exp(-r*r*6.1-axial*3.79)+vec3(.16,.33,.66)*disk;
   c+=vec3(.48,.61,.99)*exp(-abs(r-.72)*43.-axial*5.);
   c=mix(c,vec3(1.8,1.44,.95)+.52*c,vertical*.78*exp(-axial*4.9));
   sum+=emission*c;
  }
  gl_FragColor=vec4(sum*stepD*energy*mix(3.52,3.94,vertical),1.);
 }`
 function nozzle(x,y,z,r,h,axis,side,index=-1){
  const inv=new T.Matrix4(),down=axis==='lift'
  const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,uniforms:{clock:L.clock,inv:{value:inv},energy:{value:0},vertical:{value:+down}},side:T.FrontSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const jet=mesh(grouping,new T.BoxGeometry(2,2,1).translate(0,0,.5),m,x,y,z)
  jet.rotation.set(down?PI/2:axis==='y'?-PI/2:0,axis==='x'?side*PI/2:axis==='z'?PI:0,0)
  jet.scale.set(r*1.6,r*1.6,h);jet.renderOrder=3
  const hot=new T.MeshBasicMaterial({color:0,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const core=mesh(jet,new T.CircleGeometry(.53,64),hot,0,0,.002)
  core.renderOrder=4
  jets.push({axis,side,index,h,inv,m,jet,hot})
 }
 for(let side of [-1,1]){
  nozzle(side*10,19,194.22,5.1,81,'main',side)
  nozzle(side*32,20,188.22,4.66,72,'main',side)
 }
 bells.forEach(([x,y,z],i)=>nozzle(x,y-.045,z,radius(i),i<2?32:42,'lift',0,i))
 for(const {x,y,z,axis,side} of trim)nozzle(x+(axis==='x'?side*.62:0),y+(axis==='y'?.62:0),z-(axis==='z'?.62:0),1.16,17,axis,side)
 return (thrust,state)=>{
  const d=state?.drive
  for(const {jet,h,m,inv,axis,index,side,hot} of jets){
   const down=axis==='lift'
   const power=clamp(down?(state?.liftBanks?.[index]||0)*(state?.plenum||0):axis==='main'?state?.main??thrust:
    !d?0:axis==='x'?-side*(state.trimX??d.x)/56:axis==='y'?-d.y/45:(state.forwardJet??d.z)/52)
   jet.visible=power>.0001
   if(!jet.visible)continue
   if(down){
    exitPoint(state,index,jet.position)
    jet.quaternion.setFromUnitVectors(axisZ,flowAxis(state,index,dir))
   }
   const e=Math.sqrt(power)
   m.uniforms.energy.value=down?.29*power:power**.78
   hot.color.setRGB(3.6*power,4.8*power,6.1*power).multiplyScalar(down?.035:1)
   jet.scale.z=Math.min(h*(.16+.84*e),down?Math.max(.01,(state.agl+jet.position.clone().applyQuaternion(state.rotation).y-.14)/Math.max(.01,-dir.applyQuaternion(state.rotation).y)):Infinity)
   jet.updateWorldMatrix(true,false);inv.copy(jet.matrixWorld).invert()
  }
 }
}
export function windshield(c){
 // Two thin laminate surfaces with angle-dependent instrument ghosts and wetting.
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,uniforms:{clock:L.clock,toShip:L.toShip,wet:L.raininess,sun:L.sunDir},vertexShader:vertex,fragmentShader:`
 varying vec3 point;varying float logD;
 uniform mat3 toShip;uniform float wet,clock;uniform vec3 sun;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.1,91.31)))*23424.5);}
 void main(){
  ${depth}
  vec3 p=toShip*point;
  vec3 eye=toShip*cameraPosition;
  vec3 d=normalize(p-eye);
  float f=pow(1.-abs(d.z),2.);
  float edge=1.-smoothstep(.0,.47,min(19.1-p.y,p.y-16.5));
  float bright=pow(max(.0,dot(toShip*sun,d)),5.);
  vec3 reflected=reflect(d,vec3(0.,0.,1.));
  vec3 ghost=p+reflected*((-107.25-p.z)/max(.01,reflected.z));
  vec2 panel=abs(vec2(mod(ghost.x+.402,.804)-.402,ghost.y-16.76));
  float glow=(1.-smoothstep(.27,.41,panel.x))*(1.-smoothstep(.14,.29,panel.y))*(1.-smoothstep(.96,1.23,abs(ghost.x)));
  float top=1.-smoothstep(.01,.063,abs(abs(ghost.x)-1.32));
  vec2 uv=p.xy;
  float droplets=0.;
  if(wet>.03)for(int i=0;i<2;i++){
   vec2 b=uv*(i==0?vec2(41.,39.):vec2(92.,87.));
   float rate=hash(vec2(floor(b.x),2.3));
   b.y+=clock*rate*rate*.79;
   vec2 ij=floor(b);
   float h=hash(ij);
   vec2 frag=fract(b)-.5+vec2(hash(ij+.719)-.5,h-.5)*.55;
   float m=length(frag*vec2(1.25,.87));
   droplets+=smoothstep(.74,.94,h)*(1.-smoothstep(.03,.209,m))*(.34+.66*smoothstep(-.1,.11,frag.y));
  }
  vec3 rgb=vec3(.21,.38,.43)+vec3(.55,.73,.63)*glow+vec3(.72,.63,.54)*top*step(19.,ghost.y);
  rgb+=vec3(1.,.76,.48)*bright*.77;
  float a=.018+f*.17+edge*.028+glow*.071+top*.09*step(19.,ghost.y)+wet*droplets*.49;
  if(eye.z<-109.7){rgb=vec3(.03,.091,.131);a=.24+f*.46;}
  gl_FragColor=vec4(rgb,a);
 }`})
 const wind=face(c,glass,0,17.89,-109.697,15.62,3.02)
 wind.renderOrder=4
}
export function suitTrim(g){
 for(let s of [-1,1]){
  let h=group(g,s*.286,1.51,-.048)
  for(let i=0;i<12;i++){
   let t=i*tau/12
   cyl(h,i%3?M.iron:M.chrome,0,cos(t)*.067,sin(t)*.067,.005,.016,8,0,PI/2)
  }
  cyl(h,M.strut,0,0,0,.049,.011,32,0,PI/2)
  cyl(h,M.carbon,s*.008,0,0,.041,.012,32,0,PI/2)
  box(h,M.amber,s*.018,.011,0,.009,.007,.054)
  for(let i=0;i<5;i++)box(h,M.iron,s*.016,-.017+i*.004,0,.007,.002,.043)
  box(h,M.led,s*.011,-.072,.028,.01,.004,.021)
  pipe(g,M.black,[[s*.245,1.489,.027],[s*.228,1.42,.121],[s*.158,1.363,.218],[s*.13,1.297,.222],[s*.184,1.2,.141]],.014)
  pipe(g,M.strut,[[s*.239,1.494,.034],[s*.217,1.422,.123],[s*.144,1.365,.218],[s*.117,1.291,.214],[s*.172,1.2,.132]],.007)
  for(let i=0;i<10;i++){
   let y=1.213+i*.014
   cyl(g,i%2?M.iron:M.dark,s*.099,y,.172,.039,.011,16,.09)
  }
  rod(g,M.iron,[s*.116,1.299,.154],[s*.17,1.228,.108],.024)
  round(g,M.dark,s*.21,1.205,.098,.101,.186,.046,.018,.19,0,-s*.39)
  box(g,M.amber,s*.214,1.221,.131,.076,.021,.021)
 }
 for(let i=-1;i<=1;i++){
  let x=i*.056
  pipe(g,i===0?M.iron:M.strut,Array.from({length:15},(_,k)=>{
    let t=-1.03+k*.17
    return [x,1.542+cos(t)*(.263-i*i*.006),-.027+sin(t)*(.255-i*i*.005)]
  }),.006)
 }
 label(g,'D  S    0 7',0,1.642,.213,.105,.022,0,'#363b3a','',-.37)
}
