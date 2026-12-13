// Evaluate weather in the local frame of the planet, so the atlas, arrival
// and low orbit share storm centres and a common rotation axis.
vec3 airSpectrum(){
 if(id==3.)return vec3(.071,.347,.495);
 if(id==4.)return vec3(.406,.19,.104);
 if(id==5.)return vec3(.386,.245,.181);
 if(id==6.)return vec3(.273,.143,.122);
 if(id==7.)return vec3(.161,.346,.371);
 if(id==8.)return vec3(.492,.308,.147);
 if(id==11.)return vec3(.476,.231,.057);
 if(id==14.)return vec3(.27,.235,.245);
 if(id==15.)return vec3(.255,.26,.326);
 if(id==16.)return vec3(.121,.304,.227);
 if(id==17.)return vec3(.114,.283,.39);
 if(id==19.)return vec3(.092,.271,.298);
 return vec3(.052,.187,.424);
}
vec3 beltWind(vec3 p,float shear){
 float a=shear*sin(p.z*8.+.069*seed)+.021*sin(11.*p.x+7.*p.y);
 return vec3(mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy,p.z);
}
vec3 stormFlow(vec3 q,vec3 eye,float radius,float strength){
 vec3 axis=normalize(eye);
 float r=length(q-axis)/radius;
 float angle=strength*exp(-2.27*r*r);
 float c=cos(angle),s=sin(angle);
 return q*c+axis*(1.-c)*dot(q,axis)+s*cross(axis,q);
}
float vortexMass(vec3 q,vec3 eye,float radius,float perturb){
 vec3 axis=normalize(eye);
 vec3 east=normalize(cross(vec3(0.,0.,1.),axis));
 float dist=length(q-axis)/radius;
 vec2 tangent=vec2(dot(q,east),dot(q,cross(axis,east)));
 float theta=atan(tangent.y,tangent.x+.00000015);
 float eddy=3.*theta+22.*log(1.+1.8*dist)+9.*perturb;
 float arms=smoothstep(-.15,.79,sin(eddy)+.25*sin(eddy*2.73));
 float bands=exp(-3.*dist*dist)*(.67*arms+.32*perturb);
 float eyeWall=exp(-pow(abs(dist-.157)*11.,2.));
 return (.42*eyeWall+.48*bands)*smoothstep(.044,.128,dist)-.86*(1.-smoothstep(.037,.115,dist));
}
float scar(vec3 normal,vec3 center,float radius,float detail){
 vec3 axis=normalize(center);
 vec3 ray=normal-axis*dot(axis,normal);
 vec3 azimuth=ray/max(.001,length(ray));
 float ejecta=fb(azimuth*11.3+normal*5.7,5)-.5;
 float d=length(normal-axis)/radius+.14*(detail-.5)+.19*ejecta+.16*(fb(normal*19.,3)-.5);
 float rim=exp(-pow(abs(d-1.)*14.,2.));
 float wall=smoothstep(.64,.89,d)*(1.-smoothstep(.89,.993,d));
 float rays=exp(-2.79*abs(d-1.))*max(.0,detail-.36+1.61*ejecta);
 return .46*rim-.61*wall+1.46*rays-.32*(1.-smoothstep(.52,.91,d));
}
vec3 macroGeology(vec3 q,vec3 soil,float h,float terrain,float sediment,float folds){
 float strata=terrain+.5*(sediment-.5);
 if(id==2.||id==9.||id==18.){
  vec3 pole=id==2.?vec3(-.31,1.,-.2):id==9.?vec3(.1,1.,.3):vec3(.61,1.,-.33);
  float r=id==2.?.408:id==9.?.594:.279;
  float impact=scar(q,pole,r,strata);
  impact+=.62*scar(q,pole.zxy+vec3(.19,.73,-.58),r*.53,terrain);
  if(id==2.)soil=mix(soil,soil.g*vec3(1.23,1.04,.937),.67);
  if(id==9.)soil=mix(soil,soil.g*vec3(.81,.89,1.24),.54);
  if(id==18.)soil*=vec3(1.165,.947,.812);
  soil*=max(.121,1.+impact);
 }else if(id==4.||id==5.||id==8.||id==14.||id==15.){
  float lat=q.z+.074*folds+.009*terrain;
  float wind=sin(lat*213.+15.*terrain+folds*19.);
  float dry=smoothstep(.41,.64,h+.062*strata);
  if(id==4.){
   float delta=1.-smoothstep(.0009,.011,abs(h+.021*strata-.483));
   soil=mix(soil,vec3(.226,.091,.039)*(.231+sediment),.31);
   soil*=1.-delta*.61;
  }
  if(id==5.)soil=mix(vec3(.016,.012,.013),soil*vec3(1.27,1.17,1.04),.305+.69*dry);
  if(id==8.)soil=mix(soil,vec3(.538,.249,.072)*(.437+strata+.091*wind),.42+.296*(1.-dry));
  if(id==14.)soil=mix(vec3(.121,.084,.112),vec3(.522,.285,.191),smoothstep(.1,.95,sediment+.181*wind))*(.28+terrain);
  if(id==15.)soil*=mix(vec3(.471,.494,.513),vec3(1.16,1.11,1.03),smoothstep(.442,.485,h+.02*terrain));
 }else if(id==7.){
  float pan=1.-smoothstep(.406,.502,h+terrain*.038);
  soil=mix(soil*.71,vec3(.78,.723,.614)*(.76+.34*strata),pan);
 }else if(id==16.)soil*=vec3(.784,1.137,.591);
 else if(id==19.)soil*=vec3(.673,.94,.831);
 else if(id==17.){
  float ring=scar(q,vec3(-.214,1.,-.216),.356,strata);
  soil=soil*(1.+ring)*vec3(1.14,.851,.73);
 }
 return soil;
}
