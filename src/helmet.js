import * as T from 'three'
import {M,PI,tau,group,round,cyl,box,face,mesh,paint,cos,sin,sphere} from './art.js'
import {pipe} from './machinery.js'
import {transfer} from './stencil.js'
const H=PI*.5
const ceramic=paint(0xc9cbce,.19,.373),selenium=paint(0x858789,.531,.36),orange=paint(0xe48139,.29,.48)
const brass=paint(0xae8051,.817,.304)
const marker=transfer('helmet-info',768,256,({label,frame,rect,line,barcode})=>{
 const i='#242728'
 rect(0,0,768,256,'#d4d1c4')
 frame(13,13,742,230,i,7)
 label('DS 07',46,92,109,i)
 label('EVA     //     CDR',47,196,51,i)
 barcode(462,121,254,81)
 label('C–0186',453,69,56,i)
},.023,.37)
const lock=transfer('visor-release',512,192,({rect,label,bands})=>{
 rect(0,0,512,192,'#20282b')
 bands(0,0,512,38,64)
 label('LOCK    ◀',266,114,84,'#d5cdbd','center')
})
function arc(g,m,r,h,y,z,x){
 mesh(g,new T.TorusGeometry(r,h,6,52),m,x,y,z,0,H)
}
// Every exterior cover sits on a clearance layer around the pressure dome.
// Angular cut-outs expose the elastomer gasket at the faceplate and jaw hinge.
function panel(g,m,a0,a1,b0,b1,d,cut=.019){
 const coords=[],idx=[],uv=[],u=10,v=13
 for(let j=0;j<=u;j++)for(let i=0;i<=v;i++){
  const w=i/v,h=j/u,c=Math.max(0,Math.abs(h-.5)*2-.81)*.143
  let a=a0+(a1-a0)*(w+(1-2*w)*c)+cut*h
  let b=b0+(b1-b0)*h
  let r=d-(j===0||j===u||i===0||i===v?.0021:0)
  const x=(.244+r)*cos(b)*cos(a),y=(.26+r)*sin(b),z=(.252+r)*cos(b)*sin(a)
  coords.push(x,1.542+y,z-.027);uv.push(w,h)
  const k=coords.length/3-1
  if(i&&j)idx.push(k-v-2,k-1,k,k-v-2,k,k-v-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals();mesh(g,geo,m)
}
export function hardHat(g){
 for(let s of [-1,1]){
  const a=group(g)
  const offset=s<0?PI:0
  for(let [u,b,lo,hi,cl] of [
    [-.591,-.413,.264,1.066,selenium],[-.389,-.28,.312,1.048,orange],
    [-.262,.54,.336,1.118,ceramic],[.578,1.205,.421,1.069,ceramic],
    [.443,1.291,-.372,.395,ceramic],[-.518,.347,1.159,1.369,selenium],
    [.382,1.271,1.096,1.371,ceramic]
  ]){
   const b0=offset+(s>0?u:-b),b1=offset+(s>0?b:-u)
   panel(a,M.black,b0-.012,b1+.012,lo-.017,hi+.017,.004,.061*s)
   panel(a,cl,b0,b1,lo,hi,.0086,.061*s)
  }
  const h=group(a,s*.228,1.517,-.043)
  arc(h,M.black,.119,.008,0,0,0)
  arc(h,selenium,.112,.0052,0,0,.021*s)
  arc(h,M.iron,.099,.0041,-.006,0,.032*s)
  arc(h,M.chrome,.078,.0036,-.006,-.004,.046*s)
  arc(h,brass,.039,.0028,-.007,-.005,.072*s)
  for(let j=0;j<30;j++){
   let f=group(h);f.rotation.x=j*tau/30
   box(f,j===4||j===5?orange:M.iron,s*.018,.112,0,.034,.016,.019)
   if(j%3===1){
    cyl(f,M.iron,.034*s,.109,0,.007,.015,12,0,H)
    cyl(f,M.black,.042*s,.109,0,.0032,.002,6,0,H)
   }
  }
  for(let j=0;j<4;j++){
   let f=group(h);f.rotation.x=PI*.25+j*H
   cyl(f,M.chrome,.063*s,.072,0,.0075,.018,12,0,H)
   cyl(f,M.black,.073*s,.072,0,.0049,.0031,6,0,H)
  }
  const lever=group(h,.048*s,.091,-.072);lever.rotation.x=-.37
  round(lever,M.carbon,0,0,0,.021,.043,.094,.009)
  round(lever,orange,.013*s,.004,0,.011,.029,.071,.004)
  for(let i=0;i<6;i++)box(lever,M.iron,.02*s,.004,.021-.009*i,.006,.024,.003)
  let patch=group(g,.193*s,1.666,.082)
  patch.rotation.order='YXZ';patch.rotation.y=s*1.08;patch.rotation.x=-.492
  round(patch,M.iron,0,0,.005,.088,.034,.008,.004)
  face(patch,marker,0,0,.0097,.084,.028)
  let link=group(g,s*.196,1.414,-.168)
  link.rotation.x=.257;link.rotation.y=H*s
  round(link,M.carbon,0,0,0,.144,.067,.031,.012)
  face(link,lock,0,0,.016,.089,.034)
  for(let j of [-1,1])cyl(link,M.chrome,j*.054,0,.017,.008,.004,6,H)
  const tube=[]
  for(let j=0;j<=20;j++){
   const q=-.86+j*.091
   tube.push([s*(.172-.054*q*q),1.541+.209*sin(q),-.111-.163*cos(q)])
  }
  pipe(g,M.black,tube,.008,24)
  pipe(g,selenium,tube.map(([x,y,z])=>[x+.005*s,y,z-.005]),.0031,23)
  pipe(g,M.iron,[[.27*s,1.477,.012],[.254*s,1.473,.051],[.196*s,1.457,.154],[.137*s,1.391,.194],[.172*s,1.285,.162]],.0084,19)
  for(let j=0;j<5;j++)cyl(g,j%2?brass:M.black,.17*s,1.29+j*.006,.164,.014,.006,14)
 }
 const brow=group(g,0,1.679,-.244)
 brow.rotation.x=.48
 round(brow,M.carbon,0,0,0,.191,.056,.058,.016)
 round(brow,ceramic,0,.014,-.026,.177,.031,.037,.009)
 for(let j=-2;j<=2;j++)cyl(brow,j%2?M.glass:M.iron,j*.028,-.008,-.033,.009,.018,12,H)
}
