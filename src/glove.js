import * as T from 'three'
import {group,M,PI,tau,round,box,sphere,cyl,rod,batch,mesh,paint,label,v,sin,cos} from './art.js'
import {pipe} from './machinery.js'
import {maps,finish} from './surfaces.js'
const thermal=M.spacesuit
const thread=paint(0x938870,.03,.86)
const cuff=finish(0x444745,.02,.85,maps.deck,'TEXTILE')
const suede=paint(0x2b2b29,.07,.82)
// Cross-sections follow the centreline of each pressure finger. The clamp, gussets and
// knuckle shells have their own geometry, so the seam catches a separate highlight.
function shell(g,points,width,lift,material,creases=0,tip=false){
 let path=new T.CatmullRomCurve3(points.map(a=>v(...a))),n=46,m=26
 const p=[],uv=[],indices=[],up=v(0,1,0)
 for(let j=0;j<=n;j++){
  let t=j/n,origin=path.getPoint(t),dir=path.getTangent(t)
  let x=dir.clone().cross(up).normalize(),y=x.clone().cross(dir).normalize()
  let fade=1-Math.pow(Math.max(0,(t-.874)/.126),2)*.94
  for(let i=0;i<=m;i++){
   let a=i/m*tau,s=sin(a),c=cos(a)
   let fold=1+creases*(.68*sin(74*t+.78*c)+.32*sin(102*t-.7*s))*Math.pow(1-t,.62)
   let r=fade*fold*(1-.095*t)
   let X=width*r*Math.sign(c)*Math.pow(Math.abs(c),.77)
   let Y=lift*r*Math.sign(s)*Math.pow(Math.abs(s),.76)
   let q=origin.clone().addScaledVector(x,X).addScaledVector(y,Y)
   p.push(q.x,q.y,q.z);uv.push(i/m,t)
   if(j<n&&i<m){let b=j*(m+1)+i;indices.push(b,b+m+1,b+1,b+1,b+m+1,b+m+2)}
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 if(tip){
  // Split a continuous shell at the fingertip. No coplanar overlapping gloves.
  const cut=(tip===2?30:32)*m*6
  geo.clearGroups()
  for(let [start,end,mat] of [[0,cut,material],[cut,indices.length,suede]]){
   let part=geo.clone();part.setIndex(indices.slice(start,end));mesh(g,part,mat)
  }
 }else mesh(g,geo,material)
}
export function glove(parent){
 const g=group(parent)
 shell(g,[[0,-.024,.55],[.016,-.012,.34],[-.004,-.001,.255],[0,0,.214],[0,0,.155]],.091,.079,thermal,.056)
 shell(g,[[0,-.002,.142],[-.004,.006,.095],[-.003,.007,.054],[0,.004,-.003],[.005,-.005,-.04]],.078,.043,cuff,.052)
 for(let i=0;i<4;i++){
  const x=[-.053,-.018,.02,.056][i],y=i===3?.027:i===0?-.008:.002
  let tip=i===3?-.156:-.087-.012*i
  let arc=i===3?.003:-.068
  let path=[[x*.93,.005,.041],[x,y+.008,.005],[x,y+.014,tip*.35],[x+.002,y-.002,tip*.72],[x+.002,arc,tip],[x,arc-.016,tip-.009]]
  if(i!==3){path[3][1]-=.016;path[4][2]+=.014;path[5][2]+=.036}
  let width=i===0?.016:.018
  shell(g,path,width,.021,thermal,.072,1)
  for(let k of [-1,1]){
   let seam=path.slice(0,4).map(([X,Y,Z])=>[X+width*.86*k,Y+.014,Z])
   pipe(g,thread,seam,.00113,11)
  }
  sphere(g,suede,x,y+.031,.006,.016,.008,.029,24)
  round(g,cuff,x,y+.039,.003,.026,.007,.031,.003,-.14)
  for(let j=0;j<4;j++)box(g,M.rubber,x,y+.043,-.008+.006*j,.018,.002,.002,-.14)
  for(let k=0;k<3;k++){
   let z=tip*.4-k*.0048
   rod(g,suede,[x-.013,y+.035-k*.0006,z],[x+.013,y+.035-k*.0006,z],.0027)
  }
 }
 const thumb=[[.036,-.012,.094],[.074,-.019,.029],[.096,-.04,-.006],[.091,-.064,-.041],[.078,-.07,-.056]]
 shell(g,thumb,.022,.025,thermal,.055,2)
 for(let j=0;j<6;j++)cyl(g,j===3?M.amber:j%2?M.strut:M.rubber,0,.001,.122+j*.016,.081+(j%2)*.003,.013,32,PI/2)
 round(g,M.rubber,-.003,.051,.078,.119,.013,.069,.006)
 round(g,M.strut,-.003,.056,.078,.106,.011,.057,.005)
 round(g,M.carbon,-.003,.063,.078,.094,.005,.046,.002)
 label(g,'EVA   /   07',-.005,.066,.081,.073,.013,0,'#dbd7c9','',-PI/2)
 for(let s of [-1,1]){
  box(g,M.amber,.05*s,.063,.078,.005,.004,.036)
  for(let j=0;j<13;j++){let z=.017+j*.0068;box(g,thread,.061*s,.042,z,.0016,.0016,.0035)}
 }
 return batch(g)
}
