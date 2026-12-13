uniform mat3 lens;
uniform mat4 lightVP;
uniform sampler2D shadowTex;
uniform vec3 sunDir,solar,eyePosition;
uniform float scattering,lightPower,shaftStrength;
uniform mat3 toShip;
uniform vec3 zOffset;
uniform float biome;
float pool(vec3 p,vec3 origin,vec3 axis){
 vec3 q=p-origin;
 float z=dot(q,axis);
 float radial=length(q-axis*z);
 float visibility=1.-smoothstep(52.,142.,z);
 return visibility*smoothstep(.0,8.,z)*(1.-smoothstep(.14,.78,radial/max(.21,z)))*3900./(89.+dot(q,q));
}
// Single scattering integral clipped to the first opaque surface. World metres.
// The shadow field is the same one used by the hull, ground and moving gear.
vec3 scatter(vec2 uv,float z){
 if(scattering<.000008||shaftStrength<.001)return vec3(0.);
 vec3 ray=lens*reconstruct(uv,1.);
 float dist=min(760.,min(z*length(ray),2.1/scattering));
 ray=normalize(ray);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float c=dot(ray,sunDir);
 float phase=.38+.59*.51/pow(1.49-1.40*c,1.5);
 vec3 result=vec3(0.);
 vec3 origin=toShip*eyePosition;
 vec3 delta=toShip*ray;
 bool apron=mist>.23&&biome==0.&&scattering>.0004&&bayActive>.5&&length(eyePosition+zOffset)<1080.;
 int sampleCount=dist<26.?4:dist<95.?9:(apron&&mist>.31?29:14);
 float ds=dist/float(sampleCount);
 for(int i=0;i<29;i++){
  if(i>=sampleCount)break;
  float t=(float(i)+jitter)*ds;
  vec3 p=eyePosition+ray*t;
  vec3 q=(lightVP*vec4(p,1.)).xyz*.5+.5;
  float lit=step(q.z-.00028,textureLod(shadowTex,q.xy,0.).r);
  vec3 sampleLight=solar*(.119*phase*lit);
  if(apron&&abs(p.x+zOffset.x)<245.&&abs(p.z+zOffset.z)<255.){
   vec3 site=p+zOffset;
   sampleLight+=vec3(.91,.69,.46)*.72*(beamClear(0,p)*pool(site,vec3(90.,51.,-70.),normalize(vec3(-77.,-38.,11.)))+beamClear(3,p)*pool(site,vec3(-77.,48.,95.),normalize(vec3(63.,-29.,-43.))));
   sampleLight+=vec3(.46,.68,.91)*.68*(beamClear(1,p)*pool(site,vec3(-68.,63.,-81.),normalize(vec3(49.,-50.,8.)))+beamClear(2,p)*pool(site,vec3(80.,54.,66.),normalize(vec3(-61.,-40.,-25.))));
  }
  vec3 ship=origin+delta*t;
  if(lightPower>.01&&ship.z<-137.){
   float v=-ship.z-137.;
   float d=length(vec2(abs(ship.x)-8.-.135*v,ship.y-10.+.086*v));
   float cone=(1.-smoothstep(.24,.361,d/max(.1,v)));
   sampleLight+=vec3(1.,.88,.71)*cone*lightPower*3800./(86.+d*d+v*v);
  }
  result+=sampleLight*exp(-1.34*t*scattering);
 }
 return result*ds*scattering*shaftStrength;
}
vec3 antiAlias(vec2 p,vec3 center){
 vec2 px=1./vec2(textureSize(map,0));
 vec3 n=textureLod(map,p+vec2(0.,px.y),0.).rgb;
 vec3 s=textureLod(map,p-vec2(0.,px.y),0.).rgb;
 vec3 e=textureLod(map,p+vec2(px.x,0.),0.).rgb;
 vec3 w=textureLod(map,p-vec2(px.x,0.),0.).rgb;
 vec3 lum=vec3(.27,.62,.11);
 float a=dot(n,lum),b=dot(s,lum),c=dot(e,lum),d=dot(w,lum),v=dot(center,lum);
 float lo=min(v,min(min(a,b),min(c,d))),hi=max(v,max(max(a,b),max(c,d)));
 if(hi-lo<max(.037,.19*hi))return center;
 vec2 along=vec2(a-b,d-c);
 along=along/max(.001,length(along))*px;
 vec3 f=(textureLod(map,p-.54*along,0.).rgb+textureLod(map,p+.54*along,0.).rgb)*.5;
 return mix(center,mix(f,(n+s+e+w)*.25,.23),.47);
}
