import * as T from 'three'
import {M,v,PI,tau,group,loft,box,cyl,round,sphere,rod,mesh,batch,face,paint,flat,cos,sin,rng} from './art.js'
import {transfer,stencil} from './stencil.js'
import {pipe} from './machinery.js'
const H=PI*.5
const signs=transfer('lift-socket',1024,512,({label,line,bands,barcode,rect,frame})=>{
 const ink='#f6f2df'
 rect(0,0,1024,512,'#343431')
 frame(16,16,992,480,ink,5)
 bands(18,17,991,76,93)
 label('CAUTION',50,161,82,ink)
 label('保持净空',972,167,69,ink,'right')
 line(46,221,982,221,ink,4)
 label('AUTOMATED ACTUATOR',48,286,58,ink)
 label('STAND CLEAR OF HINGE',49,348,40,ink)
 label('DS   07  /    241 A',48,436,44,ink)
 barcode(734,379,238,77,ink)
},.013)
const latch=transfer('access',512,256,({label,frame,line,barcode,rect,bands})=>{
 frame(6,6,499,244,'#dad6bf',7)
 rect(0,0,512,69,'#ded7bb')
 label('热交换器',21,34,44,'#192528')
 label('02   /   AUX',492,34,37,'#192528','right')
 label('HEAT EXCHANGER',17,116,45)
 barcode(22,166,264,46,'#bfd2da')
 bands(322,163,167,58,28)
},.027)
const name=transfer('forward-keel',1840,320,({label,rect,line})=>{
 const i='#e9dfc9'
 label('岱  山',26,172,214,i)
 rect(524,65,10,198,i)
 label('DAISHAN',600,128,129,i)
 label('DEEP   SPACE   SURVEY   VESSEL',607,241,39,i)
 label('07',1784,156,271,i,'right')
 for(let k=0;k<4;k++)line(1372+k*26,230,1326+k*26,94,'#e2a653',15)
},.015)
const hatch=transfer('port-arrow',544,710,({label,c,rect,line,frame,bands})=>{
 const white='#eee9d8'
 rect(0,0,544,710,'#222522');frame(14,14,516,682,white,5)
 label('01',276,215,361,white,'center')
 rect(19,392,506,135,'#efa636')
 label('左舷气闸',272,455,89,'#181917','center')
 label('PORT   EGRESS',271,575,55,white,'center')
 bands(21,625,503,62,76)
},.063)
const cross=transfer('line-drain',384,384,({rect,line,label,frame})=>{
 let k='#ead5a8'
 frame(27,27,330,330,k,12)
 rect(176,74,32,231,k);rect(76,175,230,32,k)
},.005)
export function insignia(p,s){
 const plate=group(p,s*16.816,13.636,-88.15)
 plate.rotation.y=s*H
 round(plate,M.basalt,0,.025,-.13,11.97,2.034,.198,.083)
 face(plate,name,0,.021,-.018,11.284,1.873)
 for(let side of [-1,1])for(let y of [-.78,.78])cyl(plate,M.chrome,5.76*side,y,-.012,.046,.05,6,H)
}
export function legHardware(p,s,z){
 for(let side of [-1,1]){
  const a=group(p,0,0,side*2.21)
  for(let k=-3;k<=3;k++){
   box(a,M.dark,k*.817,.718,-.47*side,.63,.064,2.98)
   box(a,M.strut,k*.817,.768,-.45*side,.58,.082,1.51)
   for(let d of [-1,1])cyl(a,M.iron,k*.817,.741,d*1.54,.107,.142,8)
   box(a,M.ablative,k*.817,.28,side*2.183,.778,.38,.058)
  }
  for(let d of [-1,1]){
   box(a,M.patina,2.733*d,.568,0,.112,.156,3.48)
   for(let k=0;k<6;k++){
    box(a,M.iron,2.874*d,.221,k*.666-1.66,.082,.26,.319)
    cyl(a,M.chrome,2.938*d,.219,k*.666-1.66,.053,.061,6,0,H)
   }
   cyl(a,M.iron,d*2.23,.916,.656*side,.269,.235,16,0,H)
   cyl(a,M.black,d*2.35,.916,.656*side,.177,.128,16,0,H)
   cyl(a,M.patina,d*2.425,.916,.656*side,.101,.066,6,0,H)
  }
  round(a,M.basalt,0,.551,2.029*side,2.21,.299,.214,.044)
  face(a,signs,0,.562,2.145*side,.53,.25,0,side>0?0:PI)
  let pts=[[0,1.33,.88*side],[s*.76,1.01,1.24*side],[s*1.22,1.31,.81*side],[1.41*s,2.29,.59*side],[1.28*s,2.88,side*.31],[s*.91,3.41,side*.19],[.84*s,5.61,side*.21]]
  pipe(p,M.black,pts,.094,30)
  pipe(p,M.iron,pts.map(([x,y,z])=>[x-s*.19,y,z+.139*side]),.057,32)
  rod(p,M.strut,[s*.89,2.31,side*.49],[s*1.62,1.18,side*2.87],.115)
  rod(p,M.chrome,[s*1.57,1.24,side*2.71],[s*1.22,1.78,side*1.61],.131)
  for(let h of [3.73,4.84]){
   box(p,M.strut,s*.888,h,side*.546,.305,.142,.573)
   cyl(p,M.chrome,s*1.059,h,side*.6,.059,.076,6,0,H)
  }
 }
 for(let i=0;i<14;i++){
  const q=group(p);q.rotation.y=i*tau/14
  box(q,M.strut,0,3.38,.867,.168,1.338,.13)
  cyl(q,M.iron,0,2.686,.825,.093,.183,6)
 }
 if(z===-92){
  box(p,M.dark,0,4.616,.33,3.6,.361,5.1)

 }
 const shoe=group(p,s*1.063,1.49,0)
 shoe.rotation.y=H*s
 box(shoe,M.basalt,0,0,.79,1.442,.692,.145)
 face(shoe,signs,0,0,.874,1.27,.638)
}
function dish(p,x,y,z,r,aim){
 const base=group(p,x,y,z)
 cyl(base,M.strut,0,0,0,r*.56,r*.61,24)
 cyl(base,M.iron,0,r*.32,0,r*.58,r*.15,24)
 cyl(base,M.dark,0,r*.5,0,r*.395,r*.32,22)
 const g=group(base,0,r*1.21,0)
 g.rotation.z=aim;g.rotation.y=-aim*.27
 const profile=[]
 for(let j=0;j<=15;j++){
  let t=j/15;profile.push(new T.Vector2(r*t,r*.37*t*t))
 }
 const surface=new T.LatheGeometry(profile,48)
 mesh(g,new T.LatheGeometry(profile.slice().reverse(),48),M.panel)
 mesh(g,surface,M.silver,0,-.038,0)
 mesh(g,new T.TorusGeometry(r,.064,6,52),M.iron,0,.37*r,0,H)
 for(let i=0;i<8;i++){
  const a=group(g);a.rotation.y=i*PI/4
  rod(a,M.iron,[0,-.18,0],[0,.33*r,.99*r],.048)
  if(i%2===0)rod(a,M.iron,[0,.249*r,.77*r],[0,1.01*r,.038*r],.036)
 }
 cyl(g,M.foil,0,r,0,r*.132,r*.282,16)
 cyl(g,M.black,0,.824*r,0,r*.157,r*.117,24)
}
function spine(p){
 const crown=group(p,0,37.5,39)
 loft(crown,M.basalt,[[-35,0,-1.8,6,2],[-19,0,.4,10,4],[3,0,2.8,12,5],[24,0,2,9.5,6],[32,0,.12,6,3]])
 loft(crown,M.hullWarm,[[-24,0,.52,5,.651],[-8,0,3.98,9.6,3.7],[4,0,5.16,10.57,4.78],[13,0,4.36,10.54,4.56],[29,0,1.45,6,3.21]])
 for(let s of [-1,1]){
  const main=group(crown,s*5.33,3.99,6)
  box(main,M.couplings,0,0,0,1.32,2.12,14)
  for(let j=0;j<12;j++){
   let f=group(main,.687*s,.21,j*1.17-6.41)
   box(f,j===1?M.oxide:M.iron,0,0,0,.31,2.49,.258,-.18)
   box(f,M.dark,0,1.2,0,.535,.211,.82)
   if(j%4===0)box(f,M.lamp,.13*s,-1.093,.166,.146,.127,.371)
  }
  box(crown,M.foil,3.9*s,6.72,4.45,1.074,1.256,5.87)
  for(let i=0;i<6;i++)box(crown,M.iron,3.9*s,7.39,2.19+i*.94,1.42,.186,.192)
  loft(crown,M.panel,[[-24,s*4.3,.11,1,.474],[-10,s*5.73,2,2.41,4.14],[-6,s*6.28,1.79,2.49,4.4],[2,s*6.39,1.44,2.36,4]])
 }
 dish(p,-7.36,36.02,4.2,4.6,-.53)
 dish(p,8.1,37.07,64,3.68,.84)
 for(let j=0;j<3;j++){
  let a=group(p,-9.48,34.46,32+j*9.11)
  cyl(a,M.ablative,0,.13,0,3.21,1.58,32)
  cyl(a,M.iron,0,.974,0,3.03,.256,36)
  sphere(a,j===0?M.panel:M.silver,0,1.03,0,2.79,1.289,2.79,32)
  for(let i=0;i<12;i++){
    let t=group(a);t.rotation.y=i*tau/12
    box(t,M.strut,0,1,3.064,.33,.64,.38)
  }
 }
 const tower=group(crown,0,6,2)
 for(let i=0;i<4;i++){
  let a=group(tower);a.rotation.y=i*H
  rod(a,M.silver,[1.3,1,1.3],[.29,13,.29],.107)
  for(let j=0;j<5;j++){
   let w=1.32-j*.198
   rod(a,M.strut,[w,1.4+j*2.29,w],[-w+.18,3.69+j*2.29,w-.18],.071)
   rod(a,M.iron,[w,1.4+j*2.29,w],[-w,1.4+j*2.29,w],.067)
  }
 }
 cyl(tower,M.iron,0,12,0,.531,3.917,14);cyl(tower,M.black,0,14.53,0,.209,3.85,10)
 sphere(tower,M.red,0,16.48,0,.19)
}
function sponson(p,s){
 const yrot=s*H
 let forward=group(p)
 // Faceted leading edge with deep vents and an articulated service train.
 loft(forward,M.ablative,[[-65,18*s,8.7,2,2.76],[-53,25.4*s,10.31,7.8,6.61],[-39,32*s,13.37,13.71,11.4],[-24,36*s,15,13.61,14.2],[-9,39*s,14,11,13]])
 loft(forward,M.panel,[[-61.47,20*s,11.85,2.1,1.51],[-47.66,26.6*s,16.48,7.41,5.28],[-34.2,32*s,19.73,11.22,7.48],[-22.1,33.82*s,20.94,13.03,7],[-9.09,34*s,18.96,12.29,7.16]])
 loft(forward,M.oxide,[[-51,25.86*s,15.7,3,1.72],[-46.2,29.94*s,17.38,3.93,3.91],[-31,37.93*s,19.65,3.27,4.49],[-21,39.47*s,21.07,2.98,5.47]])
 for(let i=0;i<15;i++){
  const a=group(p,s*(22.41+i*.99),11.66+i*.483,-59.49+i*1.487)
  a.rotation.y=s*.593;a.rotation.x=-.18
  box(a,M.basalt,s*.9,0,0,.57,3.91,1.837)
  box(a,M.couplings,s*1.212,-.21,0,.085,2.61,1.784)
  box(a,i===6?M.oxide:M.hullWarm,1.096*s,1.75,0,.601,1.05,1.775)
  box(a,M.dark,s*1.602,.12,.671,.586,4.25,.32,0,0,-s*.21)
  box(a,M.iron,1.31*s,-1.938,0,.317,.273,1.912)
  if(i%4===2)box(a,M.blue,s*1.437,-1.537,.041,.11,.136,1.041)
  if(i>1&&i<9)cyl(a,M.silver,s*1.46,.129,.111,.129,1.95,10,H)
 }
 for(let i=0;i<7;i++){
  const z=-22+i*19,center=(i===0?30:33.6)*s
  let a=group(p,center,28.74+i*.54,z)
  a.rotation.x=-.035
  if(i!==0){
   box(a,M.ablative,s*10.941,-6.9,0,.289,9.61,15.96)
   round(a,i===2?M.oxide:M.hullWarm,s*11.116,-6.691,0,.317,8.31,13.89,.115)
   if(i===4)stencil(a,'DS   07',s*11.29,-6.09,.016,10.34,4.057,0,yrot,'#282a29',0)
   else{
    for(let j=0;j<3;j++){
     const k=group(a,s*11.316,-6.41,-3.94+j*3.98)
     round(k,M.iron,0,0,0,.303,4.23,3.42,.12)
     box(k,M.couplings,.163*s,-.07,0,.095,3.94,3.16)
     if((i+j)%3!==0)round(k,i===2?M.oxide:M.panel,.224*s,.29,0,.185,3.27,3.18,.077)
     box(k,M.black,.337*s,-1.491,0,.169,.28,1.942)
     for(let l of [-1,1]){
      cyl(k,M.chrome,s*.383,-1.506,l*.85,.119,.103,10,0,H)
      box(k,M.dark,s*.376,.58,l*1.37,.153,1.461,.121)
     }
     if(j===1)face(k,latch,.329*s,.05,-.09,1.92,.96,0,yrot)
    }
   }
   for(let j=0;j<20;j++){
    let f=group(a,s*11.219,-3.02,-6.505+j*.68)
    box(f,M.dark,.085*s,0,0,.321,.67,.364,.12)
    if(!(j%6))box(f,M.led,.247*s,.04,.011,.052,.108,.195)
   }
  }
  for(let k of [-1,1]){
   box(a,M.couplings,k*5.21,.027,-.456,1.897,.187,13.713)
   for(let j=0;j<8;j++){
    box(a,(j+i)%6===0?M.foil:M.iron,k*5.16,.27,-6.28+j*1.637,1.677,.38,.276)
    if(!(j%3))box(a,M.shell,k*5.21,.319,-5.63+j*1.637,1.64,.28,.979)
   }
   box(a,M.iron,k*3.92,.114,-5.18,.14,.078,3.87)
  }
  round(a,i===2?M.oxide:M.hullWarm,0,.13,-5.091,7.346,.342,4.021,.145)
  face(a,i===2?cross:latch,0,.306,-5.203,2.8,i===2?2.8:1.4,-H)
  for(let k=-5;k<=5;k++)box(a,k%3===0?M.strut:M.iron,k*1.13,.19,6.91,.83,.535,1.83,.039)
 }
 for(let i=0;i<4;i++){
  const z=14+i*23,x=s*43
  let a=group(p,x,10.936,z)
  loft(a,M.basalt,[[-13.36,-s*2,-.22,3.21,3.27],[-9,.58,-.26,5.43,4.52],[7,.98,.06,6.18,4.83],[10,0,.16,4,3.61]])
  box(a,M.couplings,3.51*s,0,-.5,.756,2.87,19)
  for(let k=0;k<12;k++){
   box(a,M.iron,4.03*s,-.043,k*1.49-8.94,.462,3.29,.426,-.19)
   box(a,k===6?M.oxide:M.basalt,4.37*s,-.043,k*1.49-8.94,.36,3.6,1.238,-.28)
  }
 }
}
function keel(p,s){
 const y=s*H
 for(let i=0;i<9;i++){
  let z=-103.43+i*5.046
  const a=group(p,s*14.51,5.298,z)
  box(a,M.ablative,-2.66*s,-.947,0,7.57,.582,4.932)
  box(a,M.couplings,1.32*s,.003,0,.78,1.339,4.957)
  box(a,M.iron,1.62*s,-.58,.15,.426,.19,4.781)
  box(a,M.strut,1.97*s,.048,-1.957,.55,1.68,.512,0,0,-.18*s)
  if(i!==7){
   round(a,i%4?M.basalt:M.hullWarm,2.06*s,-.04,-.397,.39,1.261,2.565,.117)
   for(let j=-1;j<=1;j++)box(a,M.strut,s*2.295,j*.223,-.403,.106,.128,1.384)
  }
  for(let k=0;k<3;k++){
   const x=1.24-k*.42
   cyl(a,k===1?M.iron:M.black,s*x,-1.04,0,.159,5.03,12,H)
   box(a,M.strut,s*x,-1.163,-2.321,.437,.31,.287)
  }
  if(i===6||i===7)box(a,M.lamp,2.36*s,-.564,.24,.231,.107,1.081)
 }
 if(s===-1){
   let a=group(p,-17.692,7.45,-73.074);a.rotation.y=-H
   round(a,M.basalt,0,.041,-.558,1.865,3.24,1.016,.129)
   face(a,hatch,0,.032,-.025,1.785,2.618)
   for(let d of [-1,1]){
    cyl(a,M.iron,0,1.473*d,-.034,.083,1.737,10,0,H)
    box(a,M.strut,.934*d,0,.01,.093,3.153,.21)
   }
 }
 for(let i=0;i<5;i++){
  let a=group(p,16.948*s,7.771,-100.86+4.7*i)
  a.rotation.y=y
  for(let d of [-1,1])for(let m of [-1,1])cyl(a,M.chrome,.993*d,.61*m,.03,.046,.13,6,H)
  if(!(i%2))face(a,signs,0,.273,.055,.973,.487)
  else face(a,latch,0,.27,.055,1.088,.544)
  box(a,M.dark,.98,.126,.099,.102,.417,.075)
 }
 for(let i=0;i<16;i++){
  let a=group(p,16.65*s,20.928,-100.57+i*2.53)
  box(a,M.basalt,0,0,0,.926,.948,2.491)
  box(a,M.couplings,.46*s,.034,0,.142,.796,2.34)
  box(a,i===6?M.oxide:M.hullWarm,.26*s,.434,0,1.03,.35,2.486)
  box(a,M.iron,.566*s,-.16,-.911,.38,1.092,.192)
 }
}
function prow(p,s){
 const hood=group(p,2.921*s,15.068,-118.147)
 hood.rotation.x=-.1172
 // Modular thermal panels on the visible foredeck below the bridge.
 for(let i=0;i<5;i++){
  for(let j=0;j<3;j++){
   const x=s*(-1.83+j*1.878),z=5.71-i*3.109
   round(hood,(j===1&&i===2)?M.basalt:M.hullWarm,x,.182,z,1.83,.246,3.069,.064)
   if(j===0){
    box(hood,M.ablative,x-s*.86,.315,z,.057,.034,2.961)
    for(let d of [-1,1])box(hood,M.iron,x+.48*s,.328,z+d*1.14,.44,.066,.18)
   }
   if(j===1){
    box(hood,M.dark,x,.303,z,.941,.039,1.684)
    for(let a=0;a<8;a++)box(hood,M.iron,x,.354,z-.685+a*.194,.96,.065,.148,-.291)
   }
   if(j===2)box(hood,M.oxide,x,.316,z,.316,.021,3.106)
  }
 }
 for(let z of [4.41,-3.52]){
  round(hood,M.iron,-1.42*s,.398,z,.875,.25,1.161,.084)
  box(hood,M.dark,-1.42*s,.51,z,.701,.101,.75)
  cyl(hood,M.glass,-1.42*s,.601,z,.276,.107,24)
 }
 for(let j=0;j<3;j++){
  const x=2.916+j*.181
  cyl(hood,j===1?M.iron:M.rubber,x*s,.331,-.11,.075,15.51,12,H)
 }
 for(let j=0;j<14;j++)box(hood,M.strut,3.03*s,.381,-7.28+1.121*j,.681,.123,.086)

 loft(p,M.ablative,[[-139.5,4.1*s,9.31,6.5,2],[-131,10*s,9.5,7.46,4.79],[-119,13.46*s,10.84,8.55,8.11],[-106,15.01*s,11.41,9.46,12.66],[-101,14.64*s,11.55,6.39,11.83]])
 loft(p,M.hullWarm,[[-135,8.46*s,11.61,4,2.1],[-124,13.31*s,13.57,6,4.32],[-111,15.891*s,15,7.68,5.13],[-107,16.21*s,15.16,7.27,5.479],[-102,15.732*s,14,5.15,3.78]])
 for(let i=0;i<9;i++){
  const a=group(p,s*(11.25+Math.min(i,4)*1.39+Math.min(4,Math.max(0,i-4))*.642),10.549+i*.202,-133+i*3.227)
  a.rotation.y=s*(i<4?.412:.192)
  box(a,M.carbon,s*.186,0,0,1.589,2.65,3.211)
  box(a,M.couplings,s*1.014,.06,0,.127,2.34,3.03)
  round(a,i===2?M.oxide:M.hullWarm,s*.65,1.418,.102,1.166,.618,3.254,.111)
  for(let d of [-1,1]){
   box(a,M.strut,s*1.16,.058,1.387*d,.348,2.802,.195,0,0,-.202*s)
   box(a,M.iron,s*1.19,-.856,0,.421,.1,3.178)
  }
  if(i%3!==1)round(a,M.basalt,s*1.15,.24,0,.513,1.24,2.615,.11)
  if(i===0||i===3||i===8)box(a,M.lamp,s*1.42,.268,0,.051,.151,1.413)
 }
 for(let i=0;i<5;i++){
  let a=group(p,s*(7.84+i*.462),13.38+i*.537,-131.71+i*4.048)
  a.rotation.x=-.127
  box(a,M.iron,0,.031,0,2.106,.252,4.36)
  box(a,M.couplings,0,.19,0,1.873,.153,3.866)
  for(let j=0;j<4;j++)box(a,M.dark,0,.314,-1.5+j,2.13,.243,.178)
 }
 const blister=group(p,s*9.36,10.5,-135.53)
 blister.rotation.y=-s*.46
 cyl(blister,M.strut,0,0,0,1.66,1.5,32,H)
 cyl(blister,M.iron,0,0,-.8,1.251,.454,32,H)
 cyl(blister,M.black,0,0,-1.09,1.13,.145,32,H)
 sphere(blister,M.glass,0,0,-1.146,.91,.91,.47,24)
 for(let i=0;i<12;i++){
  let g=group(blister);g.rotation.z=i*PI/6
  box(g,i===1?M.patina:M.strut,0,1.51,-.478,.6,.354,1.31,.174)
  cyl(g,M.chrome,0,1.47,-1.154,.079,.109,6,H)
 }
}
export function dressShip(root){
 const g=group(root)
 spine(g)
 for(let sign of [-1,1]){
  sponson(g,sign)
  keel(g,sign)
  prow(g,sign)
 }
 batch(g)
}
