import * as T from 'three'
import {library} from './atlas.js'

// Pack all geographic zones and interior finishes into three GPU arrays.
// Layers share texture units and mipmaps so transitions never need a network request.
export function materialArrays(onLayer){
 const shared={}
 let ready=[]
 for(const [field,w,j] of [['scanAlbedo',768,0],['scanNormal',768,1],['scanARM',384,2]]){
  const store=new Uint8Array(w*w*4*library.length)
  const tex=new T.DataArrayTexture(store,w,w,library.length)
  tex.type=T.UnsignedByteType;tex.format=T.RGBAFormat
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=4
  shared[field]={value:tex}
  const work=document.createElement('canvas');work.width=work.height=w
  const ctx=work.getContext('2d',{willReadFrequently:true})
  ctx.translate(0,w);ctx.scale(1,-1)
  const jobs=library.map(async (images,i)=>{
   const asset=new Image()
   asset.src=images[j]
   await asset.decode()
   ctx.drawImage(asset,0,0,w,w)
   store.set(ctx.getImageData(0,0,w,w).data,i*w*w*4)
   onLayer()
  })
  ready.push(Promise.all(jobs).then(()=>tex.needsUpdate=true))
 }
 return {shared,ready:Promise.all(ready),size:library.length*3}
}
