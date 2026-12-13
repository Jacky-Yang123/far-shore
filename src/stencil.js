import * as T from 'three'
import {M,group,box,cyl,round,rod,face,PI,canvas,cos,sin,rng,paint} from './art.js'
import {finish} from './surfaces.js'
const H=PI*.5
const cache=new Map()
export function transfer(key,w,h,draw,glow=0,weather=.61){
 if(cache.has(key))return cache.get(key)
 const t=canvas(w,h,c=>{
  let rand=rng(w*454+h)
  const label=(txt,x,y,size,col='#dfdfd5',align='left',max=w,weight=600)=>{
   c.font=weight+' '+size+'px "Bahnschrift","Microsoft YaHei UI","Arial",sans-serif';c.fillStyle=col
   c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y,max)
  }
  const line=(x,y,x1,y1,col='#dbd8cf',width=3)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  const rect=(x,y,w,h,col='#e2dfd2')=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const frame=(x,y,w,h,col='#dcded1',width=3)=>{c.lineWidth=width;c.strokeStyle=col;c.strokeRect(x,y,w,h)}
  const barcode=(x,y,w,h,col='#1d1e1e')=>{
    for(let i=0;i<w;){let d=1+Math.floor(rand()*6);rect(x+i,y,d,h,col);i+=d+1+Math.floor(rand()*5)}
  }
  const bands=(x,y,w,h,s,bg='#18191a',fg='#e8a441')=>{
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(x,y,w,h,bg)
   for(let j=-s;j<w+h;j+=s)line(x+j,y,x+j-h*.62,y+h,fg,s*.5)
   c.restore()
  }
  draw({c,w,h,label,rect,line,frame,bands,barcode})
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<Math.floor(w*h/262);i++){
   c.fillStyle='rgba(0,0,0,'+rand()*.62*weather+')'
   c.fillRect(w*rand(),h*rand(),rand()*2.6,rand()*2.6)
  }
  for(let i=0;i<Math.floor(w*h/6372);i++){
   c.globalAlpha=rand()*.62*weather
   const x=w*rand(),y=h*rand()
   line(x,y,x+rand()*56-26,y+rand()*16-12,'#161616',.76+rand()*1.4)
  }
 },false)
 const mat=finish(0xffffff,.08,.54,t,'TRANSFER')
 mat.uniforms.inkPower={value:glow}
 mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide
 cache.set(key,mat)
 return mat
}
export function stencil(p,text,x,y,z,w,h,rx=0,ry=0,col='#dedbd2',em=.06){
 const mat=transfer('glyph'+text+col+em,Math.min(1536,Math.max(192,Math.round(w/h*103))),112,({label,w})=>label(text,w/2,60,91,col,'center',w*.976),em)
 return face(p,mat,x,y,z,w,h,rx,ry)
}
export function masterSwitch(plate,arm,guard,lamps){
 const panel=transfer('power-control',1860,768,({label,line,frame,bands,rect,barcode})=>{
  const ink='#d4d3bf'
  frame(23,20,1814,723,ink,3)
  for(let i=0;i<3;i++){
   let x=930+(i-1)*516
   frame(x-211,45,422,676,ink,3)
   label(['BATTERY  BUS','FLIGHT CONTROL','LIFT  ENABLE'][i],x,690,34,ink,'center')
   label(['舰内供电','飞行控制','升力许可'][i],x,625,56,'#ebeee3','center')
   label('0'+(i+1),x-146,114,30,ink)
   label('I',x+142,204,38,ink)
   label('O',x+142,485,39,ink)
   for(let j of [-1,1])line(x+j*61,544,x+j*109,544)
  }
  bands(48,88,31,590,22)
  label('DC 1',133,224,24,ink,'center')
  label('DC 2',133,519,24,ink,'center')
  for(let k=0;k<8;k++)rect(1774,108+k*36,26,6)
  barcode(1732,476,77,117)
  label('07 B',1771,638,24,ink,'center')
 },.215)
 face(plate,panel,0,.02132,0,.465,.192,-H)
 for(let i=0;i<3;i++){
  let x=(i-1)*.129
  cyl(plate,M.rubber,x,.023,0,.033,.003,48)
  cyl(plate,M.chrome,x,.026,0,.029,.0043,48)
  cyl(plate,M.iron,x,.02845,0,.026,.0078,6)
  for(let r=0;r<3;r++)cyl(plate,M.black,x,.032+r*.002,0,.0186-r*.0011,.0023,48)
  for(let r=0;r<16;r++){
   let k=r*PI/8
   box(plate,M.strut,x+cos(k)*.027,.0286,sin(k)*.027,.00084,.0008,.004,0,-k)
  }
  const a=arm[i]
  cyl(a,M.carbon,0,.033,0,.009,.027,48)
  cyl(a,M.chrome,0,.048,0,.0092,.0047,48)
  for(let k of [0,1,2,3,4]){
   cyl(a,i===2?M.rust:M.cream,0,.056+k*.0045,0,.0128,.0026,48)
  }
  cyl(a,M.dark,0,.076,0,.0107,.0024,48)
  cyl(a,M.ivory,0,.0775,0,.0083,.0012,48)
  round(plate,M.black,x,.023,-.066,.052,.005,.021,.002)
  box(plate,lamps[i],x,.026,-.066,.041,.002,.012)
  for(let j of [-1,1]){
   let u=x+.055*j
   for(let k of [-1,1]){
    let z=k*.068
    cyl(plate,M.strut,u,.024,z,.0084,.005,48)
    cyl(plate,M.chrome,u,.026,z,.006,.0029,48)
   }
  }
 }
 for(let j of [-1,1]){
  cyl(guard,M.iron,j*.038,.003,.003,.009,.03,48,0,H)
  round(guard,M.rust,j*.046,.064,.052,.009,.027,.101,.003)
  round(guard,M.rust,j*.041,.089,.051,.008,.009,.084,.002)
 }
 cyl(guard,M.chrome,0,.004,.002,.005,.122,48,0,H)
 for(let i=0;i<6;i++)box(guard,M.rust,0,.086,.067+i*.0054,.064,.004,.002)
 const badge=transfer('lift-cap',512,302,({w,h,frame,bands,label})=>{
  frame(8,8,496,286,'#efdbc2',6);bands(17,14,478,41,49)
  label('释放锁定',w/2,130,78,'#f8e7ce','center')
  label('LIFT  TO  ARM',w/2,224,44,'#f8e7ce','center')
 },.079,1.2)
 face(guard,badge,0,.0854,.027,.071,.042,-H)
}
