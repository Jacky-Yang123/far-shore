import {v,clamp,exp,ease} from './math.js'
// Centred on the vessel's mass datum (0, 0, -2). Equal pairs cancel pitch and roll.
// Model coordinates of exit planes, in metres. Specific thrust in m/s².
export const bells=[[-23.8,12.7,-86],[23.8,12.7,-86],[-50.6,16.2,-2],[50.6,16.2,-2],[-52.5,17.4,82],[52.5,17.4,82]]
export const ductRadius=i=>i<2?5.22:6.44
export const flowAxis=(s,i,out=v())=>{
 const angle=s?.cant??.26,tilt=s?.sweep||0,c=Math.cos(angle)
 return out.set(Math.sign(bells[i][0])*Math.sin(angle),-c*Math.cos(tilt),c*Math.sin(tilt))
}
export const exitPoint=(s,i,out=v())=>flowAxis(s,i,out).multiplyScalar(ductRadius(i)*.78).add(v(...bells[i]))
export const liftLimit=42
export function resetDrive(s){
 s.cruiseBrake=false;s.cant=.26;s.sweep=0;s.fanPhase=0;s.fanRPM=0;s.plenum=0;s.forwardJet=0;s.trimX=0
 s.drive=v();s.liftBanks=[0,0,0,0,0,0];s.thrust=s.main=s.lift=s.loadRatio=s.ignition=0
 s.contactLoad=s.onGround?1:0
}
export function environment(s){
 const r=s.w.R+s.alt,G=s.w.g*(s.w.R/r)**2
 const rho=s.w.air*Math.exp(-Math.max(0,s.alt)/(7600*clamp(s.w.air,.44,1.1)))
 const flow=s.vel.clone().sub(v(rho*3.2*Math.sin(s.time*.62),0,rho*.7))
 const drag=flow.multiplyScalar(-Math.min(.8,rho*flow.length()*.00011))
 return drag.add(v(-s.vel.x*s.vel.y/r,s.horiz**2/r-G,-s.vel.z*s.vel.y/r))
}
// Manual and guided controllers submit forces to the same actuator model.
// Body +Y is the lift system. -Z is the main drive. Opposing jets cannot
// share the same nozzle. The ground supplies the remaining normal force.
export function integrate(s,requested,external,dt){
 const body=requested.clone().applyQuaternion(s.rotation.clone().invert())
 if(!s.power)body.setScalar(0)
 body.x=clamp(body.x,-56,56);body.z=clamp(body.z,-110,52);body.y=clamp(body.y,-45,liftLimit)
 const d=s.drive
 if(s.onGround){
  s.ignition=clamp(s.ignition+dt*(body.y>0?1.16:-3))
  body.y*=ease(.08,.94,s.ignition)
  d.x=d.z=0
 }else s.ignition=1
 for(let k of ['x','y','z']){
  d[k]=exp(d[k],body[k],dt,s.onGround?7.5:8.8)
  if(Math.abs(d[k])<.00001)d[k]=0
 }
 // The ducts swivel outboard on the pad and rotate aft during transition.
 // Resolve the net command into paired axial forces plus the stern engines.
 const depart=ease(85,360,Math.max(0,s.agl))
 s.cant=exp(s.cant,.26-.222*depart,dt,3.6)
 const demand=Math.atan2(Math.max(0,-d.z),Math.max(3,d.y))
 const tilt=depart*Math.min(.66,demand*.65)*ease(0,3,-d.z)
 s.sweep=exp(s.sweep,tilt,dt,2.2)
 const projection=Math.cos(s.cant)*Math.cos(s.sweep)
 s.lift=clamp(d.y/(liftLimit*projection))
 const roll=clamp(s.rollRate*.11,-.12,.12),pitch=clamp(s.pitchRate*.14,-.14,.14)
 const headroom=Math.min(s.lift,1-s.lift)
 const force=v(),dir=v()
 for(let i=0;i<6;i++){
  const [x,,z]=bells[i]
  const load=s.lift+headroom*(Math.sign(x)*roll-(z+2)/84*pitch)
  s.liftBanks[i]=load
  force.addScaledVector(flowAxis(s,i,dir),-load*liftLimit/6)
 }
 s.forwardJet=clamp(d.z-force.z,-110,52)
 s.trimX=clamp(d.x-force.x,-56,56)
 force.x+=s.trimX;force.z+=s.forwardJet;force.y+=Math.min(d.y,0)
 force.applyQuaternion(s.rotation)
 s.main=Math.max(0,-s.forwardJet/110)
 const rho=s.w.air*Math.exp(-Math.max(0,s.alt)/7500)
 // In thin air the annular reaction circuit supplies the missing impulse.
 s.plenum=1-ease(.035,.55,rho)
 s.fanRPM=exp(s.fanRPM,Math.sqrt(s.lift)*(1-s.plenum),dt,s.lift>.01?5:1.5)
 s.fanPhase=(s.fanPhase+s.fanRPM*9*dt)%(Math.PI*2)
 s.thrust=clamp(Math.max(s.main*2,Math.abs(s.trimX)/35,Math.abs(d.y)/31,s.forwardJet/46))
 const weight=s.w.g*(s.w.R/(s.w.R+s.alt))**2
 s.loadRatio=Math.max(0,force.y/weight)
 s.contactLoad=s.onGround?clamp(1-s.loadRatio):0
 if(s.onGround){
  if(force.y<=weight)return
  s.onGround=false;s.gearAuto=true;s.shudder=.16
  external.set(0,-weight,0)
 }
 s.vel.addScaledVector(force.add(external),dt)
 s.travel(dt)
}
