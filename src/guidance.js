import {place} from './walk.js'
export function footGuide(s){
 let {x,y,z}=s.player,loc=place(s),home=s.returning
 if(loc==='穿梭机库')return z>-43?[0,-45,'前部横通道']:[-9,-64,'机库出口']
 if(loc==='地表')return s.rampGoal?[-40,-69,'舷梯下端']:[-17.2,-76,'左前支脚 · 呼梯柱']
 if(loc==='舷梯')return home?[-14.5,-69,'气闸入口']:[-42,-69,'地表']
 if(loc==='升降机'){
  let dest=home?16:6
  if(Math.abs(s.liftY-dest)<.03&&s.liftDoor>.98)return [0,-68,home?'03 层 · 舰桥通道':'01 层 · 左舷出口']
  return [home?.824:-.824,-60.46,home?'选择 03 层':'选择 01 层']
 }
 if(y>15.5&&home){
  if(z>-92&&Math.abs(x)>2)return [0,-78,'舰桥通道']
  return [0,-106.05,'驾驶席']
 }
 if(y>10.5||home&&x>-10.45&&!s.innerGoal){
  if(Math.abs(x)>3&&z<-86&&y>10.5&&y<15)return [Math.sign(x)*4,-84.94,'餐叙区']
  if(Math.abs(x)>2.3||z<-72)return [0,-69,'升降厅']
  if(Math.abs(s.liftY-y)>.53)return [-1.71,-64.54,'呼叫升降机']
  return [0,-61.2,'升降机']
 }
 if(x>-10.56){
  if(home&&s.innerGoal)return [-10.63,-67.37,'关闭内门']
  if(z<-72||z>-66)return [0,-69,'左舷通道']
  return s.innerGoal?[-12.5,-69,'通过内门']:[-10.63,-67.37,'内舱门']
 }
 if(x>-11.6)return [home?-9:-12.38,-69,home?'离开门槛':'进入气闸']
 if(home){
  if(s.rampGoal)return [-14.91,-70.81,'收回舷梯']
  if(s.outerGoal)return [-15.65,-67.37,'关闭外门']
  if(s.pressure<.99)return [-13.5,-67.08,'恢复舱压']
  if(s.innerGoal)return [-9.64,-69,'通过内门']
  return [-11.35,-67.37,'打开内门']
 }
 if(s.innerGoal)return [-11.35,-67.37,'关闭内门']
 if(s.pressure>.01)return [-13.5,-67.08,'平衡舱压']
 if(!s.outerGoal)return [-15.65,-67.37,'打开外门']
 if(!s.rampGoal)return [-14.91,-70.81,'放下舷梯']
 return [-40,-69,'左舷舷梯']
}
