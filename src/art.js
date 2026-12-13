import * as T from 'three'
import {finish,maps} from './surfaces.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {PI,sin,cos,abs,pow,min,max,sqrt,atan2,hypot,tau,rad,rng,v,clamp,mix,smooth,ease,exp} from './math.js'
export * from './math.js'
export function group(p,x=0,y=0,z=0){let g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
export function canvas(w,h,draw,srgb=true){
 let c=document.createElement('canvas'); c.width=w;c.height=h
 let ctx=c.getContext('2d');draw?.(ctx,w,h)
 let m=new T.CanvasTexture(c)
 if(srgb)m.colorSpace=T.SRGBColorSpace
 m.anisotropy=8
 return m
}
export function tile(type){
 let r=rng(68)
 let m=canvas(1024,1024,(c,w,h)=>{
 let d=c.createImageData(w,h)
 for(let i=0;i<d.data.length;i+=4){let a=218+r()*36
 d.data.set([a,a,a,255],i)}
 c.putImageData(d,0,0)
 for(let i=0;i<4400;i++){
  let x=r()*w,y=r()*h
  c.fillStyle='rgba(22,25,30,'+r()*.04+')'; c.fillRect(x,y,1+r()*3,r()*156)
 }
 if(type==='grille'){
  for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=16){
   c.fillStyle='#242529';c.fillRect(x,y,25,11);c.fillStyle='#53575a';c.fillRect(x,y,25,3)
  }
 }
 if(type!=='armor')return
 function line(x,y,W,H){
   c.fillStyle='#45403a';c.fillRect(x,y,W,H)
   c.fillStyle='#fff';c.fillRect(x+2,y+2,W,H)
 }
 for(let x=0;x<1024;x+=256)for(let y=0;y<1024;y+=256){
 c.fillStyle='rgba(18,21,26,'+r()*.14+')';c.fillRect(x,y,256,256)
 line(x,y,256,2);line(x,y,2,256)
 if(r()>.5)line(x+96,y,2,256)
 for(let j=0;j<4;j++){
 let X=x+10+232*(j%2),Y=y+10+232*(j>>1)
 c.fillStyle='#666'; c.fillRect(X,Y,4,4)
 }
 if(r()>.5){c.fillStyle='#88847c';c.fillRect(x+21,y+12,52,9)
 c.fillStyle='#343434';for(let k=0;k<6;k++)c.fillRect(x+25+k*8,y+14,3,6)}
 if(r()>.72){for(let k=0;k<6;k++)line(x+142,y+156+8*k,72,5)}
 }
 })
 m.wrapS=m.wrapT=T.RepeatWrapping
 return m
}
const steel=tile('steel'),armor=maps.hull,grille=tile('grille')
export function paint(color,metalness=.35,roughness=.58,map=steel){
 return finish(color,metalness,roughness,map||steel,map===armor?'ARMOR':map===maps.service?'WORKS':map===maps.deck?'FLOOR':map===maps.hull?'CERAMIC':!map?'GLASS':map===steel?'BASE':'MAPPED')
}
export const flat=(c,n=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(n),side:T.DoubleSide})
export const M={
 hullWarm:finish(0xcfcdc1,.28,.51,maps.shuttle,'ARMOR'),oxide:finish(0xad4d21,.25,.58,maps.shuttle,'ARMOR'),
 panel:finish(0xfafaf4,.31,.43,maps.shuttle,'ARMOR'),basalt:finish(0x434750,.39,.48,maps.shuttle,'ARMOR'),
 spacesuit:finish(0xcac9c7,.051,.83,maps.nomex,'FABRIC'),bag:finish(0xe0e3e4,.016,.81,maps.locker,'BAG'),
 rack:finish(0xdbe0e3,.48,.43,maps.rack,'EQUIPMENT'),couplings:finish(0xbeb7ac,.67,.47,maps.truss,'PLENUM'),
 ablative:finish(0x939397,.12,.77,maps.blackTile,'TILE'),foil:finish(0xdba966,.82,.41,maps.blanket,'FOIL'),
 silver:finish(0xc7c6bf,.74,.41,maps.blanket,'FOIL'),wool:finish(0x494943,.02,.87,steel,'CLOTH'),
 harness:finish(0x36393b,.02,.82,steel,'CLOTH'),trim:finish(0x353333,.08,.53,steel,'TEXTILE'),
 wood:finish(0xe3bf9b,.01,.52,steel,'WOOD'),patina:finish(0xc98231,.39,.46,steel,'PATINA'),
 ivory:finish(0xe0dfd2,.26,.43,maps.panels,'CERAMIC'),white:finish(0xf4efe6,.16,.4,maps.panels,'CERAMIC'),cream:finish(0xb7b3a4,.32,.54,maps.panels,'CERAMIC'),works:paint(0xc9d2dc,.58,.49,maps.service),deck:paint(0xd8dfed,.43,.44,maps.deck),
 shell:paint(0xd6d3c9,.36,.52,armor),iron:paint(0x6d7377,.78,.42),strut:paint(0x4d5459,.61,.41),dark:paint(0x282e33,.54,.51),carbon:paint(0x151a1f,.2,.53),black:paint(0x080a0c,.18,.61),grid:paint(0x444649,.65,.48,grille),chrome:paint(0xbcc1bf,.9,.26),amber:paint(0xc88329,.34,.47),gold:paint(0xebb04e,.35,.48),rust:paint(0xae4726,.44,.46),seat:finish(0x684f3c,.03,.69,steel,'TEXTILE'),rubber:paint(0x202124,.05,.77),
 blue:flat(0xa4e2ff,3),lamp:flat(0xffedbd,4),red:flat(0xff3518,5),led:flat(0xff9e38,3),cyan:flat(0x7ff6dc,2.2),glass:paint(0x142736,.72,.13,null)
}
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),geos=new Map()
export function mesh(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.rotation.set(rx,ry,rz,'YXZ')
 a.castShadow=a.receiveShadow=!!m.engineFinish;return a
}
export function box(p,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let a=mesh(p,cube,m,x,y,z,rx,ry,rz);a.scale.set(w,h,d);return a
}
export function round(p,m,x,y,z,w,h,d,r=.04,rx=0,ry=0,rz=0){
 let id=[w,h,d,r].join(',')
 if(!geos.has(id))geos.set(id,new RoundedBoxGeometry(w,h,d,r>.125&&max(w,h,d)>2?2:1,r))
 return mesh(p,geos.get(id),m,x,y,z,rx,ry,rz)
}
export function face(p,m,x,y,z,w,h,rx=0,ry=0,rz=0){
 let a=mesh(p,plane,m,x,y,z,rx,ry,rz);a.scale.set(w,h,1);return a
}
export function cyl(p,m,x,y,z,r,h,n=16,rx=0,rz=0,top=1){
 if(r>.26)n=max(n,r>2?56:r>.65?36:24)
 let id=n+':'+top
 if(!geos.has(id))geos.set(id,new T.CylinderGeometry(top,1,1,n))
 let a=mesh(p,geos.get(id),m,x,y,z,rx,0,rz);a.scale.set(r,h,r);return a
}
export function rod(p,m,a,b,r,n=10){
 let u=v(...a),d=v(...b).sub(u);u.addScaledVector(d,.5)
 let obj=cyl(p,m,u.x,u.y,u.z,r,d.length(),n)
 obj.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return obj
}
export function sphere(p,m,x,y,z,w,h=w,d=w,n=16){
 let id='ball'+n
 if(!geos.has(id))geos.set(id,new T.SphereGeometry(1,n,n/2))
 let o=mesh(p,geos.get(id),m,x,y,z);o.scale.set(w,h,d);return o
}
export function light(p,c,x,y,z,w,d,dec=2){
 let a=new T.PointLight(c,w,d,dec);p.add(a);a.position.set(x,y,z);return a
}
export function decal(text,color='#e7e5d9',bg='',w=512,h=128,weight=700){
 let t=canvas(w,h,(c)=>{
  if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
  c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.font=weight+' '+Math.floor(h*.84)+'px "Bahnschrift","Microsoft YaHei",sans-serif';c.fillText(text,w/2,h*.55,w*.97)
 })
 let a=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.FrontSide})
 return a
}
export function label(p,text,x,y,z,w,h,ry=0,col='#f0eee1',bg='',rx=0){
 return face(p,decal(text,col,bg,min(1024,Math.ceil(96*w/h)),96),x,y,z,w,h,rx,ry)
}
// Build a bevelled longitudinal section with explicit chamfers and changing beam.
export function loft(p,m,rows,openFront=false){
 const pos=[],uv=[],index=[],normal=[]
 const slices=5,N=8*(slices+1)
 const pts=rows.map(([z,x,y,w,h,b=.22])=>{
  const k=min(w,h)*b,X=w*.5,Y=h*.5
  const corners=[[X-k,-Y],[X,-Y+k],[X,Y-k],[X-k,Y],[-X+k,Y],[-X,Y-k],[-X,-Y+k],[-X+k,-Y]].map(([u,t])=>v(x+u,y+t,z))
  let ring=[]
  corners.forEach((p,i)=>{
   const back=corners[(i+7)%8],next=corners[(i+1)%8]
   const r=min(.31*p.distanceTo(back),.31*p.distanceTo(next),.92)
   const a=back.clone().sub(p).setLength(r).add(p),c=next.clone().sub(p).setLength(r).add(p)
   for(let k=0;k<=slices;k++){
    let t=k/slices
    ring.push(a.clone().lerp(p,t).lerp(p.clone().lerp(c,t),t))
   }
  })
  return ring
 })
 for(let j=0;j<pts.length;j++){
  let ring=pts[j],u=0
  for(let i=0;i<=N;i++){
   let k=i%N,p=ring[k],a=ring[(k+N-1)%N],b=ring[(k+1)%N]
   if(i)u+=p.distanceTo(a)/14
   const tangent=b.clone().sub(p).normalize().add(p.clone().sub(a).normalize())
   const length=pts[min(j+1,pts.length-1)][k].clone().sub(pts[max(j-1,0)][k])
   const n=tangent.cross(length).normalize()
   pos.push(...p.toArray());uv.push(u,p.z/20);normal.push(...n.toArray())
   if(j&&i){let d=j*(N+1)+i;index.push(d-N-2,d-N-1,d,d-N-2,d,d-1)}
  }
 }
 for(let side of [-1,1]){
  if(openFront&&side<0)continue
  let ring=side<0?pts[0]:pts.at(-1),center=pos.length/3
  const c=ring.reduce((a,p)=>a.add(p),v()).multiplyScalar(1/N)
  for(let p of [c,...ring]){pos.push(...p.toArray());normal.push(0,0,side);uv.push(p.x/14,p.y/14)}
  for(let j=0;j<N;j++){
   let a=center+1+j,b=center+1+(j+1)%N
   index.push(center,side<0?b:a,side<0?a:b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(index)
 return mesh(p,g,m)
}
// Freeze static subassemblies into one indexed draw per finish. Moving mechanisms stay independent.
export function batch(g){
 const all=new Map(),inv=new T.Matrix4()
 g.updateWorldMatrix(true,true);inv.copy(g.matrixWorld).invert()
 g.traverse(o=>{if(!o.isMesh)return
  let m=o.material
  if(!all.has(m))all.set(m,[])
  all.get(m).push([o.geometry,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)])
 })
 g.clear()
 const P=v(),N=v(),normalMat=new T.Matrix3()
 for(const [m,list] of all){
  let np=0,ni=0
  for(const [a] of list){np+=a.attributes.position.count;ni+=a.index?.count??a.attributes.position.count}
  let ps=new Float32Array(np*3),ns=new Float32Array(np*3),us=new Float32Array(np*2),ix=np>65534?new Uint32Array(ni):new Uint16Array(ni)
  let b=0,k=0
  for(const [a,mat] of list){
   const {position,normal,uv}=a.attributes;normalMat.getNormalMatrix(mat)
   for(let i=0;i<position.count;i++){
    P.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(ps,(b+i)*3)
    N.fromBufferAttribute(normal,i).applyNormalMatrix(normalMat).toArray(ns,(b+i)*3)
    if(uv){us[2*(b+i)]=uv.getX(i);us[2*(b+i)+1]=uv.getY(i)}
   }
   for(let i=0,n=a.index?.count??position.count;i<n;i++)ix[k++]=b+(a.index?a.index.array[i]:i)
   b+=position.count
  }
  let geo=new T.BufferGeometry()
  for(const [key,buf,size] of [['position',ps,3],['normal',ns,3],['uv',us,2]])geo.setAttribute(key,new T.BufferAttribute(buf,size))
  geo.setIndex(new T.BufferAttribute(ix,1));mesh(g,geo,m)
 }
 return g
}
