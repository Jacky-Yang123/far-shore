precision highp sampler3D;
precision highp sampler2DArray;
uniform sampler2DArray scanAlbedo,scanNormal,scanARM;
uniform sampler2D paintMap,seracMap,polarMap,largeScale,wetland;
uniform float inkPower;
#ifdef FINISH_TERRAIN
uniform vec2 coastLOD,streamFade;
#endif
uniform samplerCube roomCube;
uniform sampler2D workDepth;
uniform mat4 workVP;
uniform vec3 workPos;
uniform int workIndex;
uniform float roomEnv;
uniform vec3 roomOrigin,roomLow,roomHigh;
varying vec3 wPos,wNormal,tint,partCoord,partNormal;
varying vec2 texcoord;
varying float logD;
uniform vec3 planetTone;
uniform vec4 planetDisk;
uniform vec2 detailOrigin,localOffset;
uniform vec3 albedo,sunDir,solar,hemi,groundBounce,mistColor,zOffset;
uniform mat3 toShip;
uniform float metal,rough,alpha,clock,density,raininess,lightScale,biome,air,wet,gearLights,turbine,thermal,sunHeight;
uniform sampler2D baseMap,noiseMap,iceMap,shadowTex;
uniform sampler3D cabinLight,hullLight;
uniform vec4 pointPos[16],pointRgb[16],spotCone[16],roomState;
uniform mat4 lightVP,rangeVP;
uniform sampler2D rangeDepth;
uniform float rangeActive;
float horizonMask(vec3 p,vec3 norm){
 if(rangeActive<.001)return 1.;
 vec3 sampleP=p+norm*(2.4-1.7*max(0.,dot(norm,sunDir)));
 vec3 q=(rangeVP*vec4(sampleP,1.)).xyz*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>.5)return 1.;
 float f=0.;
 for(int j=0;j<4;j++){
  vec2 offset=vec2(float(j/2),float(j%2))-.5;
  f+=step(q.z-.00041,textureLod(rangeDepth,q.xy+offset/2048.,0.).r);
 }
 return mix(1.,.019+.24525*f,rangeActive*(1.-smoothstep(.4,.498,edge)));
}
const float PI=3.14159265;
float sat(float t){return clamp(t,0.,1.);}
float pow5(float x){float x2=x*x;return x2*x2*x;}
float hash(vec2 q){
 vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float valueNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float penumbra(vec3 P,vec3 n){
 float angle=1.-sat(dot(n,sunDir));
 vec4 uv=lightVP*vec4(P+n*(.00018+.00068*angle)*lightScale,1.);
 vec3 q=uv.xyz*.5+.5;
 float border=max(max(abs(q.x-.5),abs(q.y-.5)),abs(q.z-.5));
 if(border>.499)return 1.;
 vec2 side=vec2(textureSize(shadowTex,0));
 vec2 grid=q.xy*side-.5;
 vec2 origin=(floor(grid)+.5)/side,f=fract(grid);
 float sum=0.;
 // Separable tent reconstruction of comparison samples.
 for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){
  vec2 k=vec2(float(x),float(y));
  vec2 w=clamp(1.5-abs(k-f),0.,1.);
  float depth=textureLod(shadowTex,origin+k/side,0.).r;
  sum+=step(q.z-(.000085+.00038*angle),depth)*w.x*w.y;
 }
 return mix(sum*.25,1.,smoothstep(.44,.499,border));
}
// Height derivatives expressed in the tangent plane, without requiring mesh tangents.
vec3 relief(vec3 n,vec3 p,float h,float strength){
 vec3 x=dFdx(p),y=dFdy(p);
 vec3 i=cross(y,n),j=cross(n,x);
 float det=dot(x,i);
 vec3 d=sign(det)*(dFdx(h)*i+dFdy(h)*j);
 return normalize(n-strength*d/max(abs(det),.0000001));
}
vec2 projectFace(vec3 p,vec3 n){
 vec3 a=abs(n);
 return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;
}
vec3 mapNormal(vec3 n,vec3 p,vec2 q,vec3 m,float power){
 vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),s=cross(n,a);
 vec2 x=dFdx(q),y=dFdy(q);
 vec3 t=r*x.x+s*y.x,bit=r*x.y+s*y.y;
 float f=inversesqrt(max(1.e-22,max(dot(t,t),dot(bit,bit))));
 return normalize(n*max(.33,2.*m.z-1.)+(t*(2.*m.x-1.)+bit*(2.*m.y-1.))*power*f);
}
vec3 rollDisp(vec3 p){return vec3(texture2D(noiseMap,p.zx*.0014+p.y*.0007).r,texture2D(noiseMap,p.xy*.00091-p.z*.0006).r,texture2D(noiseMap,p.zy*.00082).r);}
float deckShadow(vec3 p,vec3 normal){
 vec4 v=workVP*vec4(p+normal*.0022,1.);
 vec3 q=v.xyz/max(.001,v.w)*.5+.5;
 float b=max(abs(q.x-.5),abs(q.y-.5));
 if(b>.499||q.z>1.||v.w<=0.)return .38;
 float bias=.000034+.000058*clamp(1.-dot(normal,normalize(workPos-p)),0.,1.);
 float radius=.00109;
 float vis=0.;
 vec2 d=vec2(.73,.68);
 for(int k=0;k<13;k++){
  d=mat2(-.73737,.67549,-.67549,-.73737)*d;
  vis+=step(q.z-bias,textureLod(workDepth,q.xy+sqrt(float(k)*.15)*d*radius,0.).r);
 }
 return mix(.035+.965*vis/13.,.38,smoothstep(.4,.499,b));
}
vec3 roomReflection(vec3 pos,vec3 ray,float r){
 vec3 v=clamp(pos,roomLow+.013,roomHigh-.013);
 vec3 hit=(mix(roomLow,roomHigh,step(vec3(0),ray))-v)/(sign(ray+.000001)*max(vec3(.00001),abs(ray)));
 vec3 ref=v+ray*min(hit.x,min(hit.y,hit.z))-roomOrigin;
 return min(vec3(10.),textureLod(roomCube,ref,r*7.7).rgb)*roomEnv;
}
vec3 fresnel(float x,vec3 f0){return f0+(1.-f0)*pow5(1.-x);}
// Cook-Torrance, Trowbridge-Reitz distribution, height-correlated Smith masking,
// diffuse retroreflection and a thin dielectric top coat.
vec3 shade(vec3 N,vec3 V,vec3 L,vec3 base,float R,float M,float coat,float sourceSize){
 float nl=sat(dot(N,L)),nv=max(.001,dot(N,V));
 vec3 h=normalize(L+V);
 float nh=sat(dot(N,h)),lh=sat(dot(L,h));
 float a=min(1.,R*R+sourceSize),a2=a*a;
 float denom=nh*nh*(a2-1.)+1.;
 float D=a2/(PI*denom*denom+.0000001);
 float G=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 vec3 f0=mix(vec3(.043),base,M);
 vec3 F=fresnel(lh,f0);
 float grazing=2.*R*lh*lh-.5;
 float diffuse=(1.+grazing*pow5(1.-nl))*(1.+grazing*pow5(1.-nv))/PI;
 vec3 spec=D*G*F*(1.+f0*(.27*R));
 float aC=.008+sourceSize,bc=nh*nh*(aC-1.)+1.;
 float clear=coat*aC*(.04+.96*pow5(1.-lh))/(4.*PI*bc*bc*max(.09,nl*nv));
 return nl*((1.-F)*(1.-M)*base*diffuse+spec+clear);
}
vec3 panelReflection(vec3 p,vec3 R,float r,float lit){
 float deckY=floor((p.y-5.88)*.2)*5.+6.;
 vec3 reflection=vec3(.0);
 if(R.y>.03){
  vec2 pt=p.xz+R.xz*max(.1,deckY+3.18-p.y)/R.y;
  float d=min(abs(abs(pt.x)-1.36),abs(abs(pt.x)-12.7));
  float l=abs(mod(pt.y+62.43+2.43,4.86)-2.43);
  float w=.055+r*r*3.1;
  float stripe=exp(-d*d/(w*w))*(1.-smoothstep(1.78,2.48,l));
  vec3 hue=deckY==11.?vec3(1.,.81,.51):vec3(.56,.78,1.);
  reflection+=hue*(.06+stripe*2.6/(1.+w*5.))*lit;
 }
 return reflection;
}
void main(){
 #ifdef FINISH_TERRAIN
 if(streamFade.x<1.){
  float seed=fract(17.235*fract(dot(gl_FragCoord.xy,vec2(.413,.147))));
  if((seed<streamFade.x)==(streamFade.y>.5))discard;
 }
 if(coastLOD.x>0.&&coastLOD.x<1.){
  float coverageNoise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if((coverageNoise<coastLOD.x)==(coastLOD.y>.5))discard;
 }
 #endif
 gl_FragDepth=log2(max(.0001,logD))/20.9315693;
 vec3 P=wPos,sp=toShip*P;
 vec3 N=normalize(wNormal),Ng=N;
 if(!gl_FrontFacing)N=-N;
 vec3 eye=cameraPosition-P,V=normalize(eye);
 float dist=length(eye);
 vec3 base=albedo*tint;
 float R=rough,M=metal,coat=.0;
 float cavity=1.;
 vec3 emission=vec3(0.);
 float interior=(1.-smoothstep(15.2,16.14,abs(sp.x)))*smoothstep(-110.55,-109.3,sp.z)*(1.-smoothstep(-60.4,-59.4,sp.z))*smoothstep(5.58,6.,sp.y)*(1.-smoothstep(19.8,20.32,sp.y));
 float bay=smoothstep(-61.,-60.,sp.z)*(1.-smoothstep(28.1,28.5,sp.z))*smoothstep(10.75,11.,sp.y)*(1.-smoothstep(19.56,19.94,sp.y));
 bay*=sp.z< -48.25?1.-smoothstep(2.05,2.26,abs(sp.x+9.)):1.-smoothstep(12.1,12.36,abs(sp.x));
 interior=max(interior,bay);
 float inShip=step(abs(sp.x),64.)*step(abs(sp.z),197.)*step(-1.,sp.y)*step(sp.y,54.);
 vec3 localN=toShip*N;
 vec2 meters=projectFace(partCoord,partNormal);
 vec3 vv=abs(partNormal);
 float offset=vv.y>max(vv.x,vv.z)?partCoord.y:vv.x>vv.z?partCoord.x:partCoord.z;
 meters+=vec2(offset*.072,offset*.035);
 #if defined(FINISH_ARMOR) || defined(FINISH_WORKS) || defined(FINISH_FLOOR) || defined(FINISH_CERAMIC)
  float tile=11.78;
  #ifdef FINISH_WORKS
   tile=5.5;
  #elif defined(FINISH_FLOOR)
   tile=2.14;
  #elif defined(FINISH_CERAMIC)
   tile=mix(6.8,2.86,interior);
  #endif
  vec2 uv=meters/tile;
  vec2 cell=floor(uv);
  vec2 coord=vec2(uv.x,uv.y+mod(cell.x,2.)*.5);
  vec3 raw=textureGrad(baseMap,coord,dFdx(uv),dFdy(uv)).rgb;
  float h=dot(raw,vec3(.26,.61,.13));
  float l=texture2D(baseMap,uv*.187+vec2(.237,.617)).g;
  float weather=valueNoise(meters*vec2(1.45,.138));
  float grain=hash(floor(meters*760.));
  float wear=(grain-.5)*(1.-smoothstep(4.,19.,dist));
  float streaks=valueNoise(meters*vec2(113.,.8)+weather);
  float abrasion=smoothstep(.77,.91,streaks+.12*wear+.13*weather);
  float edge=1.-smoothstep(.002,.031,min(min(fract(coord.x),1.-fract(coord.x)),min(fract(coord.y),1.-fract(coord.y))));
  float tear=valueNoise(meters*vec2(22.,3.21)+.94*weather);
  float flakes=valueNoise(meters*vec2(132.,73.)-.2*tear+streaks);
  float chips=smoothstep(.87,.975,(.3*abrasion+.44*tear+.46*flakes+.28*wear)*(.27+edge));
  #ifdef FINISH_CERAMIC
   chips*=.48;
  #endif
  float large=valueNoise(meters*vec2(.67,.089));
  float grime=(1.-smoothstep(.17,.45,h))*(.3+.7*large);
  cavity*=1.-.42*grime;
  base*=1.-.13*streaks*large-.24*grime;
  #if defined(FINISH_FLOOR) || defined(FINISH_WORKS)
   base*=pow(max(raw,vec3(.006)),vec3(2.08))*1.74;
   R=clamp(R+.26*(.32-h)-.14*abrasion,.18,.72);
   N=relief(N,P,h+.042*wear,tile*.0025);
  #else
   base*=pow(max(raw,vec3(.006)),vec3(2.21))*1.49;
   base*=.62+.27*l+.19*weather-.12*abrasion+.055*wear;
   base*=vec3(.958,.967,.983)+vec3(.086,.043,.019)*large;
   #ifdef FINISH_ARMOR
    float laminate=texture2D(paintMap,meters*.47).r;
    base*=.79+.57*laminate;
    float burn=smoothstep(5.,36.,sp.y)*smoothstep(42.,121.,sp.z)*(.26*tear+.62*large);
    base*=1.-burn*vec3(.24,.29,.32);
   #endif
   base=mix(base,vec3(.14,.148,.148),chips*.8);
   M=mix(M,.82,chips);
   R=clamp(R+.37*(.67-h)-.15*streaks-.18*raininess+.086*weather,.18,.88);
   N=relief(N,P,h+.014*wear+.031*chips,tile*.00083);
   coat=.14+raininess*.48;
  #endif
 #elif defined(FINISH_TRANSFER)
  vec4 t=texture2D(baseMap,texcoord);
  if(t.a<.13)discard;
  base*=pow(t.rgb,vec3(2.16));
  emission+=base*inkPower;
  R=.51;
 #elif defined(FINISH_FABRIC) || defined(FINISH_BAG)
  #ifdef FINISH_BAG
   vec2 fuv=texcoord;
  #else
   vec2 fuv=texcoord*vec2(.68,.83);
  #endif
  vec3 txt=texture2D(baseMap,fuv).rgb;
  base*=txt*txt;
  vec3 st=vec3(fuv*1.7,1.);
  N=mapNormal(N,P,fuv,texture(scanNormal,st).rgb,.43);
  #ifdef FINISH_BAG
   N=relief(N,P,txt.g,.012);
  #else
   N=relief(N,P,txt.g,.00093);
  #endif
  base*=.56+.56*texture(scanARM,st).r;
 #elif defined(FINISH_EQUIPMENT) || defined(FINISH_PLENUM) || defined(FINISH_TILE) || defined(FINISH_FOIL)
  vec2 uv=texcoord;
  #ifdef FINISH_PLENUM
   uv=meters/vec2(6.18,6.18);
  #elif defined(FINISH_TILE)
   uv=meters/vec2(5.18,4.3);
  #elif defined(FINISH_FOIL)
   uv=meters/vec2(1.29,1.49);
  #endif
  vec3 detail=texture2D(baseMap,uv).rgb;
  float g=dot(detail,vec3(.2126,.7152,.0722));
  float rib=length(fwidth(g))*2.;
  #ifdef FINISH_FOIL
   base*=detail*detail*1.28;
   N=relief(N,P,g,.047);
   R=.51-.3*g+.18*rib;
  #else
   #ifdef FINISH_TILE
    base*=detail*detail*2.83;
    N=relief(N,P,g,.022);
    R=.85-.34*g;
   #else
    base*=pow(detail,vec3(1.85))*1.57;
    M=mix(.27,.87,smoothstep(.14,.56,g));
    R=.56-.38*g+.08*rib;
    #ifdef FINISH_PLENUM
     N=relief(N,P,g,.028);
    #else
     N=relief(N,P,g,.0012);
    #endif
   #endif
   cavity*=.31+.69*smoothstep(.012,.22,g);
  #endif
 #elif defined(FINISH_TERRAIN) || defined(FINISH_STONE)
  interior=0.;inShip=0.;
  vec3 g=P+zOffset;
  bool frost=biome==1.||biome==10.||biome==13.||biome==12.;
  bool grass=biome==0.||biome==16.||biome==3.||biome==19.;
  // Texture scale is in metres. Keep photometric normals in linear space.
  const float topLayers[20]=float[20](14.,16.,9.,13.,11.,10.,15.,12.,17.,9.,5.,8.,16.,16.,12.,8.,14.,10.,8.,13.);
  const float deepLayers[20]=float[20](7.,5.,8.,7.,12.,7.,7.,11.,11.,15.,16.,10.,5.,5.,6.,7.,13.,7.,10.,14.);
  const float widths[20]=float[20](8.,2.6,4.,11.,3.,7.,5.,3.,2.6,3.,17.,6.,2.6,3.,5.,3.1,10.,6.,3.,9.);
  int bi=clamp(int(biome),0,19);
  float A=topLayers[bi],B=deepLayers[bi],C=(bi==4||bi==5||bi==8||bi==14||bi==18||frost)?6.:7.;
  if(bi==6||bi==9)C=15.;
  vec3 weights=pow(max(abs(N),.0001),vec3(5.));
  weights/=dot(weights,vec3(1.));
  vec2 q=g.xz+vec2(.21,.18)*g.y;
  vec3 a=texture2D(noiseMap,q*.0016+vec2(.207,.875)).rgb;
  vec3 b=texture2D(noiseMap,q*.013).rgb;
  float slump=smoothstep(.14,.6,1.-abs(N.y)+.21*(b.x-.4));
  float bed=smoothstep(.32,.77,a.x*.47+b.x*.56+.12*slump);
  float closeSlope=slump*(1.-smoothstep(3.5,26.,dist));
  vec2 preciseXZ=P.xz+localOffset;
  vec2 uv=preciseXZ/widths[bi]+fract(detailOrigin/widths[bi])+g.y*.032;
  mat2 axisUV=mat2(.69,.724,-.724,.69);
  float macroWidth=grass?24.:frost?17.:10.;
  vec2 u2=axisUV*(preciseXZ+vec2(.21,.18)*g.y)/macroWidth+fract(axisUV*detailOrigin/macroWidth)+.391;
  vec3 st1=vec3(uv,A),st2=vec3(u2,B);
  vec3 d1=texture(scanAlbedo,st1).rgb,d2=texture(scanAlbedo,st2).rgb;
  vec3 arm=mix(texture(scanARM,st1).rgb,texture(scanARM,st2).rgb,bed);
  vec3 n1=mapNormal(N,P,uv,texture(scanNormal,st1).rgb,1.14);
  vec3 n2=mapNormal(N,P,u2,texture(scanNormal,st2).rgb,1.19);
  float scale1=max(.092,textureLod(scanAlbedo,vec3(0.,0.,A),10.).g);
  float scale2=max(.092,textureLod(scanAlbedo,vec3(0.,0.,B),10.).g);
  vec3 reg=mix(d1/scale1,d2/scale2,bed);
  float h0=dot(reg,vec3(.224,.68,.096));
  vec3 stone=vec3(1.);
  vec3 prism=N;
  vec3 t=g/(grass?34.:27.)+a.r*.17+rollDisp(g)*.16;
  #if defined(FINISH_STONE) && !defined(BEDROCK)
   slump=1.;
   t=g/3.4;
   t*=1.57;
   if(bi==1||bi==10||bi==12||bi==13)C=6.;
  #endif
  vec3 roll=vec3(texture2D(noiseMap,(g.xz+g.y*.28)*.00094).r);
  vec3 sx=vec3(t.zy,C),sy=vec3(t.xz,C),sz=vec3(t.xy,C);
  vec3 wall=texture(scanAlbedo,sx).rgb*weights.x+texture(scanAlbedo,sy).rgb*weights.y+texture(scanAlbedo,sz).rgb*weights.z;
  float balance=max(.091,textureLod(scanAlbedo,vec3(0.,0.,C),10.).g);
  vec3 wx=mapNormal(N,P,t.zy,texture(scanNormal,sx).rgb,1.23);
  vec3 wy=mapNormal(N,P,t.xz,texture(scanNormal,sy).rgb,1.23);
  vec3 wz=mapNormal(N,P,t.xy,texture(scanNormal,sz).rgb,1.23);
  prism=normalize(wx*weights.x+wy*weights.y+wz*weights.z);
  stone=wall/balance;
  float broad=.71+roll.x*.41+.22*b.x;
  vec3 rockTone=mix(vec3(stone.g),stone,.27);
  vec3 soilTone=mix(vec3(h0),reg,grass?.61:.19);
  base*=broad*clamp(pow(max(vec3(.05),mix(soilTone,rockTone,slump)),vec3(1.62)),.12,2.9);
  cavity*=mix(.35+.65*arm.r,.66+.34*min(stone.g,1.),slump);
  R=mix(.32+.61*arm.g,.71,slump);
  if(frost){
   vec3 z=g/192.+vec3(.069,.054,.073)*(a.r-.5)+.014*(b.r-.5);
   z.y+=.061*sin(.019*(g.z+.42*g.x)+roll.x);
   vec3 top=texture2D(iceMap,q/45.+.09*a.x).rgb;
   vec3 ice=texture2D(seracMap,z.zy).rgb*weights.x+texture2D(seracMap,z.xy+vec2(.14,.39)).rgb*weights.z+texture2D(iceMap,z.xz*.73).rgb*weights.y;
   float snow=smoothstep(.26,.71,(.48*a.r+.35*b.r+.4*h0-.17)-.49*slump+(bi==13?.27:bi==10?-.17:0.));
   vec3 strata=mix(top,ice,smoothstep(.01,.53,slump));
   // The large glacier photograph supplies the broad ice bands only.
   strata=mix(strata,vec3(.55,.66,.74)+.12*(strata-.55),.53*closeSlope);
   vec3 color=vec3(.792,.99,1.04)*pow(max(vec3(.001),strata),vec3(2.09));
   color=mix(color,vec3(.36,.43,.49)*mix(h0,stone.g,slump),.15+smoothstep(.65,.98,roll.x)*.25);
   color*=clamp(.13+.74*mix(h0,stone.g,slump),.29,1.39)*broad;
   #if defined(FINISH_STONE) && !defined(BEDROCK)
    color=mix(color,base,.33);
   #endif
   base=mix(color,base*vec3(.96,1.,1.13),snow*.91);
   float fault=pow(strata.g,1.84);
   N=relief(N,P,fault,(.042+.45*slump)*(1.-.81*closeSlope));
   R=.43+.33*snow+.16*slump;
   coat=.032*(1.-snow);
   cavity*=.59+.55*fault;
  }else{
   float vein=fract(g.y*.025+.34*a.r+.047*b.r+.21*sin(g.z*.0027+g.x*.003));
   float striation=.82+.16*smoothstep(.02,.095,vein)+.076*cos(vein*17.);
   base*=mix(1.,striation,slump);
   if(bi==6){
    float v=abs(valueNoise(q*.0055+.08*a.r)+.11*b.r-.518);
    emission+=vec3(4.91,.385,.014)*(1.-smoothstep(.003,.019,v))*smoothstep(.05,.59,slump)*smoothstep(.19,.68,a.x);
    emission+=vec3(.81,.11,.007)*(1.-smoothstep(.014,.061,v))*slump*smoothstep(.19,.48,a.x);
   }
   if(bi==8){
    float ripple=sin(q.x*11.2+1.81*sin(q.y*2.02)+b.x*2.+4.*a.r);
    N=relief(N,P,ripple,.012);
   }
   if(bi==7)base+=vec3(.18,.179,.152)*smoothstep(.64,.9,a.x);
   if(bi==9){R=mix(R,.16,bed);coat=.24*bed;}
  }
  vec3 perturbed=normalize(mix(mix(n1,n2,bed),prism,slump));
  N=normalize(N+(perturbed-Ng)*(.94-.39*smoothstep(93.,720.,dist)));
  N=relief(N,P,mix(h0,stone.g,slump),(.008+.066*slump)*(1.-.76*closeSlope));
  // Centimetre fractures and grains on steep faces. Independent plane
  // projections avoid stretching photo detail across the cliff lip.
  if(dist<27.&&slump>.001){
   vec3 f=vec3(preciseXZ.x,g.y,preciseXZ.y)*.61;
   f.y+=g.x*.074-g.z*.098;
   vec3 px=vec3(f.zy,C),py=vec3(f.xz,C),pz=vec3(f.xy,C);
   float grain=(texture(scanAlbedo,px).g*weights.x+texture(scanAlbedo,py).g*weights.y+texture(scanAlbedo,pz).g*weights.z)/balance;
   vec3 crack=mapNormal(Ng,P,px.xy,texture(scanNormal,px).rgb,.72)*weights.x
             +mapNormal(Ng,P,py.xy,texture(scanNormal,py).rgb,.72)*weights.y
             +mapNormal(Ng,P,pz.xy,texture(scanNormal,pz).rgb,.72)*weights.z;
   float frostline=texture(scanAlbedo,vec3((f.xy+f.zy*vec2(.773,.17))*.76,16.)).g;
   float frostRef=max(.16,textureLod(scanAlbedo,vec3(0.,0.,16.),10.).g);
   float pores=frost?frostline/frostRef:grain;
   float feature=clamp(.12+.47*grain+.41*pores,.29,1.63);
   base*=mix(1.,feature,closeSlope);
   cavity*=mix(1.,.53+.47*min(grain,1.),closeSlope);
   N=normalize(N+closeSlope*(crack-Ng));
   N=relief(N,P,pores,.0028*closeSlope);
   R=mix(R,clamp((frost?.28:.55)+.18*feature+.17*abs(grain-1.),.26,.94),closeSlope);
  }
  #ifdef FINISH_TERRAIN
   // Replace repeating metre-scale scans with kilometres of nonperiodic relief.
   if(dist>195.){
    vec2 landPos=g.xz+vec2(.33,.224)*g.y;
    float k0=valueNoise(landPos*.000054+biome*45.8);
    float k1=valueNoise(landPos*.000261+6.4*k0);
    float k2=valueNoise(landPos*.00151+2.3*k1+.41*k0);
    float k3=valueNoise(landPos*.00694+1.06*k2);
    float depthScale=k0*.51+k1*.31+.142*k2+.038*k3;
    vec2 coord=landPos*.000129+vec2(.31*k0+.11*k1,.71*k0-.081*k1)+.013*k2;
    vec2 st=mat2(.921,.393,-.393,.921)*(landPos*.000024)+.14*k0;
    vec3 macroTer=texture2D(largeScale,coord).rgb;
    vec3 distant;
    if(frost){
     vec3 fault=texture2D(seracMap,coord).rgb;
     vec3 seaIce=texture2D(polarMap,st*.69+.012*k1).rgb;
     vec3 shelf=mix(fault,seaIce,smoothstep(.16,.85,depthScale-.21*slump));
     float stress=abs(k1-.538+.091*k2);
     vec3 snow=vec3(.69,.759,.808);
     distant=mix(pow(shelf,vec3(2.27)),snow,.51*smoothstep(.23,.77,k2-.36*slump));
     distant*=.27+1.19*depthScale+.165*k3;
     distant*=.66+.34*smoothstep(.001,.029,stress);
     distant*=mix(vec3(1.),vec3(.56,.842,.94),slump);
     distant=mix(distant,seaIce*seaIce*vec3(.81,1.11,1.29),smoothstep(2300.,8700.,dist)*.51);
    }else if(grass){
     vec3 vegetation=texture2D(wetland,coord*.73).rgb;
     vec3 flow=texture2D(wetland,st*2.05).rgb;
     distant=mix(vegetation*vegetation,flow*flow,smoothstep(.15,.81,k1))*(.66+.78*k2);
     distant=mix(distant,tint*(.43+macroTer.g*.79),slump*.86);
     distant=mix(distant,tint*(.32+.9*k2+.53*macroTer.g),.68);
     distant=mix(distant,vec3(.16,.147,.129)*(.3+.9*k2),slump*.7);
    }else{
     float mineral=texture2D(largeScale,st*1.73).g;
     distant=tint*pow(max(.21,macroTer.g*1.13+mineral*.69),2.04)*(.47+.83*depthScale+.28*k2);
     distant*=1.-.43*slump;
     if(bi==8)distant*=.79+.34*sin(landPos.y*.018+2.3*k2+33.*k0);
    }
    float farWeight=smoothstep(200.,1470.,dist);
    base=mix(base,distant,farWeight);
    R=mix(R,.814,farWeight);
    N=normalize(mix(N,Ng,farWeight*.904));
    N=relief(N,P,distant.g,farWeight*mix(6.,110.,smoothstep(2800.,21000.,dist)));
    cavity=mix(cavity,1.,farWeight);
   }
  #endif
  #ifdef FINISH_TERRAIN
   if(grass){
    float turf=smoothstep(.36,.94,Ng.y)*(1.-smoothstep(115.,570.,dist));
    float detail=texture2D(noiseMap,preciseXZ*.074).r;
    float micro=texture2D(noiseMap,preciseXZ*.48).r;
    base*=.73+.71*micro;
    base=mix(base,tint*(.16+.62*h0+.56*detail+.57*micro),turf*.87);
    R=mix(R,.88,turf);
   }
  #endif
  // Dense optical contact for shallow depressions between chips.
  cavity*=.59+.41*smoothstep(.29,1.01,mix(h0,stone.g,slump));
  #if defined(FINISH_STONE) && !defined(BEDROCK)
   cavity*=.45+.55*smoothstep(-.13,.34,texcoord.y);
  #endif
 #elif defined(FINISH_APRON)
  inShip=0.;interior=0.;
  vec2 pt=P.xz+zOffset.xz;
  vec2 uv=pt/12.8;
  vec3 t=texture(scanAlbedo,vec3(uv,4.)).rgb;
  vec3 arm=texture(scanARM,vec3(uv,4.)).rgb;
  vec3 nm=texture(scanNormal,vec3(uv,4.)).rgb;
  vec2 b=pt/19.81+.71;
  vec3 c=texture2D(baseMap,b).rgb;
  vec2 local=abs(fract(uv)-.5);
  float seam=smoothstep(.496,.499,max(local.x,local.y));
  float grit=texture2D(noiseMap,pt*.043).r;
  float wetness=smoothstep(.23,.61,grit+.23*texture2D(noiseMap,pt*.002).r);
  base*=pow(t*1.26+c*.38,vec3(2.03))*(1.-seam*.73)*(.84-.39*wetness);
  N=mapNormal(N,P,uv,nm,.73-.5*wetness);
  N=relief(N,P,c.r*.38+grit-seam*.14,.018);
  R=.125+arm.g*.4*(1.-wetness);
  coat=.69*wetness;
  cavity*=.71+.29*arm.r;
 #elif defined(FINISH_HANGAR) || defined(FINISH_CEMENT)
  interior=0.;inShip=0.;
  vec2 uv=abs(N.y)>.71?P.xz+zOffset.xz:vec2(abs(N.x)>.69?P.z+zOffset.z:P.x+zOffset.x,P.y+zOffset.y);
  #ifdef FINISH_CEMENT
   uv=uv*.15;
  #else
   uv=uv/16.2;
  #endif
  vec3 cladding=texture2D(baseMap,uv).rgb;
  base*=pow(cladding,vec3(2.08))*1.36;
  R=clamp(.64-.27*cladding.g-.19*raininess,.21,.74);
  N=relief(N,P,cladding.g,.079);
  cavity*=smoothstep(.017,.34,cladding.g)*.49+.51;
 #elif defined(FINISH_WATER)
  inShip=0.;interior=0.;
  vec2 st=(P.xz+zOffset.xz)*.002;
  float wave=texture2D(baseMap,st+clock*.002).r+.29*texture2D(baseMap,st*4.6-clock*.004).r;
  N=relief(N,P,wave,1.34);
  R=.098;M=.09;coat=.86;
 #elif defined(FINISH_GLASS)
  R=.115;coat=.75;
 #elif defined(FINISH_TEXTILE) || defined(FINISH_CLOTH) || defined(FINISH_WOOD) || defined(FINISH_PATINA)
  float layer=0.;
  vec2 uv=meters*3.85;
  #ifdef FINISH_CLOTH
   layer=1.;uv=meters*2.83;
  #elif defined(FINISH_WOOD)
   layer=3.;uv=meters.yx*vec2(.55,1.48);
  #elif defined(FINISH_PATINA)
   layer=2.;uv=meters*.081;
  #endif
  vec3 fetch=vec3(uv,layer);
  vec3 al=texture(scanAlbedo,fetch).rgb,nrm=texture(scanNormal,fetch).rgb,arm=texture(scanARM,fetch).rgb;
  float luminance=dot(al,vec3(.3,.5,.2));
  N=mapNormal(N,P,uv,nrm,.74);
  cavity*=.45+.55*arm.r;
  #if defined(FINISH_WOOD)
   base*=al*al*2.18;
   R=.31+.27*arm.g;coat=.28;
  #elif defined(FINISH_PATINA)
   base*=.62+.96*luminance;
   base=mix(base*vec3(.48,.37,.33),base,smoothstep(.08,.33,luminance));
   M=.43+.28*arm.b;
   R=.28+.34*arm.g;
  #else
   float wr=valueNoise(meters*vec2(14.8,43.));
   base*=clamp(.37+luminance*2.21,.45,1.46)*(.88+.23*wr);
   float f=sin(meters.x*4430.)*sin(meters.y*4120.)*(1.-smoothstep(.12,.53,dist));
   float cut=valueNoise(meters*vec2(47.,317.)+wr*.13);
   float torn=smoothstep(.89,1.035,cut+.27*wr)*smoothstep(.83,.99,valueNoise(meters*18.));
   N=relief(N,P,f*.062+wr*.29+torn*.77,.00089);
   base=mix(base,vec3(.23,.181,.118),torn*.45);
   R=mix(R,arm.g,.33);
   #ifdef FINISH_TEXTILE
    coat=.24;
   #endif
  #endif
 #else
  vec3 sampleCol=texture2D(baseMap,texcoord).rgb;
  base*=sampleCol;
  #ifdef FINISH_BASE
   float anisotropic=valueNoise(meters*vec2(4.,130.));
   vec2 coatUV=meters*1.58;
   float patina=texture2D(paintMap,coatUV).r;
   float oxidation=texture2D(paintMap,meters*.27+vec2(.06,.237)).g;
   float variance=dot(abs(fwidth(N)),vec3(.333))/max(.000001,length(fwidth(P)));
   float edge=smoothstep(.5,9.,variance);
   float dust=valueNoise(meters*47.+vec2(anisotropic,.35));
   float pock=smoothstep(.45,.61,patina+.09*dust+.12*edge);
   float micro=valueNoise(meters*vec2(871.,515.));
   float scuff=smoothstep(.948,1.064,(dust*.5+micro*.39)*edge+.389*pock+.09*anisotropic);
   scuff*=.89-.74*smoothstep(2.,14.,dist);
   float exposed=scuff*smoothstep(.12,.31,M)*(1.-smoothstep(.68,.95,M));
   base*=.52+patina*1.26+oxidation*.41;
   base=mix(base,vec3(.31,.303,.27),exposed*.58);
   M=mix(M,.84,exposed);
   N=relief(N,P,patina*.42+anisotropic*.02-scuff*.032,.00094);
   R+=.117*(anisotropic-.45)+.38*(patina-.32)-exposed*.135;
   R-=raininess*.123*(1.-interior);
   base*=.905+.1*anisotropic;
   coat=.14*raininess;
  #endif
 #endif
 R=clamp(R,.077,.98);
 // Broad specular highlights on thin machined edges stay stable at distance.
 float normalVariance=dot(fwidth(N),fwidth(N));
 R=min(.99,sqrt(R*R+min(.067,.13*normalVariance)));
 float ao=1.,lit=1.;
 if(sp.y<10.98&&sp.z<-74.)lit=roomState.x;
 if(sp.y>=10.98&&sp.y<15.98)lit=sp.x<5.91?roomState.y:roomState.z;
 if(sp.y>15.98)lit=roomState.w;
 vec3 direct=vec3(0.);
 float shadow=penumbra(P,Ng)*horizonMask(P,Ng);
 vec3 Rv=reflect(-V,N);
 float ndv=max(dot(N,V),.0001);
 vec3 env=mix(groundBounce,hemi,sat(.53+.46*N.y));
 vec3 ambient=env*.48+vec3(.018,.022,.03);
 #if defined(FINISH_TERRAIN) || defined(FINISH_STONE)
  ambient*=mix(vec3(.82,.91,1.06),vec3(.8,.84,.87),sat(air));
 #endif
 vec3 skyRefl=mix(groundBounce,hemi,smoothstep(-.4,.62,Rv.y))*.55;
 skyRefl+=solar*(.015+.29*pow(max(0.,dot(sunDir,Rv)),16.))*shadow;
 if(inShip>.5){
  vec4 plate=texture(hullLight,(sp+localN*1.47+vec3(64.8,3.,144.))/vec3(129.6,60.,348.));
  ao=.19+.81*plate.a;
  ambient=ambient*ao+plate.rgb*plate.rgb*(.09+hemi*.62);
  skyRefl*=ao;
  if(interior<.1){
   ambient+=vec3(.008,.012,.018)*ao;
   float hx=abs(sp.x);
   float along=194.-sp.z;
   float inner=length(vec2(hx-10.,sp.y-19.));
   float outer=length(vec2(hx-32.,sp.y-20.));
   float falloff=min(inner+abs(along)*.59,outer+abs(along-6.)*.59);
   vec3 plumeLight=vec3(.13,.46,1.)*turbine*exp(-.118*max(0.,falloff-4.));
   ambient+=plumeLight*1.3;
   skyRefl+=plumeLight*2.3;
   float horizon=pow(1.-abs(N.y),3.);
   ambient+=.048*hemi*ao*horizon;
   skyRefl+=.14*hemi*ao*pow(1.-abs(Rv.y),7.)*sat(air);
   float angle=dot(N,planetDisk.xyz);
   float irradiance=.16+.64*sat(.4+.73*angle);
   float cap=dot(Rv,planetDisk.xyz)-planetDisk.w;
   float mirror=smoothstep(-.32-R*.6,.016+R*.66,cap);
   ambient+=planetTone*irradiance*ao*.67;
   skyRefl+=planetTone*mirror*(.49+ao)*(.82+.53*pow(1.-abs(angle),2.));
  }
  if(interior>.001){
   vec3 uv=(sp+localN*.48+vec3(17.6,-4.4,112.))/vec3(35.2,17.6,142.4);
   vec4 probe=texture(cabinLight,uv);
   lit=mix(lit,1.,bay);
   vec3 irr=2.*probe.rgb*probe.rgb;
   vec3 bounce=(irr*.92+vec3(.014,.018,.024))*lit;
   ambient=mix(ambient,bounce+env*probe.a*.91,interior);
   vec3 lineLights=panelReflection(sp,toShip*Rv,R,lit)*(1.-bay);
   vec3 room=roomReflection(sp,toShip*Rv,R);
   skyRefl=mix(skyRefl,bounce*.45+lineLights*(1.-roomEnv*.51)+skyRefl*probe.a*.71+room*(1.47-.61*R)*lit,interior);
   float daylight=clamp((1.-smoothstep(-109.8,-98.,sp.z))*smoothstep(15.8,16.4,sp.y)*(1.-smoothstep(7.2,8.3,abs(sp.x))),0.,1.);
   ambient+=daylight*hemi*vec3(.124,.165,.193)*sat(.56-.42*localN.z);
   ambient*=vec3(.976,.968,.944);
   ao=mix(ao,.82,interior);
  }
 }
 vec3 F=fresnel(ndv,mix(vec3(.043),base,M));
 vec3 col=(1.-M)*base*ambient+skyRefl*mix(F,vec3(.037),R*.37)*(.97-.46*R);
 col+=shade(N,V,sunDir,base,R,M,coat,.0024)*solar*shadow;
 float dShadow=1.;
 if(interior>.001&&workIndex>=0){
  dShadow=deckShadow(P,Ng);
  col*=mix(1.,.73+.27*dShadow,interior);
 }
 for(int i=0;i<16;i++){
  vec4 light=pointPos[i];
  vec3 delta=light.xyz-P;
  float d2=dot(delta,delta);
  if(d2>=light.w*light.w)continue;
  float d=sqrt(max(.0001,d2));
  vec3 L=delta/d;
  vec4 cone=spotCone[i];
  float att=1.-pow(d/light.w,4.);
  att*=att;
  if(cone.w>-.5)att*=smoothstep(cone.w,mix(cone.w,1.,.52),dot(-L,cone.xyz));
  float decay=pointRgb[i].w;
  if(decay<0.){
   if(att<=0.||interior>.99)continue;
   int slot=int(-decay)-2;
   att*=(1.-interior)*(1.-interior)*bayLight(slot,P,Ng,max(0.,dot(Ng,L)));
   decay=2.;
  }
  att/=max(.32,pow(d,decay));
  if(i==workIndex)att*=dShadow;
  else if(interior>.3&&workIndex>=0)att*=.69+.24*dShadow;
  col+=shade(N,V,L,base,R,M,coat,.021/(d+.11))*pointRgb[i].rgb*att;
 }
 // Recessed work lamps illuminate the feet, adjacent apron and exposed hydraulic struts.
 if(gearLights>.001&&sp.y<7.4&&sp.y>-48.&&abs(sp.x)<73.){
  vec3 mount=sp.z< -55.?vec3(11.,3.43,-98.2):sp.z<34.?vec3(32.,6.61,-11.2):vec3(31.,6.61,78.8);
  mount.x*=sign(sp.x);
  vec3 q=mount-sp;
  float r2=max(.42,dot(q,q));
  vec3 beam=normalize(vec3(-sign(sp.x)*.32,-1.,-.35));
  float cone=smoothstep(.32,.84,dot(q*inversesqrt(r2),-beam));
  float facing=smoothstep(.0,.46,q.y);
  if(cone>.001&&facing>0.){
   vec3 L=normalize(q*toShip);
   float strength=gearLights*cone*facing*(1.-smoothstep(17.,48.,sqrt(r2)))*121./(3.+r2);
   col+=shade(N,V,L,base,max(.22,R),M,coat,.055)*vec3(1.,.845,.632)*strength;
  }
 }
 if(thermal>.01&&inShip>.5&&interior<.01)col+=vec3(2.1,.26,.012)*thermal*thermal*(.066+smoothstep(.8,1.,-localN.z));
 #if defined(FINISH_TEXTILE) || defined(FINISH_CLOTH)
  col+=base*pow(1.-sat(dot(N,V)),2.1)*(.155+.84*ambient);
 #endif
 col=col*cavity+emission;
 #if defined(FINISH_TERRAIN) || defined(FINISH_APRON)
  // Large scale occlusion under the pressure hull and six small pad contact lobes.
  if(sp.y<2.2&&sp.y>-95.&&abs(sp.z)<209.){
   float width=mix(15.,39.,smoothstep(-57.,-14.,sp.z));
   vec2 d=max(vec2(abs(sp.x)-width,abs(sp.z-30.)-145.),vec2(0.));
   float ambientBlock=exp(-dot(d,d)*.0019)*exp(-.065*abs(sp.y));
   vec2 feet=vec2(abs(sp.x)-11.,sp.z+92.);
   vec2 rear=vec2(abs(sp.x)-31.5,min(abs(sp.z+5.),abs(sp.z-85.)));
   vec2 miss=dot(feet,feet)<dot(rear,rear)?feet:rear;
   miss=max(abs(miss)-vec2(2.7,4.2),vec2(0.));
   float contact=exp(-dot(miss,miss)*.43-abs(sp.y)*1.85);
   col*=(1.-.38*ambientBlock)*(1.-.68*contact);
  }
 #endif
 float hazeDist=density*dist;
 float vapor=1.-exp(-hazeDist*hazeDist/(1.+.66*hazeDist));
 if(biome==0.&&raininess>0.&&dist>335.){
  vec3 groundSite=P+zOffset;
  float valleyMist=texture2D(noiseMap,groundSite.xz*.00043+clock*.00049).r;
  float bank=smoothstep(335.,1950.,dist)*raininess;
  vapor*=1.-bank*(.07+.19*valleyMist);
  col=mix(col,mistColor*(.65+valleyMist*.61),bank*.41);
 }
 #ifdef FINISH_TERRAIN
 if(raininess>.0001){
  float elevated=smoothstep(35.,820.,P.y+zOffset.y);
  col=mix(col,mistColor+vec3(.039,.06,.063),smoothstep(1300.,5300.,dist)*.6*raininess);
  if(biome==0.){
   vec3 groundPos=P+zOffset;
   vec2 coastUV=groundPos.xz+groundPos.y*vec2(.42,.27);
   float ridge=texture2D(noiseMap,coastUV*.00073).r;
   float veil=texture2D(noiseMap,coastUV*vec2(.00043,.0007)+clock*.00047).r;
   float bank=smoothstep(500.,1780.,dist)*smoothstep(30.,275.,groundPos.y);
   float airColumn=groundPos.y+95.*ridge+185.*veil;
   float clouds=1.-smoothstep(6.,164.,abs(airColumn-365.));
   float scree=smoothstep(.15,.69,1.-abs(Ng.y)+.17*(ridge-.5));
   float slopeLight=.43+.33*Ng.y+.28*dot(Ng,sunDir);
   vec3 granite=vec3(.112,.156,.20)*slopeLight*(.34+.57*ridge+.32*scree);
   vec3 valley=mix(vec3(.014,.024,.036),granite,.44+.13*ridge);
   valley=mix(valley,mistColor*1.24,.33*clouds+.25*smoothstep(1150.,4350.,dist));
   col=mix(col,valley,bank*.72*raininess);
   vapor*=1.-raininess*elevated*(.34+.19*ridge-.17*clouds);
  }else vapor*=1.-raininess*elevated*.31;
 }
 #endif
 float coverage=alpha;
 #ifdef FINISH_TRANSFER
  coverage*=t.a;
 #endif
 gl_FragColor=vec4(mix(max(vec3(.0003),col),mistColor,vapor),coverage);
}
