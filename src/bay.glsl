uniform mat4 bayVP[4];
uniform sampler2D bayMap;
uniform float bayActive;
vec2 cellOrigin(int i){return .5*vec2(float(i%2),float(i/2));}
float bayLight(int i,vec3 p,vec3 n,float cosine){
 if(bayActive<.5)return 1.;
 vec4 clip=bayVP[i]*vec4(p+n*(.022+.083*(1.-cosine)),1.);
 vec3 h=clip.xyz/max(.001,clip.w)*.5+.5;
 if(clip.w<6.||h.z>1.||max(abs(h.x-.5),abs(h.y-.5))>.49)return 1.;
 vec2 uv=cellOrigin(i)+h.xy*.5;
 float ref=h.z-6.2*(.022+.127*(1.-cosine))/(clip.w*clip.w);
 // Estimate penumbra from the light-to-blocker and light-to-receiver distances.
 float separation=0.;
 for(int k=0;k<4;k++){
  vec2 tap=vec2(float(k%2)-.5,float(k/2)-.5);
  float b=textureLod(bayMap,uv+tap*.0015,0.).r;
  separation+=max(0.,clip.w*(ref-b)/6.2);
 }
 float radius=clamp(2.3+235.*separation/max(1.,clip.w),2.3,9.);
 float sum=0.;
 vec2 v=vec2(1.,0.);
 for(int j=0;j<12;j++){
  float r=sqrt((float(j)+.5)/12.)*radius/2048.;
  sum+=step(ref,textureLod(bayMap,uv+v*r,0.).r);
  v=mat2(-.737369,.67549,-.67549,-.737369)*v;
 }
 return .035+.965*sum/12.;
}
float beamClear(int i,vec3 p){
 if(bayActive<.5)return 1.;
 vec4 clip=bayVP[i]*vec4(p,1.);
 vec3 h=clip.xyz/max(.001,clip.w)*.5+.5;
 if(clip.w<6.||h.z>1.||max(abs(h.x-.5),abs(h.y-.5))>.5)return 0.;
 return step(h.z-.00019,textureLod(bayMap,cellOrigin(i)+h.xy*.5,0.).r);
}
