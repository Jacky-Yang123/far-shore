import {transfer,stencil} from './stencil.js'
import {liftFit} from './outfit.js'
import {hatchDetail,sealChamber} from './hatches.js'
import {M,PI,box,group,cyl,rod,label,round,batch,mesh,face,flat,v,abs,clamp} from './art.js'
const H=PI*.5
export function airlock(e){
 const {rooms,wall,interact,panel,sign,block,c}=e,p=rooms[0]
 let doors=[]
 for(let [x,id] of [[-11,'inner'],[-16,'outer']]){
  let a=group(c,x,6,-69)
  let d=group(a)
  for(let s of [-1,1]){
   box(a,M.dark,0,1.71,s*1.65,.54,3.48,.51)
   box(a,M.iron,0,1.535,s*1.488,.619,3.172,.154)
   box(a,M.black,0,1.38,s*1.37,.48,2.79,.102)
   for(let j=0;j<6;j++)box(a,M.amber,0,.29+j*.425,s*1.64,.579,.19,.369,.21)
   box(a,M.cyan,.311*s,1.3,1.52,.02,2.149,.045)
   box(a,M.lamp,0,2.797,s*.621,.557,.053,1.124)
   if(x===-11){wall(p,x,6,-69+s*2.56,1.95,H,4.65,M.strut)}
   for(let t of [-1,1]){
    box(d,M.dark,s*.122,1.384,t*1.134,.078,2.442,.137)
    box(d,M.iron,s*.181,1.361,t*1.133,.126,.25,.322)
    box(d,M.amber,s*.119,.435,t*.622,.021,.204,.749)
   }
   let y=id==='outer'?1.22:1.38
   panel(p,x+.349*s,7.42,-67.367,s*H,id==='inner'?'内舱门':'外舱门',id,M.cyan,2.46)
  }
  for(let y of [.635,2.37])box(d,M.cream,0,y,0,.213,y>2?.84:1.316,2.746)
  for(let s of [-1,1])box(d,M.cream,0,1.62,s*.987,.214,.692,.767)
  for(let y of [1.337,1.919])box(d,M.dark,0,y,0,.261,.096,1.34)
  for(let z of [-.665,.665])box(d,M.dark,0,1.628,z,.267,.629,.113)
  box(a,M.dark,0,3.103,0,.68,.674,3.59)
  box(a,M.iron,0,3.945,0,.392,1.542,3.67)
  hatchDetail(a,d,id)
  doors.push({d:batch(d),id})
 }
 panel(p,-13.5,7.38,-67.08,PI,'平衡舱压','pressure',M.led,2.51)
 panel(p,-14.91,7.38,-70.81,0,'舷梯','ramp',M.led,2.49)
 panel(p,-9.94,7.37,-71.73,0,'头盔密封','suit',M.cyan)
 box(p,M.dark,-13.5,7.41,-66.762,4.69,2.88,.55)
 box(p,M.dark,-13.5,7.41,-71.154,4.69,2.88,.55)
 block(-13.5,-66.762,4.66,.66,6);block(-13.5,-71.154,4.66,.66,6)
 sign(p,-13.15,8.49,-70.832,0,'左舷出口   /   PORT')
 sealChamber(e)
 let gang=group(c,-16,6,-69),rail=group(gang)
 let length=24.739
 box(rail,M.strut,-length/2,-.11,0,length,.201,2.69)
 for(let s of [-1,1]){
  box(rail,M.patina,-length/2,-.15,s*1.27,length,.343,.161)
  rod(rail,M.iron,[-.12,1.02,1.23*s],[-length+.16,1.02,1.23*s],.047)
  rod(rail,M.chrome,[-.12,.59,1.23*s],[-length+.16,.59,1.23*s],.022)
  for(let i=0;i<14;i++)cyl(rail,M.dark,-.15-i*1.877,.51,s*1.23,.041,1.02,10)
 }
 for(let j=0;j<48;j++){
  let x=-(j+.5)*length/48
  box(rail,M.deck,x,.019,0,.476,.049,2.26)
  box(rail,M.iron,x-.245,.023,0,.025,.054,2.26)
  for(let k of [-1,1])if(!(j%3))box(rail,M.lamp,x,.044,1.08*k,.24,.018,.043)
 }
 const safe=transfer('safety-step',1024,128,({label,bands,frame,rect})=>{
  rect(0,0,1024,128,'#222422')
  bands(0,0,176,128,46);bands(848,0,176,128,46)
  label('注意脚下    MIND YOUR STEP',512,67,49,'#e1d7af','center',618)
 },.045)
 const line=transfer('entry-chevron',384,512,({line})=>{
  for(let i=0;i<2;i++){
   line(23,449-i*224,192,286-i*224,'#ecbb58',43)
   line(361,449-i*224,192,286-i*224,'#ecbb58',43)
  }
 },.012)
 for(let s of [-1,1]){
  for(let j=0;j<14;j++){
   let x=-.15-1.877*j
   box(rail,M.strut,x,.096,s*1.231,.186,.303,.146)
   cyl(rail,M.patina,x,.846,s*1.23,.051,.182,10)
   cyl(rail,M.iron,x,.593,s*1.23,.059,.116,12)
   cyl(rail,M.chrome,x,.13,s*1.316,.041,.056,6,H)
   for(let k=0;k<4;k++){
    box(rail,M.dark,x+.17+k*.104,-.103,s*1.356,.053,.164,.011,0,0,.438)
   }
   if(j>0&&j<13)rod(rail,M.iron,[x,.07,1.23*s],[x+1.877,.581,1.23*s],.019,8)
  }
  for(let j=0;j<48;j++){
   let x=-.244-j*length/48
   box(rail,M.iron,x,.034,.883*s,.384,.042,.165)
   cyl(rail,M.chrome,x,.064,.882*s,.032,.023,6)
  }
 }
 const plane=(m,x,w,h)=>{
   let a=face(rail,m,x,.071,0,w,h,-H,-H)
 }
 for(let x of [-23.38,-.702])plane(safe,x,1.55,.192)
 for(let i=0;i<5;i++)plane(line,-2.82-4.625*i,.397,.519)
 batch(rail)
 let pillar=group(c,-16.89,0,-76)
 box(pillar,M.couplings,0,.86,0,.48,1.72,.57)
 box(pillar,M.patina,0,1.674,0,.56,.236,.641)
 box(pillar,M.lamp,0,1.821,0,.477,.067,.59)
 panel(pillar,0,1.255,0,-H,'呼叫舷梯','remote',M.led,2.8)
 const button=e.objects.at(-1).pos.copy(v(-17.22,1.25,-76))
 for(let s of [-1,1]){
  box(pillar,M.iron,0,.92,.275*s,.581,1.461,.077)
  cylinderCap(pillar,s)
 }
 function cylinderCap(p,s){
  for(let y of [.179,.272,.41,1.52])box(p,M.patina,-.265,y,.211*s,.092,.064,.126)
  cyl(p,M.iron,-.12,.02,.28*s,.113,.13,8)
 }
 box(pillar,M.basalt,0,.068,0,.848,.136,.913)
 stencil(pillar,'01',-.269,.629,0,.361,.266,0,-H)
 batch(pillar)
 const guard=box(c,M.amber,-15.86,6.98,-69,.091,.136,2.61)
 return {update(s){
  for(let {d,id} of doors)d.position.y=s[id]*2.873
  guard.visible=s.ramp<.985
  let dy=6-(s.foot?.exit??0)+s.alt
  gang.visible=s.ramp>.001
  gang.rotation.z=Math.atan2(dy,24)
  rail.scale.x=Math.hypot(24,dy)/length*s.ramp
  pillar.visible=s.onGround
  pillar.position.y=s.foot?.pillar??0;button.y=1.25+pillar.position.y
 }}
}
export function lift(e){
 let lift=group(e.c,0,6,-62.24)
 box(lift,M.iron,0,-.087,0,3.48,.174,4.20)
 box(lift,M.grid,0,.005,0,3.05,.014,3.86)
 box(lift,M.dark,0,2.832,0,3.48,.181,4.20)
 for(let s of [-1,1]){
  box(lift,M.cream,1.69*s,1.35,0,.091,2.7,4.15)
  rod(lift,M.chrome,[1.52*s,1,-1.92],[1.52*s,1,1.9],.036)
  box(lift,M.lamp,1.19*s,2.719,0,.159,.045,3.98)
  box(lift,M.led,1.61*s,1.37,-2.081,.07,2.64,.057)
 }
 box(lift,M.dark,0,1.37,1.943,3.42,2.82,.102)
 for(let i=0;i<3;i++){
  let x=(i-1)*.824
  e.panel(lift,x,1.354,1.838,PI,['01 作业','02 居住','03 舰桥'][i],'deck'+i,M.cyan,2.75)
  e.objects.at(-1).lift=true;e.objects.at(-1).pos.z-=62.24
  label(lift,'0'+(i+1),x,1.98,1.86,.452,.33,PI)
 }
 liftFit(lift)
 // Each landing has its own shutter. A second door rides inside the car.
 const doors=[]
 function shutter(parent,deck,z,y,inside){
  const frame=group(parent,0,y,z)
  for(const side of [-1,1]){
   box(frame,M.strut,side*1.415,1.32,0,.59,2.64,.266)
   box(frame,M.iron,side*1.177,1.29,inside?.145:-.145,.14,2.58,.044)
   box(frame,M.lamp,side*1.176,1.42,inside?.17:-.17,.028,1.78,.009)
   for(let j=0;j<2;j++){
    const door=group(parent,0,y,z+(inside?1:-1)*(.048-j*.102))
    const face=inside?1:-1
    box(door,M.iron,0,1.292,0,.582,2.568,.084)
    box(door,inside?M.strut:M.cream,0,1.332,face*.046,.524,2.224,.014)
    box(door,M.dark,0,1.48,face*.056,.525,.251,.01)
    box(door,M.amber,0,1.58,face*.063,.525,.023,.005)
    if(!j)box(door,M.black,-side*.272,1.28,face*.047,.025,2.55,.025)
    if(j)label(door,inside?'A':'0'+(deck+1),0,1.456,face*.064,.26,.119,inside?0:PI)
    for(let i=0;i<4;i++)box(door,M.carbon,0,.32+.038*i,face*.056,.38,.019,.012)
    doors.push({deck,side,j,door:batch(door)})
   }
  }
  box(frame,M.dark,0,2.67,0,3.38,.22,.28)
  box(frame,M.iron,0,.012,0,2.25,.02,.25)
  for(let i=-1;i<=1;i++)box(frame,M.black,0,.025,i*.066,2.23,.005,.015)
  batch(frame)
 }
 batch(lift)
 shutter(lift,-1,-1.797,0,true)
 for(let i=0;i<3;i++)shutter(e.c,i,-64.365,6+i*5,false)
 return {car:lift,doors,update(s){
  lift.position.y=s.liftY
  for(const {deck,side,j,door} of doors){
   const a=deck===-1||abs(s.liftY-(6+deck*5))<.015?s.liftDoor:0
   door.position.x=side*(.291+j*.563+a*(1.124-j*.563))
  }
 }}
}
