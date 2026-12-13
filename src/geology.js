import {Quaternion,Euler} from 'three'
import {v,rng,clamp,smooth,ease,mix,hypot,PI,tau,cos,sin,abs,max,min} from './math.js'
import {continent,habitat,flora} from './biomes.js'
const table=new Float32Array(65536),r=rng(451);for(let i=0;i<table.length;i++)table[i]=r()*2-1
export function noise(x,z){
 let a=Math.floor(x),b=Math.floor(z)
 x-=a;z-=b;x=x*x*(3-2*x);z=z*z*(3-2*z)
 let i=(Math.imul(a,13739)+Math.imul(b,647))&65535
 return mix(mix(table[i],table[(i+13739)&65535],x),mix(table[(i+647)&65535],table[(i+14386)&65535],x),z)
}
export function fractal(x,z,n=5){
 let f=0,a=.57
 for(let j=0;j<n;j++){f+=a*noise(x,z);a*=.5;let X=1.73*x+1.06*z;z=1.73*z-1.06*x;x=X}
 return f
}
export const pads=[[0,0],[-2300,-780],[3650,-2700]]
// Valley floors, fluvial channels and windward ridges share the orbital coastline.
function landscapeHeight(w,x,z,detail){
 const p=w.seed,coast=continent(w,x,z)
 if(coast<-.008)return waterLevel(w)+coast*18700
 const wet=ease(-.003,.015,coast),land=ease(0,.052,coast)
 const a=x*.000118+p,b=z*.000118-p
 const warp=fractal(a,b,4),fold=fractal(a*.74+warp*.69,b*1.54+warp*.55,5)
 const drainage=abs(fold+.048+warp*.13)
 const upland=ease(.11,.445,drainage)
 const plain=fractal(x*.00047+p,z*.00047,4)
 const ridge=abs(fractal(x*.00082+fold*1.52,z*.00065+warp*.86,5))
 const spur=fractal(x*.0032+warp,z*.0039+fold*1.47,4)
 const massif=(w.i===19?2350:w.i===3?1880:1530)*upland*max(0,.65+.55*warp+.34*plain)
 const cuts=1-.87*ridge+.19*spur-.13*abs(noise(x*.009+spur,z*.008))
 const terraces=ease(.009,.037,drainage)*ease(.006,.019,coast)
 let y=waterLevel(w)+min(0,coast*17500)+wet*(3+plain*7)
 y+=land*(46+coast*1540+plain*16+massif*cuts+terraces*15)
 y-=land*(1-ease(.001,.018,drainage))*18
 // Broad alluvial terraces between mountain chains.
 const basin=ease(-.14,.07,fractal(a*.34+19,b*.41+21,3)+.15*warp)
 const floor=waterLevel(w)+wet*(4+plain*2)+ease(0,.017,coast)*(45+fractal(a*.5,b*.56,3)*29)
 y=mix(y,floor,(1-basin)*ease(.001,.014,coast))
 if(detail&&coast>-.003){
  const scree=fractal(x*.024+warp,z*.018+fold,3)
  y+=wet*(scree*(1.29+upland*basin*19)+noise(x*.19,z*.19)*.11)
 }
 return y
}
export function height(w,x,z,detail=true){
 const d=Math.hypot(x,z)
 const radius=w.i===0?8500:4100
 if(!w.wet||d<=radius)return localHeight(w,x,z,detail)
 const h=landscapeHeight(w,x,z,detail)
 if(d>=radius*1.65)return h
 return mix(localHeight(w,x,z,detail),h,ease(radius,radius*1.65,d))
}
export function groundTint(w,x,z,h,rgb,k){
 if(!flora(w))return
 const water=habitat(w,x,z,h)
 const snow=max(ease(2150,3140,h),continent(w,x,z,2))
 const moss=ease(-2,14,h)*(w.i===0?ease(428,502,hypot(x,z)):1)
 const areas=clamp(.4+fractal(x*.0023+w.seed,z*.0023,3)*.74)
 const q=water*(.72+.28*areas),f=.56+.44*areas
 rgb[k]=mix(mix(rgb[k],(.194-.141*q)*f,moss),.55,snow)
 rgb[k+1]=mix(mix(rgb[k+1],(.129+.028*q)*f,moss),.62,snow)
 rgb[k+2]=mix(mix(rgb[k+2],(.052+.011*q)*f,moss),.68,snow)
}
function localHeight(w,x,z,detail){
 let d=Math.sqrt(x*x+z*z),i=w.i,p=w.seed
 if(i===0&&d<411)return 0
 let a=x*.00042+p,b=z*.00042-p
 let h=fractal(a,b,5),u=fractal(a*4+44,b*4,4),g=abs(u),l=fractal(a*.23,b*.23,4)
 let val=(h*.62+l*.38)*1830+g*210
 let range=ease(0,1100,d-210)
 switch(i){
  case 0:{
   let coast= (z+920-165*sin(x*.002)-h*700)
   val=mix(-36,18+max(0,val+100)*1.73,ease(-56,400,coast))
   val+=ease(900,2600,abs(x))*ease(-3600,1200,z)*max(0,1.1-abs(h)*1.95)*max(0,.42+l)*1520
   val=mix(-44,val,1-ease(3400,5000,-z))
   val+=ease(6500,12000,-z)*max(0,l+.11)*3800
   // Erosion channels and exposed strata on the seaward ridges.
   if(val>60&&d<9000){
    const fold=fractal(x*.0028,z*.0021,4)
    const runnel=abs(fractal(x*.0046+fold*.64,z*.0032+.51*fold,4))
    const scree=fractal(x*.031+fold,z*.027,3)
    val+=ease(60,480,val)*ease(690,1500,d)*(1-ease(5000,9000,d))*
     ((.23+fold)*103-89*runnel+15*scree+5*noise(x*.036,z*.031))
   }
   return mix(0,val,ease(431,1410,d))*mix(.035,1,ease(800,2100,d))
  }
  case 1:{
   let dx=x+3100,r=hypot(dx,z+2000)
   let ring=min(abs(r-2150),abs(r-4430))
   let ice=Math.exp(-ring*ring/168000)*(870+675*h-420*g)*ease(40,490,abs(x+z*.28)+g*52)
   let serration=fractal(x*.004+21,z*.006-3,5),crack=fractal(x*.019,z*.021,4)
   let cliff=abs(x+z*.28)+h*40+u*30+serration*44+crack*13
   let gorge=ease(103,222,cliff)*(117+u*120+serration*61+crack*26)
   gorge+=ease(138,181,cliff)*(18+19*serration)
   ice*=1+serration*.26+crack*.096
   val=ice+gorge+max(-10,val*.46+g*160)*ease(340,1540,d)+u*52
   val+=max(0,1-r/895)*890
   // Keep the surveyed apron clear under the full 196 m stern overhang.
   range=ease(211,385,d)
   break
  }
  case 2:val=abs(h)*1424+mix(-160,540,ease(1420,1610,d+u*128))-g*128;break
  case 3:val=-18+1130*max(0,h+.39-d*.00023)+max(0,l)*510;break
  case 4:val=(.42+h)*720*ease(134,780,abs(x-600*sin(z*.00079))+g*90)+g*56;break
  case 5:val=powridge(x,z,h)*1160+u*97;break
  case 6:val=abs(h+.19)*860+u*180+max(0,.98-hypot(x+2100,z+3300)/2300)*1770;break
  case 7:val=22*g+max(0,h-.08)*1330;break
  case 8:val=sin(x*.015+z*.004+2.9*h)*30+max(0,val*.36)+g*22;break
  case 9:val=min(1300,max(0,d-1500)*.002)+ease(1290,1640,d+h*200)*940+u*65;break
  case 10:val=ease(170,530,abs(x+h*810))*(640+360*h)+g*250;break
  case 11:val=-24+max(0,h+.23)*480+g*42;break
  case 12:val=abs(h+u*.21)*680+g*55;break
  case 13:val=(1-abs(h))*1130*ease(0,1,l+.57)+u*266;break
  case 14:val=Math.round((h+.25)*13)*73+u*12;break
  case 15:val=500*ease(.07,.15,h)+g*50;break
  case 16:val=(h+.4)*740+abs(u)*120-160;break
  case 17:val=1800*Math.exp(-((d-1960)**2)/1350000)+val*.5;break
  case 18:val=790*ease(140,190,x+u*130)+u*210;break
  case 19:{
   const wall=ease(.2,.54,g+max(0,h))
   val=820*wall+(h-.15)*245+wall*fractal(x*.005,z*.004,4)*116
   val=mix(max(23+u*7,val),val,ease(650,1480,d))
   val+=wall*(fractal(x*.013+u,z*.009,4)*47-abs(noise(x*.018,z*.021))*24)
   break
  }
 }
 // Offset joint lines and eroded scree slopes break the silhouette even at cruising altitude.
 const ice=i===1||i===10||i===12||i===13
 const a1=fractal(.0085*x+p,.006*z,4),a2=fractal(.024*x-p,.029*z+p,3)
 const major=fractal(.00225*x-p,.00169*z+p,4)
 const rocks=1-Math.abs(a1*1.13+a2*.217)
 const cliffs=max(.0,.61+major)*ease(72,620,abs(val))*(ice?1.1:i===8?.24:.82)
 val+=cliffs*(184*rocks-107+94*major+23*a2)
 if(ice){
   const fins=abs(noise((x+z*.12+major*45)*.043,z*.0096))
   val+=cliffs*(fins*32.-12.)+.18*cliffs*val*major
 }
 if(i===1)val+=(38*a1+12*a2)*ease(114,228,abs(x+z*.28))
 if(i===14||i===4||i===2||i===7)val+=cliffs*(26*noise(x*.043,z*.043)+53*(Math.abs(major)-.28))
 let detailHeight=detail?fractal(.023*x+p,.023*z,4)*2.8+noise(x*.21,z*.21)*.24:0
 // A safe ungraded plain at the survey coordinates with a rough apron outside the footprint.
 return val*range+detailHeight*ease(94,207,d)+.037*noise(x*.41,z*.41)+(.32*a2+.55*a1)*ease(44,125,d)
}
function powridge(x,z,h){return Math.pow(abs(sin(x*.00175+z*.00065+h*2)),4)}
export const waterLevel=w=>w.i===0?-7:-4
export function surface(w,x,z){return w.wet?max(waterLevel(w),height(w,x,z)):height(w,x,z)}
// Seed each tree by its absolute cell. Rendering, landing and pedestrian collision
// can query the same position before a background foliage job has finished.
export const treeSpacing=11
const nearbyTrees=new Map()
let cachedWorld=-1
function localTree(w,i,j){
 if(cachedWorld!==w.i||nearbyTrees.size>=4096){nearbyTrees.clear();cachedWorld=w.i}
 const key=i*10000000+j
 if(!nearbyTrees.has(key))nearbyTrees.set(key,treeAt(w,i,j))
 return nearbyTrees.get(key)
}
export function treeAt(w,i,j){
 const random=rng(Math.imul(i,71337797)^Math.imul(j,19349663)^w.seed)
 const x=(i+.13+random()*.74)*treeSpacing,z=(j+.13+random()*.74)*treeSpacing
 const d=Math.hypot(x,z)
 if(d<(w.i===0?520:225))return
 const grove=fractal(x*.0025+w.seed,z*.0024,4)+.24*noise(x*.016,z*.016)+(w.i===19?.125*(1-ease(680,1380,d)):0)
 if(grove<-.03)return
 const h=height(w,x,z)
 const moisture=habitat(w,x,z,h)
 if(h<2||moisture<.085||random()>ease(-.03,.29,grove)*(.32+.77*moisture))return
 const slope=Math.hypot(height(w,x+3,z)-h,height(w,x,z+3)-h)
 if(slope>2.7)return
 const size=(.56+.74*random())*(w.i===16?10:w.i===3?24:w.i===19?20:17)*(.62+.48*moisture)
 return {x,z,h,size,angle:random()*tau,tone:random(),type:w.i===0&&random()<.78||w.i===19&&random()<.56?0:1}
}
export function trunkAt(w,x,z){
 if(!flora(w))return false
 const a=localTree(w,Math.floor(x/treeSpacing),Math.floor(z/treeSpacing))
 return !!a&&hypot(x-a.x,z-a.z)<.34+.017*a.size
}
// Positions of the six shoe centres in the hull frame (metres).
export const feet=[[-11,-92],[11,-92],[-32,-5],[32,-5],[-31,85],[31,85]]
// Intersect the local vertical of a tilted ship with the terrain. The ramp,
// suspension and suit controller must all agree on this same surface.
export function localGround(w,x,z,alt,rotation,a,b){
 const p=v(a,0,b).applyQuaternion(rotation),up=v(0,1,0).applyQuaternion(rotation)
 let y=0
 for(let i=0;i<6;i++){
  const next=(height(w,x+p.x+y*up.x,z+p.z+y*up.z)-alt-p.y)/up.y
  if(abs(next-y)<.0001||up.y===1)return next
  y=next
 }
 return y
}
// Minimum belly clearance and half width at each station, including the
// stern overhang. Keep the narrower bow separate from the engine pods.
const stations=[[-136,8,6],[-118,13,4.1],[-99,14,3.5],[-80,14,3.5],[-61,15,3.5],[-42,18,3.6],[-23,19,3.8],[0,21,3.9],[22,21,4],[44,21,4.2],[66,21,4.4],[88,20,4.4],[109,18,5],[130,35,6.8],[152,35,7.8],[174,34,8.6],[196,30,10]]
export function clearances(w,x,z,yaw){
 const s=sin(yaw),c=cos(yaw),f=(a,b)=>height(w,x+c*a+s*b,z+c*b-s*a)
 const levels=feet.map(([a,b])=>f(a,b))
 // Centroid (0,-4). Left/right symmetry cancels the cross term.
 let hx=0,hz=0,mean=0,xx=0,zz=0
 feet.forEach(([a,b],i)=>{
  mean+=levels[i]/6;hx+=levels[i]*a;hz+=levels[i]*(b+4)
  xx+=a*a;zz+=(b+4)**2
 })
 hx/=xx;hz/=zz
 const base=mean+4*hz
 const reject=bad=>({mid:base,levels,exit:base,pitch:0,roll:0,bad})
 const wet=y=>w.wet&&y<waterLevel(w)
 if(levels.some(wet))return reject('水面无法支撑起落架')
 if(hypot(hx,hz)>.1584)return reject('坡度超过 9°，请移到缓坡')
 const pitch=-Math.atan(hz),roll=Math.atan(hx*cos(pitch))
 const q=new Quaternion().setFromEuler(new Euler(pitch,yaw,roll,'YXZ'))
 const ground=(a,b)=>localGround(w,x,z,base,q,a,b)
 const offsets=feet.map(([a,b])=>ground(a,b))
 const up=v(0,1,0).applyQuaternion(q)
 const vertical=(a,b,y)=>base+cos(pitch)*sin(roll)*a-sin(pitch)*b+up.y*y
 for(let i=0;i<feet.length;i++){
  levels[i]=vertical(...feet[i],offsets[i])
  if(wet(levels[i]))return reject('水面无法支撑起落架')
 }
 // Find an interval of hull heights that satisfies every hydraulic travel
 // limit, then choose the neutral height unless relief requires extra lift.
 const scale=up.y
 let lo=max(...offsets.map((y,i)=>y-(i<2?2.35:3.1))),hi=min(...offsets)+3.65
 if(lo>hi)return reject('地面起伏超出支脚行程')
 const ramp=ground(-40,-69)
 if(wet(vertical(-40,-69,ramp)))return reject('舷梯出口在水中')
 lo=max(lo,ramp-3.6);hi=min(hi,ramp+4.5)
 if(lo>hi)return reject('左舷舷梯无法落地')
 for(const [b,width,gap] of stations){
  for(const a of [-width,0,width])lo=max(lo,ground(a,b)-gap+.4)
  if(lo>hi)return reject('地形凸起会碰到机腹')
 }
 if(flora(w)&&hypot(x,z)>65){
  const u=Math.floor(x/treeSpacing),j0=Math.floor(z/treeSpacing)
  for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
   if(abs(c*i-s*j)>7||abs(s*i+c*j)>16)continue
   const tree=localTree(w,u+i,j0+j)
   if(!tree)continue
   const dx=tree.x-x,dz=tree.z-z,a=c*dx-s*dz,b=s*dx+c*dz
   if(b< -141||b>198||abs(a)>(b<-52?33:b>124?43:59))continue
   const gap=b>124?7:abs(a)>23?6:3.6
   lo=max(lo,(tree.h+tree.size-base-hx*a-hz*b-gap)*scale)
   if(lo>hi)return reject('下方有树冠，请移到林间空地')
  }
 }
 const mid=base+clamp(0,lo,hi)/scale
 const stroke=feet.map(([a,b])=>localGround(w,x,z,mid,q,a,b))
 const exit=mid+localGround(w,x,z,mid,q,-40,-69)
 for(let i=0;i<feet.length;i++){
  levels[i]=mid-base+vertical(...feet[i],stroke[i])
  if(wet(levels[i]))return reject('水面无法支撑起落架')
  if(stroke[i]<-3.67||stroke[i]>(i<2?2.37:3.12))return reject('地面起伏超出支脚行程')
 }
 const pillar=localGround(w,x,z,mid,q,-16.89,-76)
 return {mid,bad:'',exit,levels,stroke,pitch,roll,pillar}
}
