import * as T from 'three'
import {group,PI,cos,sin,round,box,cyl,rod,mesh,M,v,batch,face,tau,paint} from './art.js'
import {pipe} from './machinery.js'
import {screw,engrave} from './hardware.js'
import {transfer,stencil} from './stencil.js'
const H=PI/2,thread=paint(0xb59869,.13,.63),ivory=paint(0xb9b39a,.63,.42)
const tags=[]
const placard=transfer('seat-label',704,294,({label,frame,rect,barcode,bands})=>{
 rect(0,0,704,294,'#c4c1ac')
 frame(9,9,686,276,'#333630',4)
 label('DSS  /   FC – 191',22,51,50,'#242523')
 label('抗荷座椅',673,51,38,'#222323','right')
 rect(20,90,665,4,'#252321')
 label('LOAD LIMIT    9.0  G     /    MASS   113  KG',26,124,26,'#262522')
 barcode(26,153,405,99)
 bands(456,151,209,23,26)
 label('478  510  Z',463,218,41,'#262522')
},.05)
function foam(g){
 const p=[],uv=[],idx=[]
 const w=40,h=73
 // Shaped upholstery with padded channels and puckering along each sewn edge.
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  let a=i/w,b=j/h,s=(a-.5)*2
  let x=s*(.198+.019*sin(b*PI)-.012*cos(b*4.8))
  let y=.59+b*.807
  let rib=Math.pow(Math.abs(Math.sin(b*PI*7)),.48)
  let z=.068+b*.114-.036*rib+.036*(s*s)-.022*Math.pow(Math.abs(s),3)
  z+=.007*sin(s*28.+2.3*cos(43*b))*(1-rib)
  p.push(x,y,z);uv.push(a,b)
  let n=i+j*(w+1)
  if(i<w&&j<h)idx.push(n,n+w+1,n+1,n+1,n+w+1,n+w+2)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(g,geo,M.seat)
}
function suspension(g){
 for(let [r,y,h,m] of [[.349,.069,.063,M.strut],[.316,.121,.052,M.rubber],[.249,.167,.05,M.iron],[.199,.238,.141,M.black],[.261,.321,.051,M.dark]]){
  cyl(g,m,0,y,0,r,h,40)
 }
 for(let k=0;k<22;k++){
  let r=k*tau/22
  cyl(g,M.chrome,.325*cos(r),.104,.325*sin(r),.011,.015,6)
  box(g,M.strut,.2*cos(r),.236,.2*sin(r),.014,.138,.017,0,-r)
 }
 for(let s of [-1,1]){
  let X=.248*s
  round(g,M.iron,X,.045,0,.087,.081,.77,.013)
  box(g,M.black,X,.083,0,.023,.013,.687)
  rod(g,M.strut,[X,.123,.263],[X,.36,-.251],.026)
  rod(g,M.chrome,[X,.125,-.298],[X,.36,.154],.017)
  rod(g,M.dark,[X,.125,-.298],[X,.26,-.039],.031)
  for(let z of [-.25,.24]){
   cyl(g,M.iron,X,.27,z,.045,.1,24,0,H)
   cyl(g,M.chrome,X+.053*s,.27,z,.024,.012,8,0,H)
  }
 }
 round(g,M.dark,0,.382,-.007,.68,.122,.677,.049)
 round(g,M.trim,0,.484,-.026,.644,.138,.665,.068)
 for(let i=-2;i<=2;i++){
  round(g,M.seat,i*.099,.549,-.047,.103,.067,.546,.03)
 }
 for(let x of [-.255,.255])round(g,M.trim,x,.54,-.011,.119,.159,.64,.053)
}
export function chair(parent,x,y,z){
 const g=group(parent,x,y,z)
 const command=Math.abs(x)<1
 suspension(g)
 round(g,M.dark,0,1.01,.281,.641,1.103,.143,.063,.131)
 round(g,M.trim,0,1,.207,.565,.955,.164,.072,.14)
 foam(g)
 round(g,M.black,0,1.473,.249,.474,.363,.249,.084,.114)
 round(g,M.trim,0,1.485,.158,.407,.246,.16,.069,.082)
 for(let i of [-1,1]){
  let x=.29*i
  round(g,M.trim,.257*i,.995,.111,.113,.831,.162,.054,.14,0,i*.027)
  pipe(g,thread,[[.23*i,.639,-.011],[.218*i,.898,.021],[.225*i,1.22,.065],[.233*i,1.38,.093]],.0027)
  pipe(g,M.dark,[[.302*i,.517,.18],[.331*i,.78,.215],[.332*i,1.197,.289],[.278*i,1.428,.348],[.2*i,1.57,.345]],.035)
  pipe(g,M.harness,[[.161*i,1.385,.214],[.184*i,1.33,.073],[.221*i,1.087,.006],[.245*i,.891,-.029],[.291*i,.64,-.113]],.019,23)
  round(g,M.iron,i*.243,.912,-.047,.073,.086,.022,.009,.156,0,i*.16)
  round(g,M.carbon,i*.243,.913,-.063,.051,.052,.017,.005,.156)
  box(g,M.amber,i*.243,.918,-.073,.032,.012,.012,.156)
  for(let j=0;j<12;j++)box(g,thread,.157*i,1.4+.016*j,.084+.0028*Math.abs(5-j),.0028,.009,.003)
  // Dampers, harness carabiners and release pins.
  for(let k=0;k<2;k++){
   let a=group(g,i*(.277+k*.038),.875,.348)
   a.rotation.x=.147
   cyl(a,k?M.strut:M.iron,0,0,0,.023,.769,16)
   cyl(a,k?M.amber:M.dark,0,-.039,0,.031,.535,16)
   for(let u of [-1,1])cyl(a,M.chrome,0,-.039+u*.27,0,.034,.018,16)
  }

  box(g,M.iron,.34*i,.644,.023,.064,.305,.403)
  round(g,M.rubber,.367*i,.842,-.028,.137,.081,.667,.033)
  round(g,M.trim,.372*i,.882,-.028,.129,.054,.536,.025)
  for(let k of [-1,1]){
   box(g,M.black,.38*i,.641,k*.113,.084,.354,.086,.15*i)
   cyl(g,M.strut,.421*i,.752,k*.113,.047,.02,20,0,H)
   cyl(g,ivory,.432*i,.752,k*.113,.021,.012,8,0,H)
  }
  round(g,M.dark,.37*i,.513,-.023,.102,.118,.508,.017)
  box(g,M.amber,.416*i,.539,.125,.011,.024,.161)
  box(g,M.rust,.368*i,.866,-.341,.071,.042,.068)
  for(let j=0;j<8;j++)box(g,M.iron,.385*i,.849,-.17+j*.045,.127,.016,.005)
  pipe(g,M.rubber,[[i*.24,.33,.201],[i*.248,.343,.38],[i*.212,.597,.447],[i*.141,.842,.409]],.019)
 }
 let back=group(g,0,1.002,.34);back.rotation.x=.123
 round(back,M.carbon,0,-.042,.012,.487,.884,.088,.041)
 round(back,M.strut,0,-.041,.056,.444,.812,.053,.027)
 round(back,M.dark,0,-.03,.084,.414,.768,.021,.009)
 round(back,M.black,0,.213,.108,.348,.174,.066,.028)
 for(let j of [-1,1]){
  for(let h of [-.38,-.1,.147,.31])screw(back,.19*j,h,.095,.009)
  round(back,M.iron,.13*j,.174,.144,.046,.144,.047,.011)
  cyl(back,M.chrome,j*.131,.191,.17,.016,.01,10,H)
  screw(back,.13*j,.137,.172,.011)
 }
 box(back,M.led,0,.221,.144,.19,.006,.005)
 engrave(back,command?'01   /   COMMAND':x<0?'02   /   NAV':'03   /   SYSTEMS',0,.167,.145,.19,.026)
 for(let i=0;i<6;i++){
  box(back,M.black,0,.072-.033*i,.096,.341,.026,.01)
  box(back,M.iron,0,.081-.033*i,.103,.332,.009,.018,.14)
 }
 face(back,placard,0,-.224,.098,.244,.101)
 for(let x of [-.144,.144]){
  rod(back,M.strut,[x,-.33,.139],[x,-.39,.151],.023)
  cyl(back,M.chrome,x,-.39,.154,.013,.031,12,H)
 }
 rod(back,M.iron,[-.159,-.379,.149],[.159,-.379,.149],.019)
 return batch(g)
}
