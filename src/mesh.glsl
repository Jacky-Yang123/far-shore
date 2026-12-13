varying vec3 wPos,wNormal,tint,partCoord,partNormal;
varying vec2 texcoord;
varying float logD;
#if defined(FINISH_STONE) && defined(USE_INSTANCING)
 uniform vec2 rockRange;
#endif
void main(){
 vec4 P=vec4(position,1.);
 vec3 N=normal;
 tint=vec3(1.);
 #ifdef USE_INSTANCING
  #ifdef FINISH_STONE
   vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
   float lateral=length(center.xz-cameraPosition.xz)/rockRange.x;
   float weight=1.-smoothstep(.63,1.,max(lateral,abs(center.y)/rockRange.y));
   P.xyz*=weight;
  #endif
  P=instanceMatrix*P;
  mat3 a=mat3(instanceMatrix);
  N=a*(N/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2])));
 #endif
 #ifdef USE_INSTANCING_COLOR
  tint=instanceColor;
 #endif
 #ifdef FINISH_TERRAIN
  tint=color;
 #endif
 vec4 world=modelMatrix*P;
 partCoord=P.xyz*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
 partNormal=normalize(N);
 wPos=world.xyz;
 wNormal=normalize((vec4(normalize(normalMatrix*N),0.)*viewMatrix).xyz);
 texcoord=uv;
 gl_Position=projectionMatrix*viewMatrix*world;
 logD=1.+gl_Position.w;
}
