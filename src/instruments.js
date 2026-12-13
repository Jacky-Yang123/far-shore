import * as T from 'three'
import {v,PI,sin,cos,clamp,mix,abs,max,canvas,rad,group,box,round,flat,cyl,face,paint,M,rod,label,batch} from './art.js'
const ink='#d4e5e7',dim='#65878f',cyan='#8bd8d0',amber='#ffb568'
export const distance=x=>abs(x)>=10000?(x/1000).toFixed(1)+' km':x.toFixed(0)+' m'
export const speed=x=>abs(x)>=10000?(x/1000).toFixed(2)+' km/s':x.toFixed(1)+' m/s'
import {redraw,lcd} from './avionics.js'
import {screw,engrave,rotary,bezel} from './hardware.js'
export function instruments(){
 let displays=Array.from({length:4},lcd)
 let tick=-1
 function update(s,time){
  let next=Math.floor(time*22)
  if(next===tick)return
  for(let i=0;i<4;i++){
   if(tick>=0&&next!==0&&i!==1&&i!==(next%3===1?0:next%3===2?2:3))continue
   redraw(displays[i].map,i,s)
  }
  tick=next
 }
 function panel(root,x,y,z,i,size=1,ry=0,rx=-.45){
  let a=group(root,x,y,z)
  a.rotation.set(rx,ry,0,'YXZ');a.scale.setScalar(size)
  bezel(a,i,displays[i])
  return a
 }
 return {panel,update,displays}
}
export function switchbank(root,x,y,z,len=6,rx=-1.14,ry=0){
 let p=group(root,x,y,z)
 p.rotation.set(rx,ry,0,'YXZ')
 round(p,M.dark,0,0,0,len*.06+.06,.19,.044,.012)
 for(let i=0;i<len;i++){
  let X=(i-(len-1)/2)*.06
  box(p,i%4?M.lamp:M.led,X,.063,.023,.016,.0028,.002)
  engrave(p,['BATT','LINK','AUX','BUS','COOL','PUMP','GEN'][i%7],X,.044,.0227,.042,.012)
  engrave(p,i%4===0?'AUX':'AUTO',X,-.049,.0226,.032,.009,'#abb1ae')
   cyl(p,M.iron,X,0,.03,.018,.014,8,PI/2)
  cyl(p,M.black,X,0,.04,.012,.014,8,PI/2)
  rod(p,M.chrome,[X,0,.04],[X,(i%3?-.021:.021),.079],.0055)
  cyl(p,i===2?M.rust:i%3===1?M.carbon:M.ivory,X,i%3?-.021:.021,.079,.008,.023,12,PI/2+(i%3?.45:-.45))
  cyl(p,M.chrome,X,0,.034,.0135,.004,14,PI/2)
  }
 for(let j of [-1,1]){
  let X=j*len*.03
  for(let k of [-1,1])screw(p,X,.077*k,.022,.0055)
  rod(p,M.iron,[X,-.054,.02],[X,-.054,.09],.005)
  rod(p,M.iron,[X,-.054,.09],[X,.054,.09],.005)
  rod(p,M.iron,[X,.054,.09],[X,.054,.02],.005)
 }
 return p
}
export {chair} from './seating.js'
