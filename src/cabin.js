import {deckLife} from './deckLife.js'
import {hangar} from './carrier.js'
import {outfit} from './outfit.js'
import {wayfinding,terminal} from './wayfinding.js'
import * as T from 'three'
import {M,group,PI,cos,sin,v,box,cyl,rod,round,face,paint,flat,label,batch,light,clamp,smooth,mix,sphere,rng,canvas,abs,min,max} from './art.js'
import {windshield} from './optics.js'
import {furnishings} from './furnish.js'
import {chair,instruments,switchbank} from './instruments.js'
import {quarters,hold} from './rooms.js'
import {airlock,lift} from './mechanisms.js'
const H=PI/2,sides=[-1,1]
export const SEAT=v(0,17.36,-106.22)
export function makeCabin(root){
 const inst=instruments(),c=group(root),rooms=[],objects=[],solids=[],spot=[],doorways=[]
 const env={c,inst,rooms,objects,solids,spot,doorways}
 const floors=[6,11,16]
 function interact(name,x,y,z,action,r=1.9){objects.push({name,pos:v(x,y,z),action,r})}
 function block(x,z,w,d,y,h=3){solids.push({x,z,X:w/2,Z:d/2,y,h})}
 function wall(p,x,y,z,len,angle=0,h=4.68,m=M.cream){
  let a=group(p,x,y,z);a.rotation.y=angle
  const n=Math.ceil(len/2.25),w=len/n
  box(a,M.dark,0,h/2,0,len,h,.16)
  for(let i=0;i<n;i++){
   let X=(i+.5)*w-len/2
   round(a,m,X,h*.531,.087,w-.032,h*.85,.083,.029)
   box(a,M.dark,X,h*.212,.151,w-.024,.068,.06)
   box(a,M.iron,X,h*.194,.156,w-.023,.016,.055)
   if(w>.9){
    box(a,M.grid,X,.297,.132,w*.81,.14,.025)
    for(let k of sides){
      box(a,M.iron,X+k*(w*.5-.073),1.32,.14,.026,.107,.022)
      box(a,M.dark,X+k*(w*.5-.073),1.64,.14,.02,.04,.026)
    }
   }
  }
  box(a,M.carbon,0,.082,.111,len,.164,.084)
  box(a,M.iron,0,h-.17,.138,len,.22,.13)
  if(len>1.9)box(a,M.lamp,0,.18,.148,len-.4,.018,.014)
  block(x,z,abs(cos(angle))*len+.29,abs(sin(angle))*len+.29,y,h)
  return a
 }
 const panels=[]
 function panel(p,x,y,z,rot,text,key,col=M.cyan,r=2){
  return terminal(p,x,y,z,rot,text,key,col,r,interact,panels)
 }
 function strip(p,x,y,z,width,length,col=M.lamp){
  box(p,M.black,x,y,z,width+.115,.085,length+.07)
  box(p,col,x,y-.047,z,width,.023,length)
 }
 const sign=wayfinding
 const flooring=M.deck
 function slab(p,x,y,z,w,d,m=flooring){
  box(p,M.dark,x,y-.116,z,w,.217,d)
  let a=face(p,m,x,y,z,w,d,-H)
  a.geometry=a.geometry.clone()
  const uv=a.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/1.2,uv.getY(i)*d/1.2)
 }
 Object.assign(env,{interact,block,wall,panel,strip,sign,slab})
 // The stairwell is open across all decks. The lift has its own moving floor.
 for(let k=0;k<3;k++){
  let y=floors[k],p=group(c),top=k===2
  rooms.push(p)
  
  // cut out the stair path from the main deck

  slab(p,0,y,-93.1,31.68,33.8)
  slab(p,-6.04,y,-71.15,19.6,10.1)
  slab(p,11.36,y,-71.15,8.96,10.1)
  slab(p,0,y,-65.23,31.68,1.74)
  slab(p,-8.817,y,-62.18,14.04,4.36)
  slab(p,8.817,y,-62.18,14.04,4.36)
  if(k===0)slab(p,5.32,y,-71.15,3.12,10.1)
  if(top){box(p,M.strut,0,y+3.85,-85,31.7,.3,50)}
  // edge and observation / work room windows
  let ht=top?3.69:4.76
  if(k===1){
   wall(p,-13.4,y,-60,4.8,PI,ht,M.dark)
   wall(p,4.4,y,-60,22.8,PI,ht,M.dark)
   box(p,M.dark,-9,y+4.1,-60,4,1.25,.27)
  }else wall(p,0,y,-60,31.6,PI,ht,M.dark)
  if(k!==0)wall(p,-15.66,y,-85,49.5,H,ht)
  else{
   wall(p,-15.66,y,-90.4,38.8,H,ht)
   wall(p,-15.66,y,-63.52,7.04,H,ht)
  }
  if(!top)wall(p,15.66,y,-85,49.5,-H,ht)
  if(top){
   wall(p,15.61,y,-85,49.5,-H,.76,M.iron)
   box(p,M.iron,15.64,y+3.42,-85,.37,.67,49.5)
   for(let i=-108;i<-60;i+=4)box(p,M.iron,15.65,y+1.87,i,.48,2.46,.29)
  }else wall(p,0,y,-109.85,31.65)
  // Stanchions and removable acoustic baffles.
  for(let i=0;i<10;i++){
   let z=-62.43-4.86*i
   for(let x of [-10,-3,10,3]){
    if(top&&z<-91)continue
    let X=x===3?2.84:x
    box(p,M.strut,X,y+ht-.11,z,.18,.2,4.79)
    box(p,M.dark,X,y+ht-.24,z,.098,.087,4.78)
   }
   if(!top||z>-92)for(let x of [-1.36,1.36,-12.7,12.7]){
    let Y=top?y+3.12:y+3.3
    strip(p,x,Y,z,.127,3.88,k===1?M.lamp:M.blue)
    box(p,M.dark,x,Y+.24,z,.43,.46,4.55)
   }
   if(!top||z>-91)box(p,M.iron,0,y+ht-.14,z-2.4,31.44,.32,.18)
   if(z<-66&&z>-92)for(let j of sides){
    box(p,M.amber,j*1.95,y+.009,z,.045,.014,4.7)
    box(p,M.ivory,j*1.84,y+.009,z,.032,.014,2.43)
    for(let a=0;a<4;a++)box(p,M.strut,j*2.24,y+.012,z-1.65+1.1*a,.44,.018,1.036)
   }
  }
  for(let s of sides){
   wall(p,s*1.92,y,-62.1,4.16,-s*H,ht,M.iron)
   box(p,M.dark,s*1.72,y+1.45,-64.28,.38,2.9,.35)
   box(p,M.led,s*1.49,y+1.5,-64.41,.041,2.39,.056)
   for(let j of [3.7,6.95]){
    let x=j
    if(s===1){block(x,-71.15,.181,10,y,3);rod(p,M.chrome,[x,y+1,-76.14],[x,y+1,-66.17],.044)
     for(let i=0;i<6;i++)cyl(p,M.strut,x,y+.5,-76.1+i*1.97,.032,1,8)}
   }
  }
  sign(p,0,y+2.79,-64.56,PI,['01   /   作业甲板','02   /   居住甲板','03   /   舰桥甲板'][k])
  panel(p,-1.71,y+1.42,-64.51,PI,'呼叫升降机','call'+k,M.led,2.4)
  sign(p,-5.3,y+2.48,-60.25,PI,['出舱气闸   →','勘测室   →','主 舰 桥   ↑'][k])
  if(k>0){
   for(let i=0;i<25;i++){
    let z=-76.2+(i+.5)*.404,Y=y-(i+1)*.2
    box(p,M.strut,5.32,Y-.101,z,3.04,.202,.408)
    box(p,M.grid,5.32,Y+.004,z,2.88,.012,.374)
    box(p,M.amber,5.32,Y+.011,z+.17,3.02,.018,.044)
    if(i%3===0)box(p,M.lamp,3.934,Y+.023,z,.21,.013,.057)
   }
   for(let x of [3.87,6.77]){
    rod(p,M.iron,[x,y+.98,-76.16],[x,y-4.02,-66.13],.045)
    for(let i=0;i<9;i++)cyl(p,M.iron,x,y+.47-i*.62,-76.12+i*1.24,.028,1.045,8)
   }
  }
 }
 hangar(env)
 bridge(env)
 windshield(c)
 quarters(env)
 hold(env)
 outfit(env)
 deckLife(env)
 const updateFurnishings=furnishings(env)
 for(let room of rooms)batch(room)
 const locks=airlock(env),elevator=lift(env)
 const lights=[
  light(c,0xffedcf,0,19,-106,13,9),
  light(c,0x9ed7ff,0,17.5,-107.5,2.6,3.8),
  light(c,0xffd9ac,0,19,-98,23,11),
  light(c,0xcce8ff,0,18.7,-78,36,14),
  light(c,0xffddb4,0,18.7,-66,31,12),
  light(c,0xd7eaff,-10,8.6,-69,17,11)
 ]
 lights[0].userData.cabinKey=true
 let luminous=lights.map(a=>a.intensity),ranges=lights.map(a=>[a.distance,a.color.clone()])
 return {...env,locks,elevator,lights,update(s,t){
   lights.forEach((a,i)=>{a.distance=ranges[i][0];a.color.copy(ranges[i][1])})
   inst.update(s,t)
   for(let draw of panels)draw(s)
   updateFurnishings(s)
   env.pilot.position.set(0,16,-106.22+.56*s.standing)
   env.pilot.rotation.y=-s.standing*1.36
   locks.update(s);elevator.update(s)
   let q=s.mode==='walk'?s.player:SEAT
   env.printLight.visible=s.mode==='walk'&&q.y>10&&q.y<15&&q.x>3
   env.printLight.intensity=s.reading?3.6:1.6
   lights[0].intensity=12
   let around=[[-2,1,-106],[-1,1.5,-107.5],[0,2.7,-98],[0,2.85,-78],[0,2.68,-66],[-10,2.6,-69]]
   if(s.mode==='walk'){
    let deck=clamp(Math.round((q.y-6)/5),0,2)
    for(let i=0;i<6;i++){
     let a=lights[i],y=deck*5+6
     let data=around[i]
     a.position.set(data[0],y+data[1],data[2])
     if(i===0){a.position.set(Math.round(q.x/4)*4,y+2.79,Math.round((q.z+2)/5)*5-2);a.intensity=s.dim||deck===1&&!s.dining||!deck&&!s.cargo?1.1:deck===2?11:8.9;
     if(deck===0&&q.x< -10&&Math.abs(q.z+69)<2)a.position.set(-13.27,8.68,-69.1);a.color.set(deck===1?0xffd09c:0xe3edfa)}
     if(i===1){a.position.set(Math.round(q.x/6)*6,y+2.9,Math.round(q.z/7)*7);a.intensity=s.dim?1.1:5.6}
     if(i===4){a.position.set(8.56,13.27,-81.13);a.intensity=deck===1&&s.reading?17:0}
     if(i===5)a.position.set(-13.57,8.5,-69)
     if(i<2&&q.y<5.71&&q.x< -16)a.intensity=0
    }
   }else{lights.forEach((a,i)=>{let [x,y,z]=around[i];a.position.set(x,i===5?8.6:16+y,z);a.intensity=luminous[i]})
    lights[0].position.set(0,19,-106)}
   const insideBay=s.mode==='walk'&&q.y>10.5&&q.y<11.6&&q.z>-73
   env.hangar.visible=insideBay||s.mode==='walk'&&q.z<-60&&q.y>10&&q.y<12
   if(insideBay&&q.z>-60){
    for(let i=0;i<6;i++){
     const a=lights[i],bank=i%2?-1:1
     const z=Math.floor(i/2)*23-34
     a.position.set(bank*4.52,17.73,z)
     a.color.set(i%3===1?0xffe3bb:0xd2e6ff)
     a.intensity=96;a.distance=24
    }
    lights[0].position.set(q.x,q.z< -48?14.06:16.59,q.z)
    lights[0].intensity=q.z< -48?13:61
   }
   env.dynamic?.(s,t)
 }}
}
function bridge(env){
 let {rooms,c,inst,interact,wall,block,strip,sign,panel}=env
 let p=rooms[2]
 // Triple armoured windscreen. Curved rails, recessed console and glare shield.
 for(let s of sides){
  wall(p,11.95*s,16,-109.76,7.75,0,3.72,M.strut)
  wall(p,8*s,16,-101.12,17.2,-s*H,3.71,M.dark)
  wall(p,s*9,16,-92.42,13.75,PI,3.66,M.strut)
  for(let i=0;i<4;i++){
   let z=-94.16-i*3.79
   round(p,M.carbon,6.68*s,17.44,z,2.29,2.85,3.48,.08)
   for(let j=0;j<6;j++){
    box(p,M.strut,5.47*s,16.5+.367*j,z,.129,.296,3.09)
    for(let k=0;k<9;k++)box(p,k%4?M.iron:M.led,5.39*s,16.5+.367*j,z-1.1+.19*k,.031,.034,.112)
   }
   block(6.68*s,z,2.6,3.53,16)
  }
  for(let x of [2.29,5.88]){
   let a=group(p,s*x,17.95,-109.77)
   a.rotation.z=s*.155
   round(a,M.carbon,0,0,0,.246,4.38,.51,.04)
   box(a,M.iron,0,0,.284,.176,4.3,.12)
   box(a,M.dark,0,0,.357,.103,4.3,.04)
   for(let i=0;i<9;i++)cyl(a,M.chrome,0,-1.66+i*.44,.397,.021,.02,8,H)
   for(let d of sides)rod(a,M.strut,[d*.156,-1.8,0],[d*.156,1.8,0],.028)
   box(a,M.lamp,0,1.18,.374,.036,.34,.022)
   box(a,M.amber,0,.98,.376,.14,.032,.021)
  }
  for(let i=0;i<6;i++){
    let z=-108+i*2.62
    box(p,M.strut,s*2.22,19.31,z,.31,.75,2.56)
    box(p,M.carbon,s*1.33,19.55,z,1.56,.37,2.53)
    strip(p,s*1.32,19.31,z,.067,2.1)
    for(let x of [3.7,4.2,4.5])cyl(p,M.iron,x*s,19.43,z,.095,2.66,10,H)
  }
  // Outboard crew consoles
  for(let j=0;j<2;j++){
   let x=3.57*s,z=-105.91+j*6.25
   round(p,M.strut,x,16.55,z-1.1,2.65,1.1,1.32,.11)
   round(p,M.carbon,x,17.13,z-1.1,2.73,.23,1.46,.065)
   inst.panel(p,x,17.42,z-1.14,j===0?2:0,1.33,0,-.51)
   switchbank(p,x+.89,17.31,z-1.05,5)
   chair(p,x,16,z)
   block(x,z-.58,2.75,2.59,16)
  }
 }
 box(p,M.dark,0,16.25,-109.61,16,.5,.66)
 box(p,M.iron,0,16.54,-109.61,16,.09,.7)
 box(p,M.strut,0,19.51,-109.61,16,.75,.88)
 box(p,M.dark,0,19.08,-109.61,16,.165,.96)
 box(p,M.black,0,18.975,-109.61,16,.054,1.11)
 for(let x=-6;x<7;x+=1.18)box(p,M.lamp,x,19.184,-109.14,.63,.029,.036)
 // angled overhead circuit panel
 let over=group(p,0,18.54,-107.82);over.rotation.x=.65
 round(over,M.dark,0,.08,0,3.79,.79,.36,.065)
 for(let i=-3;i<=3;i++)switchbank(over,i*.493,-.104,.194,6,0)
 for(let i=0;i<32;i++)box(over,i%3?M.iron:M.led,-1.58+i*.102,.072,.201,.055,.069,.043)
 for(let s of sides){
   rod(p,M.iron,[s*1.69,18.34,-107.65],[s*2.35,19.61,-108.51],.083)
   rod(p,M.chrome,[s*1.69,18.34,-107.65],[s*2.22,19.27,-108.26],.096)
 }
 round(p,M.dark,0,16.44,-108.17,2.9,.86,1.24,.089)
 round(p,M.carbon,0,16.862,-108.02,2.77,.138,1.12,.05)
 round(p,M.strut,0,16.94,-107.85,2.64,.071,.41,.023)
 box(p,M.black,0,16.998,-107.858,2.59,.08,.12)
 inst.panel(p,0,16.70,-107.38,1,1.15,0,-.435)
 for(let s of sides){
   inst.panel(p,s*.846,16.70,-107.276,s===1?2:0,1.07,-s*.304,-.445)
   let a=group(p,s*.87,16.45,-106.46)
   a.rotation.y=-s*.097
   round(a,M.strut,0,-.21,-.12,.61,.73,1.31,.046)
   round(a,M.carbon,0,.184,-.105,.592,.08,1.35,.039)
   switchbank(a,0,.256,-.52,7,-H)
   if(s>0)switchbank(a,0,.256,-.29,7,-H)
   block(s*.746,-106.9,.65,1.37,16)

 }
 let lever=group(c,.73,16.74,-106.74)
 for(let i of sides)rod(lever,M.iron,[i*.064,0,0],[i*.064,.195,-.111],.021)
 round(lever,M.rubber,0,.211,-.122,.219,.076,.083,.024)
 box(lever,M.amber,0,.213,-.076,.172,.022,.01)
 env.dynamic=s=>{lever.rotation.x=-.65*s.thrust}
 env.pilot=chair(c,0,16,-106.22)
 block(0,-106.09,.84,1.03,16)
 block(0,-108.25,2.87,1.5,16)
 interact('坐入驾驶席',0,17.04,-106.03,'sit',2.24)
 for(let s of sides){
   box(p,M.iron,.26*s,16.023,-106.18,.092,.041,2.54)
   box(p,M.amber,1.16*s,16.018,-106.87,.053,.025,2.84)
   box(p,M.iron,2.2*s,17.39,-92.42,.34,2.8,.47)
 }
 sign(p,0,18.71,-92.18,0,'03    /    主舰桥   BRIDGE')
 sign(p,0,18.71,-92.74,PI,'航图台    ·    升降厅   ↑')
 // Navigation table, central walkway on the starboard side.
 round(p,M.strut,-2.29,16.47,-86.7,2.8,.94,2.16,.13)
 round(p,M.black,-2.29,16.99,-86.7,3.11,.16,2.4,.046)
 inst.panel(p,-2.29,17.146,-86.7,2,3.84,0,-H)
 interact('查看航图',-2.29,17.27,-86.7,'map',3.23)
 block(-2.29,-86.7,3.11,2.41,16)
 panel(p,14.86,17.42,-82,-H,'观景灯光','dim')
 panel(p,14.86,17.42,-84,-H,'遮光帘','blind')
 for(let z=-90;z<-63;z+=4)round(p,M.rubber,13.19,16.43,z,.83,.86,2.69,.116)
 for(let z=-90;z<-63;z+=4)block(13.19,z,.83,2.69,16)
}
