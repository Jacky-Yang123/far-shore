import {lattice} from './biomes.js'
import climate from './circulation.glsl'
import {maps} from './surfaces.js'
import * as T from 'three'
import {v,PI,sin,cos,clamp} from './art.js'
const vertexShader=`
varying vec2 screen;
void main(){screen=position.xy;gl_Position=vec4(screen,.99999,1.);}
`
const fragmentShader=`
precision highp float;
varying vec2 screen;
uniform sampler2D noiseMap,weatherMap,landMap,craterMap,iceAtlas,basaltAtlas;
uniform mat3 viewBasis,bodyBasis;
uniform vec4 neighbours[5];
uniform vec3 neighbourColor[5];
uniform vec3 sun,centre,base,rock,airCol,sea,gas;
uniform vec3 course,beacon,courseRight;
uniform vec4 driveFX;
uniform vec2 impulse;
uniform float frost;
uniform vec2 ringCourse;
uniform float fov,aspect,atm,cloud,seed,t,alt,id,warp,storm,menu,wet,moon;
#define sat(x) clamp(x,0.,1.)
float field(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 xy=i.xy+vec2(37.,71.)*i.z+f.xy;
 vec2 rg=textureLod(noiseMap,(xy+.5)/256.,0.).rg;
 return mix(rg.x,rg.y,f.z);
}
const mat3 J=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fb(vec3 p,int n){
 float s=0.,a=.51;
 for(int i=0;i<13;i++){if(i>=n)break;s+=a*field(p);p=J*p*2.05+3.7;a*=.494;}
 return s;
}
float starHash(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
// Perspective projection of passing particles. Only the sky receives the trails.
vec3 slipstream(vec3 dir){
 float v=driveFX.x;
 if(v<.001&&impulse.y<.001)return vec3(0.);
 vec3 right=courseRight;
 vec2 uv=vec2(dot(dir,right),dot(dir,cross(right,course)));
 float facing=dot(dir,course);
 float r=length(uv)/max(.33,abs(facing));
 float a=atan(uv.y,uv.x)/6.2831853+.5;
 float radius=log(max(.003,r));
 vec3 streaks=vec3(0.);
 for(int j=0;j<3;j++){
  float layer=float(j),count=259.+layer*216.;
  float k=a*count;
  vec3 key=vec3(floor(k),layer,8.57);
  float speed=.74+starHash(key)*1.18;
  float z=radius*1.23-driveFX.y*speed*sign(facing)+8.*starHash(key+5.);
  vec3 hash=key+vec3(0.,0.,floor(z));
  float w=starHash(hash);
  float width=abs(fract(k)-(.12+.76*starHash(hash+3.7)));
  float dx=width*max(.045,r)*6.28318/count;
  float head=fract(z)-.17;
  float trail=exp(-max(head,0.)*(22.-17.*v))*smoothstep(-.019,.008,head)*(1.-smoothstep(.5,.82,head));
  float line=exp(-dx*1450.)+.068*exp(-dx*232.);
  streaks+=mix(vec3(.28,.54,.96),vec3(1.,.77,.56),pow(starHash(hash+1.4),3.))*line*trail*pow(w,5.)*3.45;
 }
 float veil=(.28+.72*field(vec3(uv*5.,driveFX.y*.17)))*pow(sat(r),1.36);
 // Compress starlight into a thin, expanding front at drive ignition.
 float x=r-(.035+impulse.x*1.43);
 float arc=exp(-abs(x)*121.)+.21*exp(-abs(x)*19.);
 float glint=.36+.64*smoothstep(.25,.64,field(vec3(uv*17.,impulse.x*3.)));
 vec3 wave=impulse.y*glint*arc*mix(vec3(.18,.52,1.),vec3(1.1,.83,.57),smoothstep(-.011,.008,x));
 return wave+(streaks*smoothstep(.055,.42,r)+vec3(.014,.044,.11)*veil)*v;
}
vec3 stars(vec3 dir){
 vec3 f=dir; f.xz*=mat2(.84,.54,-.54,.84);
 vec3 c=vec3(.00054,.00104,.00217);
 float d=abs(dot(dir,normalize(vec3(.48,-1.,.23)))+.1);
 float a=fb(f*3.,6);
 c+=vec3(.028,.039,.066)*pow(a,2.)*(.25+exp(-5.*d)*2.)*(.5+.6*field(f*14.));
 c+=vec3(.08,.049,.029)*exp(-21.*d)*pow(fb(f*11.,6),2.8);
 for(int i=0;i<3;i++){
  vec3 p=f*(i==0?195.:i==1?360.:610.);vec3 b=floor(p);
  float r=starHash(b);
  if(r>.976){
    float ll=length(fract(p)-.5);float lum=pow((r-.976)*41.66,5.);
    c+=mix(vec3(1.,.63,.38),vec3(.57,.79,1.),starHash(b+94.))*(.15+lum*1.97)*exp(-ll*ll*(i==0?90.:i==1?42.:18.));
  }
 }
 return c;
}
vec3 planetary(sampler2D src,vec3 p,vec3 axis){
 vec3 w=pow(abs(axis),vec3(6.));w/=dot(w,vec3(1.));
 return texture2D(src,p.zy+vec2(.18,.27)).rgb*w.x+
        texture2D(src,p.xz+vec2(.57,.21)).rgb*w.y+
        texture2D(src,p.xy+vec2(.09,.33)).rgb*w.z;
}
float vaporBand(vec3 uv,vec3 n){
 return planetary(weatherMap,uv,n).r;
}
${climate}
vec3 orbit(vec3 dir,vec3 n,vec3 sp){
 float sunlit=dot(n,sun);
 float mu=sat(-dot(n,dir));
 vec3 q=bodyBasis*n;
 vec3 p=q*5.8+seed;
 float big=fb(p*.46,6);
 float land=fb(p*1.22+big*3.5,10)*.59+big*.41;
 float terrain=fb(p*17.+land*9.,8);
 float h=land+terrain*.046;
 float lit=smoothstep(-.084,.24,sunlit);
 float day=max(0.,sunlit);
 float sunset=(1.-smoothstep(.01,.32,day))*lit;
 vec3 warm=mix(vec3(.99,.97,.94),vec3(1.32,.723,.393),sunset*.93);
 float humid=sat(atm*.93);
 float coast0=.51+(id==3.?.089:id==11.?-.066:id==16.?-.041:id==17.?-.024:id==19.?-.016:0.);
 float coast=wet*smoothstep(coast0-.00115,coast0+.00115,h);
 float shore=wet*(1.-smoothstep(.001,.012,abs(h-coast0)));
 float ridges=pow(abs(terrain-.51)*3.,1.4);
 vec3 soil=mix(rock,base,sat(land*1.85-.6+ridges+.1))*(terrain*.84+.38);
 float ice=id==1.||id==10.||id==12.||id==13.?1.:0.;
 vec3 coord=q*(wet>.5?7.2:4.26)+seed*.18+.041*big+.087*land;
 vec3 continental=planetary(landMap,coord,q);
 vec3 impact=planetary(craterMap,q*3.7+seed+.136*big,q);
 float sediment=dot(impact,vec3(.29,.61,.10));
 float folds=dot(continental,vec3(.23,.7,.07));
 if(wet>.5){
   vec3 marine=pow(continental,vec3(1.99))*vec3(.84,.97,.79);
   float drought=smoothstep(.49,.716,h+terrain*.11+.12*sin(q.z*11.)-(id==3.?.125:0.));
   if(id==0.||id==3.||id==19.||id==16.){
    soil=mix(marine,mix(vec3(.098,.066,.046),vec3(.467,.288,.135),folds*1.36),drought);
    soil*=.56+.61*terrain;
   }else soil*=mix(.49,1.57,folds);
 }else{
   float dry=1.-smoothstep(.014,.41,atm);
   vec3 volcanic=planetary(basaltAtlas,q*2.06+.016*big+seed*.041,q);
   float basin=dot(volcanic,vec3(.59,.35,.06));
   float textureHeight=mix(basin,sediment,dry);
   soil=mix(soil,soil*volcanic*2.1,(id==6.||id==5.||id==8.||id==4.||id==14.)?.8:.24);
   soil*=.34+textureHeight*textureHeight*3.9;
   if(id==6.)soil*=1.29;
   if(id==8.||id==14.)soil*=.84+.16*sin(q.z*312.+terrain*5.+land*21.);
 }
 if(ice>.5){
   vec3 breakup=planetary(iceAtlas,q*1.41+seed*.3+.011*big,q);
   float shielding=fb(q*3.4+seed+big*.19,6);
   float grit=smoothstep(.41,.638,shielding+.068*terrain);
   vec3 floes=breakup*breakup*vec3(.95,1.16,1.21);
   soil=mix(floes*vec3(.22,.39,.506),floes,grit)+.11*soil;
   if(id==13.)soil=mix(soil,vec3(.8,.861,.884),.38);
   if(id==10.)soil*=vec3(.42,.69,1.);
   if(id==12.)soil*=vec3(1.19,.965,.89);
   float split=abs(fb(p*1.367,8)-.55+.033*sediment);
   float cracks=1.-smoothstep(.0014,.0075,split);
   soil*=1.-.34*cracks;
   soil*=.87+.32*terrain;
   if(id==1.&&q.y>.61){
    float cut=fb(p*7.+3.*land,7);
    float ring=length(q.xz+vec2(.108,.062))+.056*(terrain-.5)+.04*(cut-.5);
    float edge=min(abs(ring-.162),abs(ring-.225));
    float ravine=abs(q.x+.28*q.z+.038*(terrain-.5)+.071*(cut-.5));
    float crest=min(abs(ring-.184),abs(ring-.238));
    float cliffs=(1.-smoothstep(.0004,.018,edge))*smoothstep(.26,.68,cut);
    soil*=1.-.47*cliffs-.4*(1.-smoothstep(.0002,.01,ravine));
    soil+=vec3(.18,.23,.27)*(1.-smoothstep(.001,.021,crest))*cut;
   }
 }
 if(id>=2.)soil=macroGeology(q,soil,h,terrain,sediment,folds);
 vec3 ocean=sea*vec3(.11,.17,.244)*(.38+.72*land)+vec3(.0008,.0031,.0086);
 ocean+=mix(vec3(.007,.084,.099),sea,.39)*shore*(.46+terrain);
 if(id==3.)ocean*=vec3(.51,1.39,1.18);
 if(id==11.)ocean*=vec3(.51,.328,.146);
 if(id==16.)ocean*=vec3(.55,1.28,.972);
 if(id==19.)ocean*=vec3(.45,.91,.882);
 float polar=smoothstep(.81,.95,abs(q.z)+.138*terrain);
 if(id==11.||id==17.)polar=0.;
 vec3 surface=mix(soil,ocean,wet-coast);
 surface=mix(surface,vec3(.62,.724,.847)*(.39+1.03*folds),polar*wet);
 vec3 l=bodyBasis*sun;
 vec3 tx=dFdx(q),ty=dFdy(q);
 vec3 dx=cross(ty,q),dy=cross(q,tx);
 float det=dot(tx,dx);
 float hmap=land*.023+terrain*.0011+mix(sediment,folds,humid)*.00021;
 vec3 normal=normalize(q-sign(det)*(dx*dFdx(hmap)+dy*dFdy(hmap))/max(abs(det),.00000000002));
 float sunMod=mix(day,max(.0,dot(normal,l))*smoothstep(-.046,.13,sunlit),mix(.54,.11,ice)*(1.-wet+coast));
 vec3 c=surface*(vec3(.011,.014,.022)+warm*sunMod*1.56);
 float r=sat(dot(reflect(dir,n),sun));
 float glint=(pow(r,168.)*.69+pow(r,15.)*.026)*(.37+.83*terrain);
 c+=vec3(1.,.89,.71)*glint*(wet-coast)*(1.-polar);
 if(id==6.)c+=vec3(1.2,.12,.01)*(1.-smoothstep(.0,.004,abs(land-.48)))*smoothstep(.46,.65,terrain);
 if(id==0.){
  float settlements=smoothstep(.61,.82,terrain*.63+fb(p*133.,4)*.47)*smoothstep(.57,.74,field(p*1661.));
  c+=vec3(.92,.399,.14)*settlements*coast*(1.-lit)*(.075+shore*.51);
 }
 if(atm>.0){
  vec3 coords=q;
  vec3 eye0=vec3(-.205,.991,-.261);
  vec3 eye1=vec3(.58,.636,.412);
  float span=2.89;
  vec3 phase=vec3(seed);
  if(id>1.){
    float variation=fract(seed*.318309886);
    span=1.364+variation*2.476;
    phase=fract(vec3(.71818,.3628,.9131)*seed)*17.41;
    coords=beltWind(q,.029+variation*.052);
    if(id==3.){
     coords=stormFlow(coords,eye0,.378,3.09);
     coords=stormFlow(coords,eye1,.31,-2.174);
     span=1.88;
    }
    if(id==11.||id==14.||id==8.||id==5.)coords*=vec3(.59,.59,1.67);
    if(id==17.){coords=stormFlow(coords,vec3(.372,.996,.193),.552,-3.15);span=1.261;}
    if(id==19.){coords=stormFlow(coords,vec3(-.204,.948,.52),.432,1.623);span=2.096;}
  }
  vec3 cp=coords*span+phase+vec3(t*.000009,0.,.0);
  float circulation=fb(cp*1.4,5);
  float spin=.064*circulation+.061*sin(q.z*17.+big*2.);
  vec3 veil=cp+vec3(spin,-spin*.36,.017*big);
  vec3 q2=J*q;
  vec3 cp2=J*cp*2.92+vec3(.082,.38,.77)+.016*circulation;
  float feather=vaporBand(cp2,q2);
  float filament=vaporBand(veil,q);
  float stormMix=id==3.||id==17.||id==19.?1.:0.;
  // Short-lived convective towers interrupt smoother synoptic flow.
  float gust=0.;
  if(stormMix>.5){
   vec3 tuft=q*11.43+phase+vec3(.145*terrain,.25*big,.07*land);
   gust=.41*(vaporBand(tuft,q)-.27)+.19*(terrain-.5);
  }
  float cover=filament*.88+feather*.46+circulation*.18+gust;
  float limit=.415-.399*cloud;
  float extra=0.,opacity=1.;
  if(id>1.){
    extra=.22*(big-.51)+.215*(circulation-.53);
    if(id==3.){
      vec3 flow=beltWind(q,.029+fract(seed*.318309886)*.052);
      extra+=vortexMass(flow,eye0,.378,terrain)+vortexMass(flow,eye1,.31,terrain);
    }
    if(id==4.||id==5.||id==8.||id==14.||id==15.){
      extra-=.148;
      opacity=id==4.?.32:id==8.?.45:.57;
    }
    if(id==7.)opacity=.52;
    if(id==6.){extra-=.176;opacity=.28;}
    if(id==10.){extra-=.27;opacity=.084;}
    if(id==11.){extra-=.04;opacity=.54;}
    if(id==13.)extra-=.135;
    if(id==16.)extra-=.076;
    if(id==17.)extra+=vortexMass(q,vec3(.372,.996,.193),.66,terrain)*.877-.08;
    if(id==19.)extra-=.037;
    cover+=extra;
  }
  float mass=smoothstep(limit,limit+.48,cover);
  float trans=1.-exp(-mass*3.9*opacity);
  vec3 toward=(l-q*sunlit)*(.009/max(.15,day));
  float shadeMap=vaporBand(veil+toward,q)*.88+.46*vaporBand(cp2+J*toward*2.92,q2)+circulation*.18;
  shadeMap+=extra+.57*gust;
  float shadow=smoothstep(limit-.08,limit+.344,shadeMap)*opacity;
  c*=1.-shadow*.73*lit;
  vec3 silver=vec3(.928,.941,1.)*(.009+1.44*day)*warm;
  silver*=.63+.51*cover+.36*(cover-shadeMap);
  silver+=vec3(.084,.117,.169)*lit*(1.-day);
  if(id==4.||id==8.||id==11.)silver*=id==11.?vec3(.74,.423,.123):vec3(.954,.654,.361);
  if(id==6.)silver*=vec3(.31,.29,.273);
  c=mix(c,silver,trans);
  float haze=1.-exp(-(.047+.052*humid)*atm/max(.048,mu));
  vec3 spectrum=airSpectrum();
  vec3 rayleigh=mix(airCol*vec3(.065,.168,.39),spectrum,id==0.?.37:.76);
  if(id==11.){
   float veil=.68+.38*circulation+.054*sin(55.*q.z+big*3.);
   c=mix(c,vec3(.286,.131,.035)*veil*(.018+day*1.72),.41);
   haze=1.-exp(-.29/max(.067,mu));
  }
  c=mix(c,rayleigh*(.02+lit*1.89),haze*.81);
  c+=(id==0.?vec3(.011,.037,.094):spectrum*.178)*atm*lit*(.53+.46*mu);
  c+=(id==0.?vec3(.161,.382,.89):spectrum*2.73)*pow(1.-mu,17.)*(.009+lit*1.53)*sat(atm*4.);
  c+=vec3(1.25,.399,.061)*sunset*pow(1.-mu,4.6)*.42;
 }
 return c;
}
vec3 giant(vec3 dir,vec3 c,float radius,vec3 bg,float rings,float inbound){
 float u=dot(c,dir);if(u<.0&&radius<.44)return bg;
 vec3 D=dir*u-c;
 float r=length(D);
 vec3 N=normalize(vec3(-.31,.4,.87)*bodyBasis);
 if(inbound>0.){
  vec3 arrivalAxis=normalize(-.31*courseRight-.87*cross(courseRight,course)-.4*course);
  N=normalize(mix(N,arrivalAxis,inbound));
 }
 float ice=inbound>0.?ringCourse.y:frost;
 float dn=dot(dir,N),t0=dot(c,N)/(abs(dn)<.000001?.000001:dn);
 vec3 R=dir*t0-c;float z=length(R)/radius;
 vec3 col=bg;float hit=999.;
 float bandWidth=max(.00001,fwidth(z));
 if(u>0.&&r<radius){
  hit=u-sqrt(max(.0,radius*radius-r*r));
  vec3 n=normalize(dir*hit-c);
  float lat=dot(N,n);
  vec3 anchored=bodyBasis*n;
  vec3 current=vec3(anchored.x*4.,lat*22.,anchored.z*4.);
  float s=fb(current,6);
  float eddy=fb(current*vec3(4.,2.1,5.)+3.1*s,7);
  s+=.054*sin(lat*356.+eddy*9.3)+.199*(eddy-.52);
  float w=sin(lat*52.+s*5.)*.06+sin(lat*104.+s*5.)*.038+sin(lat*15.)*.18+s*.66;
  w+=.084*(fb(anchored*32.+s*.38,7)-.45);
  float l=max(.0,dot(n,sun));
  float shadowT=-dot(n,N)/(dot(sun,N)+.0001);
  float rPlane=length(n+sun*shadowT);
  float opacity=shadowT>0.&&rPlane>1.23&&rPlane<2.21&&rings>0.?(.33+.16*sin(rPlane*15.)):1.;
  vec3 bands=mix(vec3(.096,.063,.044),vec3(.894,.743,.537),w+.18);
  bands*=.48+.47*eddy+.31*fb(anchored*189.+eddy,5);
  bands+=vec3(.027,.048,.051);
  bands=mix(bands,bands.bgr*vec3(.83,1.,1.26),ice);
  col=bands*(.013+l*1.24*opacity);
  col+=vec3(.117,.144,.152)*smoothstep(.62,.9,abs(lat))*l;
  col+=vec3(.21,.36,.58)*pow(1.-sat(-dot(dir,n)),3.)*(l+.14);
 }
 if(rings>.0&&t0>.0&&t0<hit&&z>1.23&&z<2.25){
  float w=field(vec3(z*130.,0.,.1))*.38+field(vec3(z*339.,.1,1.))*.29+.38;
  float op=(.58+.32*sin(15.*z))*(smoothstep(1.22,1.28,z)*(1.-smoothstep(2.18,2.25,z)))*(1.-.93*(1.-smoothstep(.012,.021,abs(z-1.87))));
  float shade=dot(R,sun)<0.?mix(.047,1.,smoothstep(.979,1.01,length(cross(R,sun))/radius)):1.;
  float extra=field(vec3(z*1255.,0.,.1))*.55+field(vec3(z*635.,0.,.18))*.39;
  w*=.59+.753*extra;
  float micro=field(vec3(z*3870.,.5,.31));
  float grit=field((bodyBasis*R/radius)*23000.);
  float detail=1.-smoothstep(.00007,.00046,bandWidth);
  w*=mix(1.,.66+.49*micro+.19*grit,detail);
  op*=.75+.24*extra;
  op=1.-pow(max(.01,1.-op),min(3.,.62/max(.04,abs(dn))));
  op*=smoothstep(.00001,.002,abs(dn));
  op*=.24+.76*smoothstep(.002,.005,abs(z-1.48));
  op*=.27+.73*smoothstep(.003,.008,abs(z-2.16));
  col=mix(col,mix(vec3(.55,.474,.352),vec3(.37,.53,.66),ice)*w*shade,op);
 }
 return col;
}
void main(){
 #ifdef CHART
  if(id>=20.){
   vec3 ray=normalize(vec3(screen.x*.39,-1.,-screen.y*.39));
   vec3 ring=giant(ray,vec3(0.,-1.,0.),.16,vec3(0.),1.,0.);
   gl_FragColor=vec4(pow(ring/(ring+.47),vec3(.45)),smoothstep(0.,.003,length(ring)));return;
  }
  vec2 local=screen/.844;
  float u=dot(local,local);
  if(u>1.){
    float alpha=(.016+atm*.48)*exp(-max(.0,u-1.)*47.);
    gl_FragColor=vec4(id<2.?vec3(.34,.66,.89):sqrt(airSpectrum()*1.69),alpha);return;
  }
  vec3 P=normalize(vec3(local.x,sqrt(max(.0,1.-u)),-local.y));
  vec3 light=orbit(vec3(0.,-1.,0.),P,vec3(0.));
  light=max(vec3(0.),1.08*light+vec3(.001,.0014,.0019));
  vec3 col=(light*(2.51*light+.03))/(light*(2.43*light+.59)+.14);
  gl_FragColor=vec4(pow(col,vec3(.476)),1.);
  return;
 #else
 vec2 xy=screen*vec2(aspect,1.)*fov;
 vec3 dir=normalize(viewBasis*vec3(xy,-1.));
 float s=sat(dot(dir,sun)), horizon=dir.y;
 float d=dot(centre,dir); vec3 delta=dir*d-centre;
 float b=length(delta),mu=dot(sun,-normalize(centre));
 vec3 col=stars(dir)*(1.-.68*smoothstep(.06,.71,sun.y)*(1.-smoothstep(4900.,2300000.,alt)))*(1.-warp*.79);
 vec3 space=col;
 bool sameRing=moon>0.&&ringCourse.x>0.&&ringCourse.y==frost;
 if(moon>0.&&!sameRing&&warp<.999&&menu<.5){
  float resolution=smoothstep(.00002,.00032,moon/fov);
  if(resolution>0.)col=mix(col,giant(dir,gas,moon,col,1.,0.),resolution);
 }
 else if(menu>.0) col=giant(dir,gas,.044,col,0.,0.);
 if(menu<.5&&warp<.999)for(int i=0;i<5;i++){
   vec4 b=neighbours[i];
   if(dot(dir,b.xyz)<.87)continue;
   vec3 delta=dot(dir,b.xyz)*dir-b.xyz;
   float D=length(delta);
   if(D<b.w){
    vec3 n=(delta-dir*sqrt(max(0.,b.w*b.w-D*D)))/b.w;
    float j=fb(n*5.,6);
    col=neighbourColor[i]*(.028+max(0.,dot(sun,n)))*(.46+j);
    col+=vec3(.09,.16,.26)*pow(1.-sat(dot(-n,dir)),4.);
   }
 }
 if(id>=15.&&id<20.)col+=vec3(1.,.6,.2)*pow(sat(dot(dir,normalize(sun+vec3(.32,-.08,.1)))),700.);
 col=mix(col,space,warp);
 float nearAir=sat(atm*6.)*exp(-max(0.,alt-1600.)/mix(16200.,7900.,smoothstep(-.06,.42,dir.y)));
 float day=smoothstep(-.15,.16,sun.y);
 float vis=1.;
 if(id>=20.&&menu<.5){
  col=giant(dir,normalize(centre),1./length(centre),col,1.,0.);
  if(d>0.&&b<1.)vis=0.;
 }else if(d>0.&&b<1.){
  float dist=d-sqrt(max(0.,1.-b*b));vec3 n=normalize(dir*dist-centre);
  col=orbit(dir,n,centre);vis=0.;
 }else if(d>0.&&atm>0.){
  float l=smoothstep(-.16,.26,dot(normalize(delta),sun));
  float edge=exp(-max(0.,b-1.)*(id==0.?655.:290.))*smoothstep(0.,.12,d);
  if(id==0.)col+=vec3(.21,.436,.92)*edge*(l*1.34+.018)+vec3(.066,.17,.42)*sqrt(edge)*l*.21;
  else col+=airSpectrum()*(2.4*edge*(l*1.85+.025)+.342*sqrt(edge)*l)*sat(3.1*atm);
 }
 vec3 hot=mix(vec3(1.,.46,.17),vec3(1.,.93,.76),smoothstep(.02,.37,sun.y));
 col+=vis*(1.-warp)*hot*(smoothstep(.999978,.999991,s)*53.+pow(s,8342.)*6.+pow(s,892.)*.84+pow(s,32.)*.047);
 if(nearAir>.0001){
   float tday=max(0.,dir.y);
   vec3 hz=mix(airCol,hot,.32+.47*pow(s,5.));
   vec3 sky=mix(hz,airCol*vec3(.18,.34,.64),pow(tday,.36));
   float haze=exp(-tday*7.);
   float viewSun=sat(dot(dir,sun));
   float mie=.009/(1.016-viewSun);
   vec3 opticalDepth=exp(-vec3(.122,.246,.49)/max(.13,.29+tday));
   sky=mix(sky,sky*opticalDepth+airCol*vec3(.041,.09,.218),.54);
   sky+=hot*min(.45,mie)*(.51+.39*haze);
   sky=mix(sky,vec3(.112,.171,.232),storm*.91)*(.03+.96*day);
   sky+=hot*(1.-storm*.88)*(pow(s,11.)*.41+pow(s,383.)*1.32+smoothstep(.99992,.99998,s)*9.)*day;
   float groundHit=(d>0.&&b<1.)?1.:0.;
   float tangent=exp(-pow(abs(b-1.)*320.,1.2))*smoothstep(0.,.074,d);
   float preserve=groundHit*smoothstep(600.,8400.,alt);
   col=mix(col,sky,nearAir*(.75+.25*day)*(1.-preserve)*(1.-.63*tangent));
 }
 if(ringCourse.x>0.){
  // Keep the ring plane and the angular size continuous across the frame change.
  float turn=smoothstep(0.,.92,ringCourse.x);
  vec3 aim=sameRing?normalize(mix(gas,course,turn)):course;
  float size=sameRing?mix(moon,driveFX.z,turn):driveFX.z;
  vec3 courseDisc=giant(dir,aim,size,col,1.,max(.00001,turn));
  col=mix(col,courseDisc,sameRing?1.:ringCourse.x);
 }else if(driveFX.z>0.&&dot(dir,course)>0.){
  vec2 spot=vec2(dot(dir,courseRight),dot(dir,cross(courseRight,course)))/driveFX.z;
  float rho=length(spot);
  if(rho<1.){
   vec3 n=vec3(spot,sqrt(1.-rho*rho));
   float relief=fb(n*3.9,6);
   float day=max(.0,dot(n,normalize(vec3(-.53,.77,.41))));
   vec3 disk=beacon*(.036+day)*(.19+1.34*relief)+vec3(.061,.119,.162)*pow(rho,6.);
   col=mix(col,disk,driveFX.w);
  }
  col+=driveFX.w*vec3(.068,.133,.212)*exp(-abs(rho-1.)*29.);
 }
 col+=slipstream(dir)*mix(.57,1.,vis);
 gl_FragColor=vec4(col,1.);
 #endif
}
`
export function sky(scene,portrait=false){
 let tex=new T.DataTexture(lattice,256,256,T.RGFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 let un={weatherMap:maps.cloudfield,landMap:maps.saltmarsh,craterMap:maps.erosion,iceAtlas:maps.iceRaft,basaltAtlas:maps.basaltland,neighbours:Array.from({length:5},()=>new T.Vector4()),neighbourColor:Array.from({length:5},()=>new T.Color()),noiseMap:tex,viewBasis:new T.Matrix3(),bodyBasis:new T.Matrix3(),sun:v(),centre:v(),base:new T.Color(),rock:new T.Color(),airCol:new T.Color(),sea:new T.Color(),gas:v(),fov:1,aspect:1,atm:1,cloud:1,seed:0,t:0,alt:0,id:0,warp:0,storm:0,menu:0,wet:1,moon:0}
 un.ringCourse=new T.Vector2();un.impulse=new T.Vector2();un.frost=0;un.course=v(0,0,-1);un.courseRight=v(1,0,0);un.beacon=new T.Color();un.driveFX=new T.Vector4(0,0,0,0)
 let u=Object.fromEntries(Object.entries(un).map(([k,value])=>[k,{value}]))
 scene.userData.sky=u
 let dome=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:portrait?{CHART:1}:{},uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false}))
 dome.frustumCulled=false;dome.renderOrder=-1000;scene.add(dome)
 return function(camera,w,alt,sun,t,menu,warp=0,body,storm=0,others=[]){
  for(const b of u.neighbours.value)b.set(0,0,0,0)
  const primary=others.find(o=>o.w.giant)
  others.filter(o=>!o.w.giant).sort((a,b)=>a.range-b.range).slice(0,5).forEach(({dir,range,w},i)=>{
   u.neighbours.value[i].set(dir.x,dir.y,dir.z,w.R/range);u.neighbourColor.value[i].set(w.base)
  })
  camera.updateMatrixWorld()
  u.viewBasis.value.setFromMatrix4(camera.matrixWorld)
  u.fov.value=Math.tan(camera.fov*PI/360);u.aspect.value=camera.aspect;u.t.value=t;u.id.value=w.i;u.wet.value=+w.wet
  u.sun.value.copy(sun);u.atm.value=w.air;u.cloud.value=w.cloud;u.alt.value=alt;u.seed.value=w.i*9.71+.52;u.storm.value=storm
  for(let [key,val] of [['airCol',w.sky],['base',w.base],['rock',w.rock],['sea',w.sea]])u[key].value.setHex(val)
  if(body)u.bodyBasis.value.setFromMatrix4(body);else u.bodyBasis.value.identity()
  u.menu.value=+menu;u.warp.value=warp;u.moon.value=primary?primary.w.R/primary.range:0;u.frost.value=+(w.i===21||primary?.w.i===21)
  if(menu){
    u.centre.value.set(.38,-1.07,-.94).normalize().multiplyScalar(1.43).applyQuaternion(camera.quaternion)
    u.gas.value.set(camera.aspect<1?.209:-.085,.199,-1).normalize().applyQuaternion(camera.quaternion)
  }else{
    u.centre.value.set(-camera.position.x/w.R,-1-Math.max(alt,1)/w.R,-camera.position.z/w.R);if(primary)u.gas.value.copy(primary.dir)
  }
 }
}
export function chartRenderer(renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,80)
 const width=672
 const light=v(-.67,.41,-.56).normalize()
 const cache=new Map()
 const target=new T.WebGLRenderTarget(width,width,{depthBuffer:false})
 let draw
 return function portrait(w){
  if(cache.has(w.i))return cache.get(w.i)
  if(!draw)draw=sky(scene,true)
  const out=document.createElement('canvas')
  out.width=out.height=width
  const data=new Uint8Array(width*width*4)
  const ctx=out.getContext('2d'),image=ctx.createImageData(width,width)
  draw(camera,w,300000,light,35,false)
  const last=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   renderer.readRenderTargetPixels(target,0,0,width,width,data)
  }finally{renderer.setRenderTarget(last)}
  for(let y=0;y<width;y++)image.data.set(data.subarray(y*width*4,(y+1)*width*4),(width-1-y)*width*4)
  ctx.putImageData(image,0,0)
  cache.set(w.i,out)
  return out
 }
}
