// Observer-relative intersections. Factor differences of squared radii to
// keep metre precision while crossing the flight deck of a 6,371 km world.
uniform sampler2D weatherField,weatherNoise;
uniform mat3 planetFrame;
uniform vec4 climate; // radius, local camera altitude, cloud cover, solar time
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 q=i.xy+vec2(37.,71.)*i.z+f.xy;
 vec2 z=textureLod(weatherNoise,(q+.5)/256.,0.).rg;
 return mix(z.x,z.y,f.z);
}
float cell(vec3 p){
 return .57*noise3(p)+.275*noise3(p*2.2+14.)+.155*noise3(p*4.73-25.);
}
float weatherBand(vec3 q,float span,float lod){
 vec3 w=pow(abs(q),vec3(6.));w/=max(.00001,dot(w,vec3(1.)));
 vec3 p=q*span+vec3(.000009*climate.w+biome*.163,0.,0.);
 return dot(w,vec3(textureLod(weatherField,p.zy+vec2(.18,.27),lod).r,
 textureLod(weatherField,p.xz+vec2(.57,.21),lod).r,
 textureLod(weatherField,p.xy+vec2(.09,.33),lod).r));
}
vec3 cloudscape(vec3 background,vec2 uv,float depthZ){
 float R=climate.x,H=climate.y;
 if(R<1.||climate.z<.001||H>166000.)return background;
 vec3 d=lens*reconstruct(uv,1.);
 float reach=depthZ*length(d);
 d=normalize(d);
 float b=(R+H)*d.y;
 float ceiling=3270.,bottom=1120.;
 float outer=b*b+(ceiling-H)*(2.*R+H+ceiling);
 if(outer<0.)return background;
 float nearT=max(0.,-b-sqrt(outer)),farT=min(reach,-b+sqrt(outer));
 float inner=b*b+(bottom-H)*(2.*R+H+bottom);
 if(inner>0.){
  if(H<=bottom)nearT=max(0.,-b+sqrt(inner));
  else if(b<0.)farT=min(farT,-b-sqrt(inner));
 }
 farT=min(farT,nearT+21500.);
 if(farT<=nearT||nearT>=360000.)return background;
 vec3 P=vec3(0.,R+H,0.);
 float dist=(nearT+farT)*.5;
 vec3 normal=normalize(P+dist*d);
 vec3 q=planetFrame*normal;
 float ndl=dot(normal,sunDir),day=smoothstep(-.12,.18,ndl);
 float lit=clamp(ndl,0.,1.);
 float lod=clamp(log2(max(1.,dist/210000.)),0.,3.);
 float synoptic=weatherBand(q,3.1,lod),wisps=weatherBand(q,11.9,lod+.2);
 float cells=weatherBand(q,41.7,lod+.6);
 float field=.52*synoptic+.32*wisps+.16*cells;
 float coastal=biome==0.?1.-smoothstep(12000.,97000.,length((q-vec3(0.,1.,0.))*R)):0.;
 float humid=clamp(climate.z*.92+.5*coastal,0.,1.);
 float sunLook=max(0.,dot(d,sunDir));
 float through=smoothstep(-.04,.31,lit);
 vec3 direct=mix(vec3(1.23,.60,.28),vec3(1.03,.986,.94),through);
 vec3 skyLight=vec3(.14,.222,.351)*(.052+day*.86);
 float airview=1.-exp(-max(0.,dist-800.)*(.000004+.000034*(1.-smoothstep(0.,5300.,H))));
 vec3 airColor=mix(vec3(.155,.241,.35),vec3(.068,.207,.481),smoothstep(2600.,28000.,H))*(.05+day);
 float lobe=.37*pow(sunLook,9.)+1.13*pow(sunLook,55.);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float trans=1.;
 vec3 accum=vec3(0.);
 // Integrate the same density field from either side. No upper/lower
 // plane change. Keep tangent rays long enough to see a continuous bank.
 float dt=(farT-nearT)/25.;
 vec3 drift=vec3(climate.w*6.,0.,climate.w*1.4);
 float cutoff=.642-.203*humid-.24*field;
 for(int j=0;j<25;j++){
  float t=nearT+(float(j)+.5+.73*(fract(.6180339*float(j)+jitter)-.5))*dt;
  float h=(H+t*d.y+t*t*dot(d.xz,d.xz)/max(1.,2.*R)-bottom)/(ceiling-bottom);
  float shape=smoothstep(0.,.15,h)*(1.-smoothstep(.41,1.,h));
  vec3 w=planetFrame*(P+d*t)+drift;
  vec3 p=w*.00049; p.xz=mat2(.8,.6,-.6,.8)*p.xz;
  float billow=cell(p+vec3(.21*p.y,0.,.09*p.y));
  float n=billow+.16*(noise3(9.6*p)-.53)+.075*(noise3(21.7*p)-.5);
  float mass=smoothstep(cutoff,cutoff+.226,n-.28*(1.-shape))*shape;
  if(mass<.004)continue;
  vec3 light=planetFrame*sunDir;
  float shade=smoothstep(cutoff,cutoff+.23,cell(p+vec3(.21*p.y,0.,.09*p.y)+light*.243)-.23*h);
  float beam=exp(-shade*2.73)*(1.-.3*mass);
  vec3 shadeCol=skyLight*(.41+h*.95);
  vec3 shine=direct*(.53+1.37*lit+lobe)*day*(.16*h+.9*beam);
  float delta=1.-exp(-mass*dt*.00265);
  accum+=trans*delta*(shadeCol+shine);trans*=1.-delta;
  if(trans<.009)break;
 }
 float opacity=1.-trans;
 vec3 fogged=mix(accum,airColor*opacity,.74*airview);
 float cirrus=smoothstep(.12,.63,.68*wisps+.52*synoptic)*smoothstep(1700.,6100.,H);
 float broad=smoothstep(.04,.46,field+.18*(humid-.42));
 float farMix=smoothstep(15000.,74500.,dist)*smoothstep(3100.,14000.,H);
 vec3 silver=(vec3(.096,.166,.261)+direct*(.23+lit*1.05)*(.72+field))*(.032+day);
 vec3 local=background*trans+fogged;
 local=mix(local,silver,.26*cirrus);
 vec3 high=mix(background,silver,clamp(broad*.86+.19*cirrus,0.,.965));
 float weight=(1.-smoothstep(24000.,128000.,H))*(1.-smoothstep(167000.,360000.,dist));
 return mix(background,mix(local,high,farMix),weight*smoothstep(0.,.24,climate.z));
}
