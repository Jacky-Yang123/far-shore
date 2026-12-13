import bayShader from './bay.glsl'
import * as T from 'three'
import {engineLight,worldLight} from './surfaces.js'
import {v,clamp} from './art.js'
import stratus from './stratus.glsl'
import {maps} from './surfaces.js'
import volumeShader from './volume.glsl'
import {probes} from './reflections.js'
import {sky,chartRenderer} from './sky.js'
export function makeRenderer(){
 let canvas=document.getElementById('screen')
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,logarithmicDepthBuffer:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.028,2e6)
 const key=new T.DirectionalLight(0xffecd0,4.3)
 scene.add(key,key.target)
 key.castShadow=true
 key.shadow.normalBias=.04
 const fill=new T.HemisphereLight(0xacccee,0x616879,.42)
 scene.add(fill)
 const prepare=engineLight(scene,key,fill,renderer,cam)
 const capture=probes(scene,renderer,cam,worldLight)
 const backdrop=sky(scene)
 const weatherData=scene.userData.sky
 const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,samples:0,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const post=new T.Scene(),postCam=new T.Camera()
 let u={climate:{value:new T.Vector4()},planetFrame:weatherData.bodyBasis,weatherField:{value:maps.cloudfield},weatherNoise:weatherData.noiseMap,zmap:{value:target.depthTexture},focal:{value:1},dof:{value:0},focus:{value:1},mist:{value:0},map:{value:target.texture},aspect:{value:1},time:{value:0},exposure:{value:1.05},bloom:{value:.14},shake:{value:0},warp:{value:0},grain:{value:.013},fade:{value:1}}
 Object.assign(u,{bayVP:worldLight.bayVP,bayMap:worldLight.bayMap,bayActive:worldLight.bayActive,lens:{value:new T.Matrix3()},eyePosition:{value:cam.position},sunDir:worldLight.sunDir,solar:worldLight.solar,toShip:worldLight.toShip,shadowTex:worldLight.shadowTex,lightVP:worldLight.lightVP,biome:worldLight.biome,zOffset:worldLight.zOffset,scattering:worldLight.density,shaftStrength:{value:1},lightPower:worldLight.shipLamps})
 let quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:u,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 st;
 uniform float time,exposure,aspect,bloom,shake,warp,grain,fade;
 uniform sampler2D map,zmap;
 uniform float focal,dof,focus,mist;
 float depth(vec2 p){return max(.001,exp2(textureLod(zmap,p,0.).x*20.93157)-1.);}
 vec3 reconstruct(vec2 uv,float d){return vec3((uv-.5)*vec2(aspect,1.)*focal*2.,-1.)*d;}
 ${bayShader}
 ${volumeShader}
 ${stratus}
 float contact(vec2 p,float z){
  vec3 P=reconstruct(p,z);
  vec3 N=normalize(cross(dFdx(P),dFdy(P)));
  if(z>3600.)return 1.;
  float r=clamp(z*.108,.033,7.);
  float v=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  vec2 U=vec2(cos(v*6.28),sin(v*6.28));
  float occ=0.;
  for(int i=0;i<16;i++){
    float k=(float(i)+v+.5)/16.;
    U=mat2(-.73737,.67549,-.67549,-.73737)*U;
    vec2 st=p+U*vec2(1./aspect,1.)*(.023+.68*k*k)*r/(z*focal);
    vec3 V=reconstruct(st,depth(st))-P;
    float len=max(.0001,length(V));
    occ+=max(0.,dot(N,V/len)-.075)*(1.-smoothstep(.09*r,r,len));
  }
  return clamp(1.-occ*.135,.27,1.);
 }
 vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 vec3 glow(vec2 p,float l){
   vec2 o=exp2(l)*.5/vec2(textureSize(map,0));
   return (textureLod(map,p+o,l).rgb+textureLod(map,p-o,l).rgb+textureLod(map,p+vec2(o.x,-o.y),l).rgb+textureLod(map,p+vec2(-o.x,o.y),l).rgb)*.25;
 }
 void main(){
   vec2 q=st-.5;
   vec2 p=st;
   float z=depth(p);
   float coc=min(3.8,dof*abs(1.-focus/z));
   vec3 c=textureLod(map,p,coc).rgb;
   if(coc<.25)c=antiAlias(p,c);
   c*=mix(contact(p,z),1.,smoothstep(.5,3.,coc));
   c=cloudscape(c,p,z)+scatter(p,z);
   c=max(c,vec3(0.));
   vec3 halo=glow(p,2.)*.29+glow(p,4.)*.34+glow(p,6.)*.37;
   c+=bloom*(max(halo-.23,vec3(0.))+.34*halo);
   // The long horizontal element is deliberately restricted to over-exposed sources.
   vec3 flare=vec3(0.);
   for(int k=1;k<=6;k++){
     float shift=float(k*k);
     vec2 offset=vec2(.00294*shift/aspect,0.);
     float lod=1.1+.49*float(k);
     vec3 bright=max(vec3(0.),textureLod(map,p+offset,lod).rgb-.89)+max(vec3(0.),textureLod(map,p-offset,lod).rgb-.89);
     flare+=bright/(1.+shift*.19);
   }
   c+=vec3(.42,.71,.98)*bloom*.16*min(flare,vec3(3.));
   c*=exposure*(1.-.79*dot(q,q));
   float luma=dot(c,vec3(.2126,.7152,.0722));
   c=mix(c,vec3(luma),smoothstep(1.1,6.,luma)*.49);
   c=pow(film(c),vec3(.485));
   c=mix(c,pow(c,vec3(1.087,1.029,.995))*vec3(.991,1.,1.017),mist*.77);
   c=mix(c,c*vec3(.993,1.025,1.052),1.-smoothstep(.017,.26,luma));
   c+=vec3(.012,.006,.001)*smoothstep(.43,1.8,luma);
   c*=.958+.051*smoothstep(.015,.17,luma);
   c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.025);
   float g=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*17.),vec2(.06711,.00583))));
   c+=vec3(.003,.008,.014)*(1.-c)+grain*(g-.5);
   gl_FragColor=vec4(c*fade,1.);
 }`}))
 quad.frustumCulled=false;post.add(quad)
 let resolution=1,factor=1,frames=0,total=0,cooldown=0
 // Keep the HUD and display canvas sharp. Resize only the HDR pass, in
 // coarse steps with hysteresis to avoid repeated reallocations.
 function adapt(ms,enabled){
  if(!enabled){
   if(factor!==1){factor=1;sizeHDR()}
   frames=total=0;return
  }
  if(document.hidden||ms<=0||ms>500)return
  ms=Math.min(ms,100)
  if(cooldown>0){cooldown-=ms;return}
  total+=ms;frames++
  if(total<1200||frames<15)return
  const avg=total/frames
  frames=total=0
  const next=avg>19.4?Math.max(.64,factor-.12):avg<14.3?Math.min(1,factor+.06):factor
  if(next!==factor){factor=next;sizeHDR();cooldown=avg>19.4?550:2100}
 }
 function sizeHDR(){
  const {width,height}=canvas
  const scale=Math.min(1,Math.max(factor,720/Math.max(1,Math.min(width,height))))
  target.setSize(Math.floor(width*scale),Math.floor(height*scale))
 }
 function resize(scale=resolution){
  if(scale!==resolution){factor=1;frames=total=cooldown=0}
  resolution=scale
  let w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
  cam.aspect=w/h;cam.updateProjectionMatrix()
  // Use native UHD on large monitors. At lower resolutions the same setting
  // supersamples the shaded image before browser compositing. Bound the allocation
  // on very tall windows and double-width displays as well.
  const high=Math.min(devicePixelRatio,1.5,2560/w)*resolution
  const longest=Math.max(w,h)
  const limit=Math.min(3840,renderer.capabilities.maxTextureSize)/longest
  const pixelRatio=Math.min(limit,Math.sqrt(9216000/(w*h)),resolution>1?
    Math.max(high,Math.min(devicePixelRatio,3840/w)):high)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(w,h,false)
  sizeHDR()
  u.aspect.value=cam.aspect
 }
 resize()
 addEventListener('resize',()=>resize())
 function light(sun,at=v(),span=160){
  key.position.copy(at).addScaledVector(sun,span*2.2);key.target.position.copy(at)
  let sc=key.shadow.camera;Object.assign(sc,{left:-span,right:span,bottom:-span,top:span,near:.1,far:span*5});sc.updateProjectionMatrix()
 }
 function render(t){
  u.time.value=t;u.focal.value=Math.tan(cam.fov*Math.PI/360)
  prepare(t);capture();cam.updateMatrixWorld();u.lens.value.setFromMatrix4(cam.matrixWorld)
  renderer.setRenderTarget(target);renderer.render(scene,cam)
  renderer.setRenderTarget(null);renderer.render(post,postCam)
 }
 return {portrait:chartRenderer(renderer),renderer,scene,cam,key,fill,u,resize,adapt,render,light,backdrop,target}
}
