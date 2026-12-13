import * as T from 'three'
import {clamp,ease,rng,tau} from './math.js'
import {worldLight} from './surfaces.js'
import {flora} from './biomes.js'
import {capacities,scatter} from './growth.js'

// Procedural branch and grass silhouettes. Mipmaps keep the leaf edges stable at distance.
function foliageMap(){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const p=c.getContext('2d'),r=rng(182),grey=b=>'rgb('+[b,b,b].join(',')+')'
 function split(x,y,a,len,n){
  const X=x+Math.sin(a)*len,Y=y-Math.cos(a)*len
  p.lineWidth=.6+n*.73;p.strokeStyle=grey(45+n*6)
  p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.stroke()
  if(n){
   for(let i=-1;i<=1;i++)split(X,Y,a+i*(.26+r()*.57)+r()*.58-.29,len*(.54+.24*r()),n-1)
  }else{
   for(let i=0;i<9;i++){
    const t=r()*tau,b=6+r()*11,l=r()*29
    p.fillStyle=grey(Math.floor(58+102*r()+88*(1-Y/512)))
    p.beginPath();p.ellipse(X+l*Math.cos(t),Y+l*Math.sin(t),b,b*(.21+r()*.18),t,0,tau);p.fill()
   }
  }
 }
 p.save();p.beginPath();p.rect(0,0,512,512);p.clip()
 for(let i=0;i<7;i++)split(238+33*r(),510,(i-3)*.24,125+r()*28,4)
 p.restore()
 for(let i=0;i<57;i++){
  const x=675+r()*184,h=88+384*r(),a=(r()-.5)*283
  const g=p.createLinearGradient(x,512,x,512-h)
  g.addColorStop(0,grey(33));g.addColorStop(.57,grey(78+Math.floor(87*r())));g.addColorStop(1,grey(161+Math.floor(93*r())))
  p.fillStyle=g;p.beginPath();p.moveTo(x,512)
  p.quadraticCurveTo(x+a*.14,512-h*.82,x+a,512-h)
  p.quadraticCurveTo(x+a*.18+2+r()*2,512-h*.82,x+2+r()*4,512);p.fill()
 }
 const tex=new T.CanvasTexture(c);tex.anisotropy=4
 return tex
}
// One mesh per family and resolution, with branch colour and occlusion baked into vertices.
function specimen(k){
 const r=rng(793+k),p=[],colors=[],uv=[],lod=k>>1,broad=k%2
 function face(a,b,c,shade,wood=false){
  p.push(...a,...b,...c);uv.push(0,0,0,0,0,0)
  for(const v of [a,b,c]){
   const l=shade*(.52+.55*clamp(v[1]))
   if(wood)colors.push(.19*l,.115*l,.063*l)
   else colors.push(l,l*(.91+.19*r()),l*(.83+.17*r()))
  }
 }
 function point(x,y,z,a,w){return [x+Math.cos(a)*w,y,z+Math.sin(a)*w]}
 function branch(x,y,z,a,w,h,grass=false,lean=.15){
  const A=point(x,y,z,a,-.5*w),B=point(x,y,z,a,.5*w)
  const tx=point(x,y+h,z,a+1.57,h*lean)
  const C=point(...tx,a,-.5*w),D=point(...tx,a,.5*w)
  const l=grass?.502:.002,u=l+.496
  const shade=.7+.45*r()
  face(A,B,C,shade);face(C,B,D,shade)
  uv.splice(uv.length-12,12,l,.001,u,.001,l,.999,l,.999,u,.001,u,.999)
 }
 function stem(x,y,z,a,b,c,radius,sides){
  for(let i=0;i<sides;i++){
   const t=i*tau/sides,u=(i+1)*tau/sides
   const A=point(x,y,z,t,radius),B=point(x,y,z,u,radius),C=point(a,b,c,t,radius*.3),D=point(a,b,c,u,radius*.3)
   face(A,C,B,1,true);face(C,D,B,.91,true)
  }
 }
 function crown(x,y,z,w,h,sides){
  const tip=[x,y+h,z],base=[x,y-h*.73,z]
  const rim=Array.from({length:sides},(_,i)=>point(x,y+h*(r()-.6)*.57,z,tau*i/sides,w*(.76+.44*r())))
  for(let i=0;i<sides;i++){
   const a=rim[i],b=rim[(i+1)%sides]
   face(a,tip,b,.67+.5*r());face(b,base,a,.39+.25*r())
  }
 }
 if(k===7){
  for(let i=0;i<10;i++)branch(r()*2.46-1.23,-.10,r()*2.46-1.23,r()*tau,.74+r()*.96,.51+r()*.79,true,r()*.9-.45)
 }else if(k===6){
  for(let i=0;i<7;i++){
   const a=i*2.4
   branch(0,-.08,0,a,.84+r()*.63,.76+r()*.57,false,r()*.83)
  }
 }else{
  stem(0,0,0,0,.81,0,.018,lod===0?8:3)
  if(broad){
   const count=[13,6,2][lod]
   for(let i=0;i<count;i++){
    const a=i*2.4,y=.58+i/count*.34,w=.19*(1-i/count)+.03
    const [x,,z]=point(0,0,0,a,w)
    if(!lod)stem(0,.28+i*.014,0,x,y,z,.008,3)
    crown(x,y,z,lod===2?.31:.156,.176,lod===0?9:lod===1?5:4)
    if(lod<2)for(let j=0;j<(lod===0?6:2);j++){
     const t=j*2.4+a
     branch(...point(x,y-.119,z,t,.073),t+1.57,.25+r()*.12,.26+r()*.128,false,-.48)
    }
    if(!lod)for(let j=0;j<3;j++){
     const q=point(x,y+r()*.135-.043,z,j*1.26,.135)
     crown(...q,.059+r()*.042,.095,5)
    }
   }
  }else{
   const tiers=[11,6,3][lod]
   for(let i=0;i<tiers;i++){
    const f=i/tiers,y=.26+.72*f,w=(1-f)*.146+.037
    crown(0,y,0,w,.18,lod===0?9:lod===1?6:4)
    if(!lod)for(let j=0;j<9;j++){
     const a=j*2.4+i*.68
     const tip=point(0,y-.043,0,a,w*(.84+.61*r()))
     const l=point(0,y+.016,0,a-.47,w*.6),b=point(0,y+.028,0,a+.47,w*.69)
     branch(...point(0,y-.083,0,a,w*.68),a+1.57,w*1.26,.15,false,-.73)
     face(l,tip,b,.83);face(l,[0,y+.112,0],tip,.61);face(b,tip,[0,y+.112,0],.72)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 return g
}
function material(atlas){
 return new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...worldLight,foliage:{value:atlas},cover:{value:1}},
 vertexShader:`
 uniform float clock,cover;
 varying vec3 P,N,C;
 varying float depth;varying vec2 leaf;
 void main(){
  leaf=uv;vec3 plant=position*cover;
  vec3 seed=instanceMatrix[3].xyz;
  float bend=sin(clock*1.6+seed.x*.094+seed.z*.16)*.009;
  plant.x+=bend*position.y*position.y;
  P=(modelMatrix*instanceMatrix*vec4(plant,1.)).xyz;
  N=normalize(mat3(instanceMatrix)*normal);
  C=color.r<.3&&color.g<.2?color:color*instanceColor;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  depth=gl_Position.w+1.;
 }`,
 fragmentShader:`
 uniform vec3 solar,sunDir,hemi,mistColor;
 uniform sampler2D shadowTex,foliage;
 uniform mat4 lightVP;
 uniform float density;
 varying vec3 P,N,C;
 varying float depth;varying vec2 leaf;
 void main(){
  vec4 texel=texture2D(foliage,leaf);
  if(leaf.x>0.&&texel.a<.31)discard;
  vec3 n=normalize(N);
  float nl=abs(dot(n,sunDir));
  vec4 uv=lightVP*vec4(P+sunDir*.27,1.);
  vec3 s=uv.xyz/uv.w*.5+.5;
  float shade=1.;
  if(max(abs(s.x-.5),abs(s.y-.5))<.497&&s.z<1.)shade=.23+.77*step(s.z-.0003,texture2D(shadowTex,s.xy).x);
  vec3 back=normalize(P-cameraPosition);
  float trans=pow(max(0.,dot(back,sunDir)),6.);
  float grain=leaf.x>0.?texel.g*1.75:.74;
  vec3 c=C*grain*(hemi*.36+solar*shade*(.11+.236*nl+trans*.23));
  float haze=length(P-cameraPosition)*density;
  gl_FragDepth=log2(max(.0001,depth))/20.9315693;
  gl_FragColor=vec4(mix(c,mistColor,1.-exp(-haze*haze)),1.);
 }`})
}
export function forest(base){
 const group=new T.Group();base.add(group)
 const info=base.userData.forest={trees:0,ground:0}
 const atlas=foliageMap()
 const meshes=capacities.map((n,k)=>{
  const o=new T.InstancedMesh(specimen(k),material(atlas),n)
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  o.count=0;o.frustumCulled=false;o.visible=false
  if(k<4)o.layers.enable(1)
  if(k<4)o.layers.enable(2)
  group.add(o);return o
 })
 const pending={},live={},obj=new T.Object3D(),tint=new T.Color()
 let worker,url,last
 try{
  url=URL.createObjectURL(new Blob([__FOREST_WORKER__],{type:'text/javascript'}))
  worker=new Worker(url)
  worker.onmessage=e=>{URL.revokeObjectURL(url);install(e.data)}
  worker.onerror=()=>{worker.terminate();worker=null;pending.trees=pending.ground=false}
 }catch{worker=null}
 function install(batch){
  const {x,z,id,plants,layer}=batch
  pending[layer]=false
  if(last!==id)return
  live[layer]={x,z,id}
  info[layer]=0
  for(let k=0;k<meshes.length;k++){
   if((k<6)!==(layer==='trees'))continue
   const m=meshes[k],a=plants[k]
   m.count=a.length/6;info[layer]+=m.count
   for(let i=0,j=0;i<a.length;i+=6,j++){
    const hue=a[i+5],h=a[i+3]
    obj.position.set(a[i],a[i+1],a[i+2]);obj.rotation.y=a[i+4]
    obj.scale.set(h*(.81+.38*hue),h,h);obj.updateMatrix();m.setMatrixAt(j,obj.matrix)
    const leaf=k>=6,baseHue=id===16?.196:id===3?.292:id===19?.306:.285
    tint.setHSL(baseHue+(hue-.5)*.058-(leaf?.042:0),.38+.19*hue,(leaf?.086:.052)+hue*(leaf?.083:.071))
    m.setColorAt(j,tint)
   }
   m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
 return (s,x,z)=>{
  const w=s.w
  last=w.i
  group.visible=flora(w)&&s.agl<3200
  if(!group.visible)return
  for(const layer of ['trees','ground']){
   const tree=layer==='trees',step=tree?84:15
   const enabled=tree||s.agl<220
   const item=live[layer],dist=item?.id===w.i?Math.hypot(item.x-x,item.z-z):Infinity
   if(enabled&&!pending[layer]&&dist>step){
    const msg={w,x:Math.round(x/step)*step,z:Math.round(z/step)*step,layer}
    pending[layer]=true
    if(worker)worker.postMessage(msg)
    else install(scatter(msg))
   }
   for(let i=tree?0:6;i<(tree?6:8);i++){
    const m=meshes[i],end=tree?3200:i===6?220:90
    m.visible=enabled&&m.count>0&&s.agl<end&&dist<step*4
    if(!m.visible)continue
    m.position.set(item.x-s.x,-s.alt,item.z-s.z)
    m.material.uniforms.cover.value=(1-ease(.52*end,end,s.agl))*(1-ease(2*step,4*step,dist))
   }
  }
 }
}
