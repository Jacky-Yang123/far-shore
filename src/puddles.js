import * as T from 'three'
import {v} from './math.js'
// Off-axis planar capture. Move the near plane onto the wet apron to keep below-grade
// fragments out of the mirror. Reflection roughness and capillary ripples are local to each puddle.
export function apronMirror(noise){
 const mirror=new T.PerspectiveCamera()
 const target=new T.WebGLRenderTarget(1024,576,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 const VP=new T.Matrix4(),look=v(),n=v(0,1,0),surface=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{
   reflected:{value:target.texture},grid:{value:noise},strength:{value:1},seconds:{value:0},reflectedVP:{value:VP}},
   vertexShader:`uniform mat4 reflectedVP;varying vec4 projection;varying vec2 st;varying vec3 loc;varying float logD;
   void main(){vec4 p=modelMatrix*vec4(position,1.);loc=p.xyz;st=uv;projection=reflectedVP*p;gl_Position=projectionMatrix*viewMatrix*p;logD=1.+gl_Position.w;}`,
   fragmentShader:`uniform sampler2D reflected,grid;uniform float seconds,strength;
   varying vec4 projection;varying vec2 st;varying vec3 loc;varying float logD;
   float ring(vec2 uv){
    vec2 i=floor(uv);float hash=fract(sin(dot(i,vec2(12.633,74.932)))*13477.);
    vec2 d=fract(uv)-.5+.26*vec2(hash-.5,fract(hash*3.47)-.5);
    float r=length(d),p=fract(seconds*(.87+.17*hash)+hash);
    return sin(r*94.-p*43.)*(1.-p)*exp(-abs(r-p*.31)*22.);
   }
   void main(){
    gl_FragDepth=log2(max(.0001,logD))/20.9315693;
    vec2 p=projection.xy/projection.w*.5+.5;
    vec2 uv=st*620.;
    float ripple=ring(uv*.876)+.39*ring(uv*2.13);
    vec2 grain=texture2D(grid,uv*.23).rg;
    float wet=texture2D(grid,uv*.017).r;
    float pool=smoothstep(.411,.557,wet+.18*(grain.g-.47));
    vec2 warp=vec2((grain.r-.48)*.22,(grain.y-.45))*(.039-.017*pool)+vec2(.8,.44)*ripple*.004;
    vec3 c=textureLod(reflected,p+warp,2.43-2.*pool).rgb;
    float b=abs(normalize(cameraPosition-loc).y);
    float fres=.037+.78*pow(1.-b,4.);
    float amount=clamp(fres*(.26+.78*pool),.024,.79);
    gl_FragColor=vec4(c*vec3(.94,.982,1.)+.004,amount*strength);
   }`})
 const wet=new T.Mesh(new T.PlaneGeometry(620,620),m)
 wet.rotation.x=-Math.PI/2;wet.position.y=.053;wet.renderOrder=2
 wet.onBeforeRender=(renderer,scene,camera)=>{
  if(camera===mirror||scene.overrideMaterial)return
  let y=wet.matrixWorld.elements[13]
  if(camera.position.y<=y)return
  mirror.copy(camera,false)
  mirror.position.y=2*y-camera.position.y
  camera.getWorldDirection(look);look.y=-look.y
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
  mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld()
  surface.set(n,-y).applyMatrix4(mirror.matrixWorldInverse)
  clip.set(surface.normal.x,surface.normal.y,surface.normal.z,surface.constant)
  const proj=mirror.projectionMatrix
  corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
  clip.multiplyScalar(2/clip.dot(corner))
  const m=proj.elements
  m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
  mirror.projectionMatrixInverse.copy(proj).invert()
  VP.multiplyMatrices(proj,mirror.matrixWorldInverse)
  const restore=renderer.getRenderTarget()
  wet.visible=false
  if(!renderer.extensions.has('EXT_color_buffer_float'))target.texture.type=T.UnsignedByteType
  renderer.setRenderTarget(target)
  renderer.render(scene,mirror)
  renderer.setRenderTarget(restore)
  wet.visible=true
 }
 return wet
}
