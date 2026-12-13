import {surveyor,half} from '../src/relief.js'
import {worlds} from '../src/worlds.js'
import {height} from '../src/geology.js'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'

const make=surveyor(),soil=[.8,.77,.74],rock=[.2,.23,.32]
const digest=m=>createHash('sha256').update(m.pos).update(m.norm).update(m.rgb).update(m.index).digest('hex')
function inspect(i,cx,cz){
 const w=worlds[i],m=make(w,cx,cz,rock,soil)
 const v=m.pos,n=m.norm,b=m.index,count=v.length/3
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,total=0,near=0
 for(let j=0;j<v.length;j+=3){
  const x=v[j],y=v[j+1],z=v[j+2]
  assert.ok(Math.abs(n[j]**2+n[j+1]**2+n[j+2]**2-1)<.00001&&n[j+1]>0)
  x0=Math.min(x,x0);z0=Math.min(z,z0);x1=Math.max(x,x1);z1=Math.max(z,z1)
  if(Math.max(Math.abs(x),Math.abs(z))<16){
   assert.ok(Math.abs(y+(x*x+z*z)/(2*w.R)-height(w,x+cx,z+cz))<.0003)
   near++
  }
 }
 assert.equal(near,31**2)
 const open=new Set()
 function pair(a,b){
  if(open.delete(b*count+a))return
  const k=a*count+b
  if(open.has(k))throw Error('repeated half-edge')
  open.add(k)
 }
 for(let i=0;i<b.length;i+=3){
  const a=b[i],c=b[i+1],d=b[i+2],p=a*3,q=c*3,r=d*3
  const area2=(v[q+2]-v[p+2])*(v[r]-v[p])-(v[q]-v[p])*(v[r+2]-v[p+2])
  assert.ok(area2>0)
  total+=area2
  pair(a,c);pair(c,d);pair(d,a)
 }
 assert.equal(total,2*(x1-x0)*(z1-z0))
 for(const k of open){
  const a=Math.floor(k/count)*3,b=(k%count)*3
  assert.ok(v[a]===v[b]&&(v[a]===x0||v[a]===x1)||v[a+2]===v[b+2]&&(v[a+2]===z0||v[a+2]===z1),'open interior edge')
 }
 assert.equal(open.size,half*8)
 assert.equal(count-(open.size+b.length)/2+b.length/3,1)
 console.log(w.name,cx,cz,count,'vertices',b.length/3,'triangles',m.samples,'new samples, interior edges paired')
 return m
}
const home=inspect(1,0,0),first=digest(home)
const moved=inspect(1,-64,0)
assert.ok(moved.samples<home.samples*.1)
inspect(1,-896,-64)
inspect(8,128,192)
assert.equal(digest(inspect(1,0,0)),first)
console.log('Repeat visit matches original mesh and colour buffers.')
