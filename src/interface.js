import {resetDrive} from './drive.js'
import * as T from 'three'
import {configureKeys,keyName} from './bindings.js'
import chapters from './chapters.json'
import {destinations as worlds,systems} from './worlds.js'
import {clamp,v,PI,cos,sin,abs,hypot,max,min,mix,smooth,rad} from './math.js'
import {flora,habitat} from './biomes.js'
import {clearances,height,waterLevel} from './geology.js'
import {distance,speed} from './instruments.js'
import {place,interaction,seatEnable} from './walk.js'
export const $=id=>document.getElementById(id)
export function read(key,def=null){try{return JSON.parse(localStorage.getItem('ds7.'+key))??def}catch{return def}}
export function write(key,val){try{localStorage.setItem('ds7.'+key,JSON.stringify(val));return true}catch{return false}}
export function pack(s){
 let result={version:3,stamp:Date.now()}
 for(let key of Object.keys(s)){
  if(['open','tell','rotation','startPos','modePrev','foot'].includes(key))continue
  if(typeof s[key]!=='function')result[key]=s[key]
 }
 return JSON.parse(JSON.stringify(result))
}
export function restore(s,saved){
 if(!saved||saved.version!==3||!Number.isInteger(saved.world)||!worlds[saved.world]||!worlds[saved.target]||!['seat','walk'].includes(saved.mode))throw Error('存档版本或数据不正确')
 for(let k of ['alt','x','z','yaw','pitch','time','liftY','ramp','gear','pressure'])if(!Number.isFinite(saved[k]))throw Error('存档不完整')
 if(!['frame','player','vel','tracks','visited','samples','site'].every(k=>saved[k]))throw Error('存档不完整')
 let tmp={}
 for(let k of Object.keys(s)){
  if(!(k in saved)||typeof s[k]==='function'||['rotation','startPos','foot'].includes(k))continue
  let n=saved[k]
  if(s[k]?.isVector3){
   if(![n.x,n.y,n.z].every(Number.isFinite))throw Error('坐标无效')
   tmp[k]=v(n.x,n.y,n.z)
  }else if(s[k]?.isQuaternion){
   if(!Array.isArray(n)||n.length!==4||!n.every(Number.isFinite))throw Error('姿态无效')
   tmp[k]=new T.Quaternion().fromArray(n).normalize()
  }else tmp[k]=n
 }
 resetDrive(s);Object.assign(s,{route:null,burst:0,pulseAge:0,pulseTail:null,pulseWarm:false,pulseFX:0,pulseStop:false,panorama:false},tmp)
 if(!s.route)s.warpTime=s.warp=0
 s.orient();s.foot=s.w.giant?null:clearances(s.w,s.x,s.z,s.yaw)
 if(s.guide==='vertical')s.drop=s.foot
 if(s.onGround&&s.foot&&!s.foot.bad){
  s.pitch=s.foot.pitch;s.roll=s.foot.roll;s.alt=s.foot.mid;s.agl=0;s.orient()
 }
}
function atlas(c,w,coords,portrait){
 const ctx=c.getContext('2d'),n=c.width,r=n*.422,o=n*.5
 ctx.clearRect(0,0,n,n)
 ctx.drawImage(portrait(w),0,0,n,n)
 if(w.giant)return
 ctx.lineWidth=1.37
 for(let j=0;j<120;j++){
   let a=j*PI/60,inner=r*1.049,outer=r*(j%10?1.063:1.089)
   ctx.strokeStyle=j%10?'#bdccd357':'#f0e4cbaf'
   ctx.beginPath();ctx.moveTo(o+inner*cos(a),o+inner*sin(a));ctx.lineTo(o+outer*cos(a),o+outer*sin(a));ctx.stroke()
 }
 ctx.beginPath();ctx.arc(o,o,r*1.038,0,PI*2);ctx.strokeStyle='#92acb347';ctx.stroke()
 ctx.save()
 ctx.beginPath();ctx.arc(o,o,r,0,PI*2);ctx.clip()
 ctx.lineWidth=1;ctx.strokeStyle='#addef522'
 for(let i=-4;i<=4;i++){
   const y=sin(i*PI/10)
   ctx.beginPath();ctx.moveTo(0,o+r*y);ctx.lineTo(n,o+r*y);ctx.stroke()
   ctx.beginPath()
   if(i!==0)ctx.ellipse(o,o,Math.abs(r*y),r,0,0,PI*2)
   else{ctx.moveTo(o,0);ctx.lineTo(o,n)}
   ctx.stroke()
 }
 ctx.restore()
 const arc=hypot(...coords),scale=Math.sin(arc/w.R)/(arc||1)
 const x=o+r*coords[0]*scale,y=o+r*coords[1]*scale
 const clean=!clearances(w,...coords,0).bad
 ctx.strokeStyle=ctx.fillStyle=clean?'#ffca7b':'#ff815c'
 ctx.lineWidth=2.7;ctx.shadowColor='#07090b';ctx.shadowBlur=5
 ctx.beginPath();ctx.arc(x,y,4.6,0,PI*2);ctx.fill()
 for(let i=0;i<4;i++){
  ctx.beginPath();ctx.arc(x,y,15,i*PI/2+.21,(i+1)*PI/2-.21);ctx.stroke()
 }
 ctx.shadowBlur=0
}
const manual=[
 ['驾驶','W / S','前进 · 反推'],['','A / D','向左 · 向右平移'],['','空格 / 左 Ctrl','升力 · 下降'],['','Q / E','机身滚转'],['','鼠标 / 方向键','手动飞行时控制船头，W 沿船头推进'],['','滚轮 / 中键','缩放视野 · 恢复默认倍率'],['','Shift','加力'],['','X / B','制动 · 改平'],['','F / G','飞行辅助 · 起落架'],
 ['航行','Z','自动起飞 / 飞往标记点着陆'],['','N','原地垂直着陆，缓坡自动调平，危险地形悬停'],['','M / T','星图 · 锁定视线目标'],['','长按 J','跃迁至目标，需离地 2.2 km'],['','按住 R','蓄能约 1 秒，松开后减速 2 秒，离地 2.3 km 可用'],['','C','持续巡航'],['','V / Alt','切换镜头 · 按住环视'],['','L','船首灯'],['','长按 P / H','停机或启动 · 离座'],
 ['步行','WASD / Shift','步行 · 慢跑'],['','左 Ctrl / 空格','蹲下 · 跳跃'],['','E','操作面板、坐入驾驶席、采样'],['','R / L','回船引导 · 头灯'],['','Esc / Tab','暂停 · 隐藏界面'],['','F1 / F5','操作手册 · 快速保存']
]
const textTime=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
export function interfaceUI(s,api){
 let returnFocus
 let layer=$('overlay'),hud=$('play'),current='',previous='',before=null,marker,tab=worlds[s.target].system,chosen=s.target,site=[0,0]
 const settings=api.prefs
 const press=(id,f)=>{if($(id))$(id).onclick=f}
 const titleBtn=(id,name,cls='')=>`<button id="${id}" class="${cls}">${name}</button>`
 function close(){
  current='';layer.hidden=true;layer.replaceChildren();api.pause(false)
  if(!api.playing())returnFocus?.focus({preventScroll:true})
 }
 function open(name){
  if(name==='map'&&s.warpTime){if($('status'))$('status').textContent='请在驶出航道后修改目的地';return}
  if(name==='back'){if(previous==='pause')return open('pause');return close()}
  if(!current)returnFocus=document.activeElement
  previous=current;current=name
  api.pause(true)
  layer.hidden=false
  let title={chapters:'航程选段',pause:'航行暂停',help:'操作手册',config:'系统设置',map:'星际航图',log:'航行日志',load:'航行存档',restart:'重新出发'}[name]
  const en={chapters:'FLIGHT SEQUENCE',config:'SYSTEM SETTINGS',pause:'STANDBY',help:'FLIGHT MANUAL',map:'NAVIGATION',log:'SURVEY LOG',load:'FLIGHT RECORDS',restart:'RESTART'}[name]
  let content=''
  if(name==='chapters'){
   const scenes=[['舰桥漫步','澄海七号台　·　03 层'],['掠过晨昏线','澄海　·　近地轨道'],['初见折弦','折弦　·　高空停泊'],['飞入冰谷','折弦　·　自动进近'],['打开的气闸','岱山号　·　沿舷梯出舱'],['冰面回望','折弦　·　步行返船'],['再次启航','岱山号　·　长按 P 启动主机'],['穿梭机库','岱山号　·　02 层检修区']]
   content='<p class="muted">从选定的航程接管岱山号。下次保存前，原存档会保留。</p><div class="chapterlist">'+scenes.map(([t,d],i)=>'<button data-scene="'+i+'"><img src="./game/scenes/'+i+'.webp" alt=""><i>0'+(i+1)+'</i><b>'+t+'</b><small>'+d+'</small><span>↗</span></button>').join('')+'</div>'
  }
  if(name==='pause'){
   let saved=read('save')
   content=`<div class="location">${s.w.name}　 /　${s.mode==='walk'?place(s):s.onGround?'已停靠':s.orbit?'环绕轨道':'飞行中'}</div>
    <div class="options">${titleBtn('resume','继续航行','hot')}${titleBtn('save','保存进度')}${titleBtn('load','读取与导入')}${titleBtn('chart','星际航图')}${titleBtn('ops','操作手册')}${titleBtn('setting','系统设置')}${titleBtn('log','航行日志')}${titleBtn('quit','返回标题')}</div>
    <p class="muted" id="status">${saved?'最近保存　'+textTime(saved.stamp):'当前没有本机存档'}</p>`
  }
  if(name==='help'){
   content=`<div class="guide"><b>第一次远航</b><p>按 Z 自动升空，离地 2.2 公里后按 M 选星球和落点，点击锁定目的地，长按 J 跃迁。默认出口能看到行星全貌。按住 R 脉冲接近，松开制动。按 N 在当前位置垂直着陆，再按 N 接管。按 Z 飞往着陆标记。气态巨星只能环绕观测。</p>
    <p>长按 P 停机，再长按 H 离座。进入升降机后，按 1 去作业甲板，按 2 去居住区和机库，按 3 回舰桥。出舱请前往 01 层左舷。用 E 操作内门、平衡舱压、打开外门、放下舷梯。返程反向操作，走回 03 层驾驶椅侧后方按 E 入座。</p><p>手柄　左摇杆移动，右摇杆观察。驾驶时 A / B 升降，扳机前后推力，Y 切视角，方向键上引导、下控制主机、左离座、右跃迁。步行时 A 操作，B 蹲下，X 跳跃。菜单键暂停。</p></div>
   <div class="keys">${manual.map(([group,key,info])=>`<div><b>${group}</b><kbd>${key.split(' ').map(x=>{let a=({空格:'Space',Ctrl:'ControlLeft',Shift:'ShiftLeft',Alt:'AltLeft'})[x]||'Key'+x;return settings.bindings?.[a]?keyName(settings.bindings[a]):x}).join(' ')}</kbd><span>${info}</span></div>`).join('')}</div>`
  }
  if(name==='config'){
   content=`<div class="setup"><div class="row"><span>渲染精度</span><div class="seg">${[.66,.84,1,1.25].map((n,i)=>`<button data-resolution="${n}" aria-pressed="${n===settings.scale}">${['流畅','均衡','高','极高'][i]}</button>`).join('')}</div></div>
    ${[['volume','主音量',0,100],['sens','视角灵敏度',20,190],['exposure','画面曝光',50,160],['bloom','光晕',0,150],['motion','镜头晃动',0,100],['size','界面字号',85,140]].map(([id,label,a,b])=>`<label class="row">${label}<input type="range" min="${a}" max="${b}" value="${settings[id]}" id="cfg-${id}"><output>${settings[id]}%</output></label>`).join('')}
    <label class="row">动态分辨率 · 目标 60 帧<input role="switch" type="checkbox" id="adaptive" ${settings.adaptive?'checked':''}></label>
    <label class="row">无线电字幕<input type="checkbox" id="captions" ${settings.captions?'checked':''}></label>
    <label class="row">反转鼠标上下方向<input role="switch" type="checkbox" id="invert" ${settings.invert?'checked':''}></label></div>
    <p class="muted">《远岸》　实时三维航行模拟　·　WebGL 2 / GLSL　·　Three.js / MIT</p>`
  }
  if(name==='load'){
   const save=read('save')
   content=`<p class="location">${save&&worlds[save.world]?worlds[save.world].name+'　 /　'+textTime(save.stamp):'没有可用的本机存档'}</p>
   <div class="options">${save?titleBtn('restore','继续上次航行','hot'):''}${titleBtn('import','导入存档')}${api.playing()?titleBtn('export','导出当前进度'):''}</div>
   <input type="file" accept=".json" hidden id="file"><p id="status"></p>`
  }
  if(name==='log'){
   content=`<p class="location">已到访 ${s.visited.length} / 20　　岩样 ${new Set([...s.stowed,...s.samples]).size} / 20</p>
   <div class="records">${s.visited.map(i=>`<p>${worlds[i].name}　<small>${worlds[i].code}</small> <span>${s.stowed.includes(i)?'样本已入柜':s.samples.includes(i)?'样本已采集':'已着陆'}</span></p>`).join('')}</div>`
  }
  if(name==='map'){
   chosen=s.target;tab=worlds[chosen].system;site=[...s.targetSite]
   content=`<div class="seg system">${systems.map((x,i)=>`<button data-system="${i}" aria-pressed="${i===tab}">${x}星系</button>`).join('')}</div>
    <div class="mapGrid"><div><input id="search" placeholder="搜索星球或环境" type="search" aria-label="搜索星球或环境"><div id="list"></div></div>
    <div class="globe"><canvas width="672" height="672" id="globe"></canvas><p id="coord"></p><button id="resetSite">重置推荐落点</button></div>
    <div id="profile"></div></div>`
  }
  layer.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="dialog ${name}"><header><div class="tit"><small>${en}　 /　DS 07</small><h2>${title}</h2></div><button id="close" aria-label="关闭">×</button></header><div class="content">${content}</div></section>`
  press('close',()=>open('back'))
  $('close').focus({preventScroll:true})
  if(name==='chapters')layer.querySelectorAll('[data-scene]').forEach(button=>button.onclick=()=>{
    let i=Number(button.dataset.scene);load(structuredClone(chapters[i]))
    s.tell(['WASD 漫步　·　对准驾驶席按 E 入座','V 切换至舰桥　·　M 查看星图','Z 引导进入冰谷　·　V 切换镜头','Z 随时接管　·　V 切换镜头','沿舷梯走上冰面　·　按 R 显示方向','按 R 切换返船引导　·　走上舷梯','长按 P 点火　·　按 Z 升空','转身沿左舷连廊返回升降厅　·　按 3 前往舰桥'][i],5)
  })
  press('resume',close)
  for(let [id,dest] of [['ops','help'],['setting','config'],['load','load'],['chart','map'],['log','log']])press(id,()=>open(dest))
  press('save',()=>{$('status').textContent=api.save()?'已保存　'+textTime(Date.now()):'当前无法写入，请使用导出存档'})
  press('quit',()=>{api.save();location.reload()})
  press('restore',()=>load(read('save')))
  press('export',()=>{
    let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pack(s))],{type:'application/json'}));a.download='远岸-航行记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  })
  press('import',()=>$('file').click())
  if($('file'))$('file').onchange=async()=>{try{load(JSON.parse(await $('file').files[0].text()))}catch{$('status').textContent='文件格式不正确'}}
  if(name==='config'){
   configureKeys(layer.querySelector('.content'),settings,api.configure)
   layer.querySelectorAll('[data-resolution]').forEach(b=>b.onclick=()=>{
    settings.scale=+b.dataset.resolution
    layer.querySelectorAll('[data-resolution]').forEach(x=>x.setAttribute('aria-pressed',x===b))
    api.configure()
   })
   layer.querySelectorAll('input').forEach(input=>input.oninput=()=>{
    if(input.type==='range'){settings[input.id.slice(4)]=+input.value;input.nextElementSibling.value=input.value+'%'}
    else settings[input.id]=input.checked
    api.configure()
   })
  }
  if(name==='map'){
    layer.querySelectorAll('[data-system]').forEach(b=>b.onclick=()=>{
     tab=+b.dataset.system;chosen=tab*5;site=[0,0];$('search').value=''
     layer.querySelectorAll('[data-system]').forEach(el=>el.setAttribute('aria-pressed',b===el));options();profile()
    })
    $('search').oninput=options
    $('globe').onclick=ev=>{
     let c=ev.currentTarget.getBoundingClientRect(),x=((ev.clientX-c.left)/c.width-.5)/.422,z=((ev.clientY-c.top)/c.height-.5)/.422
     if(worlds[chosen].giant||hypot(x,z)>.98)return
     let w=worlds[chosen]
     const r=hypot(x,z),k=w.R*Math.asin(r)/(r||1)
     site=[Math.round(x*k),Math.round(z*k)];profile()
    }
    press('resetSite',()=>{site=[0,0];profile()})
    options();profile()
  }
 }
 function options(){
  let q=$('search').value.toLowerCase().trim()
  let found=worlds.filter(w=>q?(w.name+w.code+w.bio).toLowerCase().includes(q):w.system===tab).sort((a,b)=>(a.giant?a.parent+.5:a.i)-(b.giant?b.parent+.5:b.i))
  $('list').innerHTML=found.map(w=>`<button data-target="${w.i}" aria-pressed="${chosen===w.i}"><canvas class="planet" width="96" height="96" aria-hidden="true"></canvas><span>${w.name}<small>${w.code}</small></span><em>${s.world===w.i?'当前':s.visited.includes(w.i)?'已到访':'›'}</em></button>`).join('')||'<p class="muted">没有匹配的星球</p>'
  layer.querySelectorAll('.planet').forEach((c,i)=>{
   const ctx=c.getContext('2d')
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(api.portrait(found[i]),0,0,96,96)
  })
  layer.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>{chosen=+b.dataset.target;site=[0,0];layer.querySelectorAll('[data-target]').forEach(el=>el.setAttribute('aria-pressed',el===b));profile()})
 }
 function profile(){
  let w=worlds[chosen]
  atlas($('globe'),w,site,api.portrait)
  $('resetSite').hidden=!!w.giant
  $('globe').style.cursor=w.giant?'default':'crosshair'
  let bad=!w.giant&&clearances(w,...site,0).bad
  const h=w.giant?0:height(w,...site)
  const biome=w.wet&&h<waterLevel(w)?'水域':!flora(w)?'':h>2350?'高山裸岩':habitat(w,...site,h)>.47?'湿润林地':'疏林草甸'
  $('coord').textContent=w.giant?'星环观测　·　无固态地表':site[0]||site[1]?'落点　'+site.map(n=>(n/1000).toFixed(1)).join(' / ')+' km':'推荐落点　·　点击行星改选'
  $('profile').innerHTML=`<div class="eyebrow">${systems[w.system]}星系　 /　${String(chosen+1).padStart(2,'0')}</div><h3>${w.name}</h3><div>${w.bio}</div>
   <dl><dt>半径</dt><dd>${w.R/1000} km</dd><dt>表面重力</dt><dd>${w.g.toFixed(2)} m/s²</dd><dt>大气</dt><dd>${w.giant?'气态':w.air===0?'无':w.air<.4?'稀薄':w.air>1.2?'浓密':'适中'}</dd><dt>跃迁航时</dt><dd>${s.world===chosen?'—':'11.2 s'}</dd></dl>
   <p class="${bad?'warning':'muted'}">${w.giant?'可跃迁至星环外侧，着陆请选卫星「'+worlds[w.parent].name+'」':(biome?biome+'　·　':'')+(bad||'可供着陆')}</p>
   <select id="arrival" aria-label="跃迁出口方位" ${s.world===chosen?'hidden':''}>${(w.giant?['推荐航道']:['推荐航道','近地航道','环绕轨道','日照侧','晨昏线','夜侧']).map(t=>'<option value="'+t+'" '+(s.approach===t?'selected':'')+'>'+(t==='推荐航道'?(w.giant?'星环全景':'星球全景（推荐）'):t==='近地航道'?'近地航道 · 22 km':t+' · 高轨')+'</option>').join('')}</select>
   <button class="hot" id="lock">${s.world===chosen?w.giant?'选择卫星 '+worlds[w.parent].name:'设为着陆点':'锁定目的地'}　↗</button>`
  press('lock',()=>{
   if(w.giant&&s.world===chosen){chosen=w.parent;site=[0,0];$('search').value='';tab=w.system;options();profile();return}
   s.approach=$('arrival').value;s.target=chosen;s.targetSite=[...site];s.locked=true;if(s.world===chosen)s.site=[...site]
   close()
   s.tell('已锁定 '+w.name+(s.world===chosen?'　·　Z 飞往标记点':s.agl<2200?'　·　先飞至 2.2 km':'　·　长按 J 跃迁'),5)
  })
 }
 function load(saved){try{restore(s,saved);api.resumeSave();close()}catch(err){if($('status'))$('status').textContent=err.message;else s.tell(err.message)}}
 press('chapters',()=>open('chapters'));press('help',()=>open('help'));press('config',()=>open('config'));press('continue',()=>open('load'))
 $('continue').hidden=!read('save')
 if(read('save'))$('start').className=''
 press('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{}))
 press('sound',()=>{settings.muted=!settings.muted;api.configure()})
 return {open,close,load,get current(){return current}}
}
