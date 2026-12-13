import {CHARGE,HANDOFF,ARRIVAL,legDistance,spool,rise} from './transit.js'
import {interfaceUI,read,write,pack,$} from './interface.js'
import {abs,clamp,hypot,min,max} from './math.js'
import {walk,place,interaction,use,seatEnable} from './walk.js'
import {speed,distance} from './instruments.js'
import {destinations as worlds} from './worlds.js'
import {footGuide} from './guidance.js'
import {gamepad,names,keyName} from './bindings.js'
import {surface} from './geology.js'
import {nearby,siteVector,departure} from './system.js'
import {makeAudio} from './audio.js'
export function controls(s,view,cabin,api){
 const resolve=raw=>Object.keys(names).find(x=>(prefs.bindings?.[x]||x)===raw)??(names[raw]?'Unbound':raw)
 let keys=api.keys,look=api.look,canvas=view.renderer.domElement
 const prefs={volume:68,muted:false,scale:1.25,adaptive:true,sens:100,exposure:100,bloom:85,motion:75,size:100,captions:true,invert:false,...read('preferences',{})}
 const sound=makeAudio()
 function configure(){
  sound.set(prefs.volume/100,prefs.muted)
  $('sound').classList.toggle('off',!!prefs.muted)
  view.u.exposure.value=prefs.exposure*.0104
  view.u.bloom.value=prefs.bloom*.0017
  document.documentElement.style.fontSize=(prefs.size*.15)+'px'
  view.resize(prefs.scale);write('preferences',prefs)
 }
 configure()
 let lastmode=s.mode,drag=false,photo=false,holding='',timer=0
 let turnX=0,turnY=0,centering=false,lockTime=-Infinity
 let steerX=0,steerY=0,magnification=1
 const piloting=()=>s.mode==='seat'&&!s.onGround&&!s.guide&&!s.warpTime
 function resetTurn(){
  turnX=turnY=0;centering=false
  steerX=steerY=0
  look.x=look.y=0
 }
 // Native pointer lock keeps relative movement working past the window edges.
 // Keep menu releases separate from Esc and OS-initiated unlocks.
 let wantsMouse=false,locked=false,pending=null,hintTimer
 const ownsMouse=()=>document.pointerLockElement===canvas
 canvas.tabIndex=-1
 function mouseHint(text=''){
  clearTimeout(hintTimer)
  $('mouseHint').textContent=text
  if(text)hintTimer=setTimeout(()=>mouseHint(),5500)
 }
 function capture(clicked=false){
  if(!api.playing()||ui.current)return
  wantsMouse=true
  canvas.classList.add('playing')
  canvas.focus({preventScroll:true})
  if(ownsMouse()||pending)return
  const attempt=pending={}
  function failed(){
   if(pending!==attempt||ownsMouse())return
   pending=null
   if(wantsMouse)mouseHint(clicked||!canvas.requestPointerLock?'浏览器未允许锁定鼠标，可按住左键拖动视角':'点击游戏画面锁定鼠标')
  }
  attempt.failed=failed
  if(!canvas.requestPointerLock)return failed()
  try{
   canvas.requestPointerLock()?.then(()=>{
    if(pending===attempt&&ownsMouse())locked=true
   },failed)
  }catch{failed()}
 }
 function release(){
  wantsMouse=locked=false
  pending=null
  mouseHint()
  canvas.classList.remove('playing')
  if(ownsMouse())document.exitPointerLock()
 }
 function clear(){
  for(let k in keys)delete keys[k]
  resetTurn();drag=false;timer=0;holding=''
 }
 function pause(b){
  api.pause(b);clear()
  if(b){release();sound.pause(true)}
  else if(api.playing()){sound.pause(false);capture()}
 }
 function save(){
  if(!api.playing()||api.intro()||!['seat','walk'].includes(s.mode))return false
  return write('save',pack(s))
 }
 function start(resume=false){
  sound.init();api.start(resume);if(!resume){capture();sound.musicCue(true)}
 }
 const ui=interfaceUI(s,{...api,portrait:view.portrait,prefs,pause,configure,save,resumeSave:()=>start(true)})
 s.open=ui.open
 $('start').onclick=()=>start(false)
 function action(code){
  if(s.mode!=='seat'||s.warpTime&&code!=='KeyJ')return
  if(code==='KeyJ'){s.beginJump();if(s.route)magnification=1}
  if(code==='KeyP'){
   if(!s.onGround)return s.tell('请先确认起落架接地')
   if(!s.power&&!seatEnable(s))return s.tell(s.ramp?'左舷舷梯未收妥':s.outer?'外门未闭锁':s.pressure<.99?'气闸尚未复压':'内门未闭锁')
   s.power=!s.power;if(!s.power){s.guide='';s.ignition=0}
   s.tell(s.power?'主机在线　·　按住空格起飞，或按 Z 自动升空':'主机停转　·　长按 H 离座')
  }
  if(code==='KeyH'){
    if(!s.onGround||s.power)return s.tell('请先停稳并长按 P 停机')
    s.standYaw=s.view===0?s.lookX:0;s.standPitch=s.view===0?s.lookY-.115:-.115
    s.view=0;s.mode='stand';s.lookX=s.lookY=0;s.returning=false;s.guideHome=true;s.standing=0;sound.click(true)
  }
 }
 function keydown(code){
  if(api.intro()){if(code==='Space'||code==='Enter'||code==='KeyK')api.skip();return}
  if(code==='Tab'){photo=!photo;return}
  if(code==='F1'){ui.open('help');return}
  if(code==='F5'){s.tell(save()?'航行进度已保存':'保存失败，请在菜单中导出');return}
  if(code==='KeyM'&&!s.warpTime){ui.open('map');return}
  if(s.mode==='walk'){
    if(/^Digit[123]$/.test(code)&&place(s)==='升降机'){
     sound.click();use(s,'deck'+(Number(code.at(-1))-1));return
    }
    if(code==='KeyE'){
     let a=interaction(s,cabin)
     if(a){sound.click();use(s,a.id)}
     else s.tell('走近并对准控制面板，或在地表低头采样')
    }
    if(code==='KeyL')s.head=!s.head
    if(code==='KeyR')s.guideHome=!s.guideHome
    return
  }
  if(s.mode!=='seat')return
  if(s.warpTime&&code!=='KeyJ'&&code!=='KeyV')return
  if(code==='KeyJ'&&s.warpTime){action(code);return}
  if(code==='KeyJ'&&(!s.locked||s.target===s.world)){ui.open('map');return}
  if(code==='KeyR')s.cruise=false
  if(code==='KeyR'&&(s.agl<2300||s.onGround)){s.tell('脉冲推进需离地 2.3 km 以上');return}
  if(['KeyH','KeyP','KeyJ'].includes(code)){holding=code;timer=0;return}
  if(code==='KeyV'){resetTurn();s.view=(s.view+1)%3;s.lookX=s.lookY=0;s.zoom=magnification=1}
  if(code==='KeyL'){s.lights=!s.lights;sound.click();s.tell('船首照明　'+(s.lights?'开启':'关闭'))}
  if(code==='KeyZ')s.guideFlight()
  if(code==='KeyN')s.land()
  if(code==='KeyF'){s.assist=!s.assist;s.tell(s.assist?'辅助驾驶已接通':'惯性飞行 · 飞行辅助关闭')}
  if(code==='KeyG'){if(s.onGround)return s.tell('起落架承重中');s.gearGoal=1-s.gearGoal;s.gearAuto=false;s.tell(s.gearGoal?'放下起落架':'收起起落架')}
  if(code==='KeyC'){
   if(s.agl<2300)return s.tell('离地 2.3 km 以上可用')
   s.cruise=!s.cruise;s.tell(s.cruise?'快速巡航　·　按 C 退出':'已退出巡航')
  }
  if(code==='KeyT'){api.lockTarget()}
  if(s.guide&&['KeyW','KeyA','KeyS','KeyD','KeyX','Space','ControlLeft','KeyQ','KeyE','KeyC','KeyR','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(code))s.guideFlight()
 }
 function dismiss(){
   if(ui.current)ui.close()
   else if(api.playing())ui.open('pause')
 }
 addEventListener('keydown',e=>{
  let code=resolve(e.code)
  if(code==='Escape'){if(!e.repeat)dismiss();e.preventDefault();return}
  if(ui.current){
   if(code==='KeyM'&&ui.current==='map'&&e.target.tagName!=='INPUT')ui.close()
   if(code==='Tab'){
    let items=[...$('overlay').querySelectorAll('button:not([disabled]),input:not([hidden]),select,summary')].filter(el=>el.getClientRects().length),i=items.indexOf(document.activeElement)
    if(items.length)items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()
    e.preventDefault()
   }
   return
  }
  if(!api.playing()){
    const buttons=[...document.querySelectorAll('#title nav button:not([hidden])')]
    const i=buttons.indexOf(document.activeElement)
    if(code==='ArrowUp'||code==='ArrowDown'){
     e.preventDefault();buttons[(i<0?0:(i+(code==='ArrowUp'?-1:1)+buttons.length)%buttons.length)]?.focus()
    }
    if(code==='Enter'&&e.target.tagName!=='BUTTON')buttons[0]?.click()
    return
   }
  if(e.metaKey||e.ctrlKey&&code!=='ControlLeft'&&code!=='ControlRight'&&!keys.ControlLeft)return
  if(['F1','F5','Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','AltLeft','AltRight'].includes(code))e.preventDefault()
  if(e.repeat)return
  if(wantsMouse&&!ownsMouse()&&e.isTrusted&&canvas.requestPointerLock&&['Space','KeyK','KeyW','KeyV','KeyZ'].includes(code))capture()
  keys[code]=true;keydown(code)
 })
 addEventListener('keyup',e=>{
   let code=resolve(e.code),wasDown=keys[code];keys[code]=false
   if(code===holding){holding='';timer=0}
   if(wasDown&&(code==='AltLeft'||code==='AltRight')&&!keys.AltLeft&&!keys.AltRight&&s.mode==='seat'&&s.view===0){
    resetTurn();centering=true
   }
 })
 addEventListener('blur',()=>{clear();if(api.playing()&&!ui.current&&!api.review())ui.open('pause')})
 document.addEventListener('pointerlockerror',()=>pending?.failed())
 document.addEventListener('pointerlockchange',()=>{
  const lost=locked&&!ownsMouse()
  locked=ownsMouse()
  if(locked){
   pending=null;mouseHint()
   if(!wantsMouse||ui.current){release();return}
  }
  drag=false;lockTime=performance.now();resetTurn()
  if(lost&&wantsMouse&&!ui.current&&!api.review())ui.open('pause')
 })
 canvas.onmousedown=e=>{
  if(e.button===1&&api.playing()&&!ui.current){e.preventDefault();magnification=1;return}
  if(e.button!==0||!api.playing()||ui.current)return
  if(!ownsMouse()){drag={x:e.clientX,y:e.clientY};capture(true)}
 }
 addEventListener('mouseup',()=>drag=false)
 addEventListener('wheel',e=>{
  if(!api.playing()||api.intro()||ui.current||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  const px=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?480:1)
  magnification=clamp(magnification*Math.exp(-clamp(px,-360,360)*.00165),.64,3.6)
 },{passive:false})
 function point(X,Y){
  if((!X&&!Y)||!Number.isFinite(X)||!Number.isFinite(Y))return
  let x=X*prefs.sens*.01,y=Y*prefs.sens*.01*(prefs.invert?-1:1)
  const foot=s.mode==='walk'
  if(!foot&&s.mode!=='seat')return
  x/=s.zoom||1;y/=s.zoom||1
  if(piloting()&&!keys.AltLeft&&!keys.AltRight){
   steerX=clamp(steerX+x,-370,370)
   steerY=clamp(steerY+y,-370,370)
   return
  }
  if(!foot&&s.view===2)return
  centering=false
  const gain=foot ? .00235 : .0029
  turnX-=x*gain;turnY+=(s.view===1&&!foot?y:-y)*gain
  // Bound the backlog on a slow frame without limiting the total orbit angle.
  const scale=max(1,hypot(turnX,turnY)/.52)
  turnX/=scale;turnY/=scale
 }
 addEventListener('mousemove',e=>{
  if(!api.playing()||ui.current||api.intro())return
  if(document.pointerLockElement===canvas){
   // Pointer lock can report a desktop cursor warp as one mouse movement.
   const limit=performance.now()-lockTime<100?80:320
   if(hypot(e.movementX,e.movementY)<=limit)point(e.movementX,e.movementY)
  }else if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.x=e.clientX;drag.y=e.clientY
   if(e.buttons&1)point(dx,dy)
   else drag=false
  }
 })
 function advanceTurn(dt){
  s.zoom=clamp((s.zoom||1)+(magnification-(s.zoom||1))*(1-Math.exp(-15*dt)),.64,3.6)
  if(s.mode!=='seat'&&s.mode!=='walk')return
  const foot=s.mode==='walk',orbit=!foot&&s.view===1
  const alt=keys.AltLeft||keys.AltRight
  look.x=look.y=0
  if(piloting()&&!alt){
   // Integrate mouse displacement over physics steps, including slow render frames.
   const pixels=dt*(keys.ShiftLeft?1.32:.76)/.0029
   look.x=clamp(steerX/pixels,-1,1)/.14
   look.y=clamp(steerY/pixels,-1,1)/.14
   steerX-=look.x*.14*pixels;steerY-=look.y*.14*pixels
   if(orbit){
    turnX=turnY=0
    const wrap=Math.atan2(Math.sin(s.lookX),Math.cos(s.lookX))
    const k=min(1-Math.exp(-6*dt),3.6*dt/max(.001,hypot(wrap,s.lookY)))
    s.lookX=wrap*(1-k);s.lookY*=1-k
    return
   }
  }else steerX=steerY=0
  const returning=centering||(s.onGround&&keys.Space)||(s.guide?!turnX&&!turnY:!s.onGround)
  if(!foot&&s.view===0&&!alt&&returning){
   turnX=turnY=0
   const k=centering?9:2
   const t=min(1-Math.exp(-k*dt),4.5*dt/max(.00001,hypot(s.lookX,s.lookY)))
   s.lookX*=1-t;s.lookY*=1-t
   if(hypot(s.lookX,s.lookY)<.00001){s.lookX=s.lookY=0;centering=false}
   return
  }
  if(!turnX&&!turnY)return
  const x=foot?'wyaw':'lookX',y=foot?'wpitch':'lookY'
  if(!foot&&!orbit)turnX=clamp(s[x]+turnX,-1.53,1.53)-s[x]
  turnY=clamp(s[y]+turnY,foot?-1.47:-.96,foot?1.47:1.19)-s[y]
  const distance=hypot(turnX,turnY)
  const t=distance<.00001?1:min(1-Math.exp(-42*dt),5.2*dt/distance)
  s[x]+=turnX*t;s[y]+=turnY*t
  turnX*=1-t;turnY*=1-t
 }
 const hud=$('play')
 hud.innerHTML=`<div id="flight"><div id="markers"></div><div id="topline"></div><div id="aim"></div><div id="target"></div><div id="actionbar"></div><div id="note"></div><div id="hold"></div><div id="speed"></div><div id="hint"></div><div id="bottomline"></div></div><div id="captions"></div><div id="cutscene"></div>`
 hud.insertAdjacentHTML('beforeend','<div id="mouseHint" role="status"></div>')
 let lastDraw=-1,old=''
 function draw(t,toast){
  let intro=api.intro()
  $('flight').hidden=photo||intro
  if(photo||intro||t-lastDraw<.062)return
  lastDraw=t
  const home=s.mode==='walk'&&place(s)==='地表'
  let near=place(s),foot=s.mode==='walk',at=s.mode==='seat',w=s.w
  let target=worlds[s.target]
  const route=s.route,remote=s.locked&&s.target!==s.world
  const phase=s.warpTime<CHARGE?'航向校准':s.warpTime<HANDOFF?'跃迁加速':s.warpTime<8.1?'高速接近':'制动驶出'
  const km=d=>Math.round(d*.001).toLocaleString('en-US')+' km'
  let state=route?phase:s.pulseTail?(s.pulseTail.fired?'脉冲减速':'蓄能释放'):s.pulseAge>0&&s.pulseAge<spool?'脉冲蓄能':s.pulseAge>=spool&&s.pulseAge<spool+rise?'脉冲加速':s.burst>1?s.guide?'自动着陆 · 脉冲接近':'脉冲推进':s.guide==='vertical'?s.drop.bad?'定点悬停':s.agl<160&&s.gear<.97?'起落架展开':'垂直着陆':s.guide==='launch'?(s.onGround?'升力建立':s.agl<124?'垂直离港':s.agl<720?'推力转向':s.agl<19500?'爬升加速':'轨道插入'):s.guide?s.agl>160?'自动着陆 · 进近':s.gear<.97?'起落架展开':'自动着陆 · 下降':s.onGround?(s.power?'停靠就绪':'主机关闭'):s.cruise?'快速巡航':s.orbit?'环绕轨道':s.assist?'辅助驾驶':'惯性飞行'
  $('topline').innerHTML=`<strong>${route?target.name:w.name}</strong><span>${route?target.code:w.code}</span>　/　${foot?near:state}${s.rate>1?'　×'+s.rate.toFixed(0):''}`
  $('hint').innerHTML=`<kbd>ESC</kbd> 暂停　 <kbd>F1</kbd> 手册　 <kbd>M</kbd> 星图`
  $('speed').hidden=!at||s.onGround
  if(at&&!s.onGround)$('speed').innerHTML=`<strong>${distance(s.agl)}</strong> 离地　　<strong>${speed(s.speed)}</strong> 航速　　<strong>${speed(s.vel.y)}</strong> 升降`
  if(s.w.giant&&at&&!route)$('speed').innerHTML='<strong>'+km(s.alt)+'</strong> 云顶高度　　 <strong>'+speed(s.indicatedSpeed)+'</strong> 航速'
  if(s.burst>1&&!s.w.giant)$('speed').innerHTML='<strong>'+speed(s.indicatedSpeed)+'</strong> 航速　　 <strong>'+distance(s.agl)+'</strong> 离地'
  if(route)$('speed').innerHTML='<strong>'+km(route.length*(1-route.progress))+'</strong> 剩余　　 <strong>'+km(route.speed)+'/s</strong> 航速'
  $('aim').hidden=!!route||!foot&&(!at||s.onGround)
  let prompt=foot?interaction(s,cabin):null
  let goal=at&&s.onGround?(s.power?'长按 空格　手动起飞　　 Z　自动升空　　 长按 P　停机':'长按 H　离开座椅　　 长按 P　启动主机'):s.guide?'Z　接管驾驶　　 V　切换镜头':at?'鼠标　转向　　 W　推进　　 Alt　环视　　 滚轮　缩放　　 V　视角':foot?home?'R　寻船　　 L　头灯　　 低头 E　采样':'E　操作　　 Shift　慢跑　　 L　头灯':''
  if(at&&s.onGround&&s.ignition>.01)goal='升力建立　'+Math.round(s.loadRatio*100)+'%　　 起落架承重　'+Math.round(s.contactLoad*100)+'%'
  if(foot&&near==='气闸')goal='气压 '+Math.round(s.pressure*101)+' kPa　 /　'+(s.innerGoal?'请先关闭内门':s.outerGoal?s.rampGoal?'舷梯已放下　·　返回后请收梯':'放下舷梯或关闭外门':s.pressureGoal?'平衡舱压后开外门':'打开外门或恢复舱压')
  if(foot&&!prompt){
   if(near==='舰桥')goal='沿中央通道前往升降机　·　01 层左舷可出舱'
   if(near==='升降厅')goal='进入升降机，面向楼层按钮按 E'
    if(near==='升降机')goal=s.liftGoal!==s.liftY?'升降机运行中　·　等待平层':'按数字选层或对准面板按 E　 /　1 作业　2 居住与机库　3 舰桥'
    if(near==='居住甲板')goal='02 层　·　升降机旁穿梭机库　 /　前方餐叙与勘测区'
    if(near==='穿梭机库')goal='穿梭机库　·　沿双黄线返回前端，左舷连廊通往升降厅'
   if(near==='整备间')goal=s.innerGoal?'通过内门后请关闭内门':'对准黑黄门框旁的内舱门面板按 E'
   if(near==='作业甲板')goal='沿琥珀色地线前往左舷气闸'
   if(near==='舷梯')goal='返回时进入气闸，再依次收梯、关门、复压'
  }
  if(at&&!s.onGround&&!s.guide&&s.agl>=2200)goal=(remote?'长按 J　跃迁':'M　规划航线')+'　　 按住 R　脉冲推进　　 C　巡航'+(w.giant?'':'　　 N　垂直着陆')
  if(at&&!s.guide&&!s.onGround&&s.agl<2200)goal='N　垂直着陆　　 G　起落架　　 X　制动　　 V　视角'
  if(at&&s.guide==='vertical')goal='N　接管驾驶　　 V　切换镜头'
  if(at&&!s.guide&&!s.onGround&&s.locked&&!remote&&!w.giant)goal='N　垂直着陆　　 Z　飞往标记'+(s.agl>2300?'　　 按住 R　脉冲推进':'　　 X　制动')+'　　 V　视角'
  if(route)goal=s.warpTime<CHARGE?'J　取消跃迁　　 V　切换镜头':'V　切换镜头　　 J　加快抵达'
  let tags=''
  if(at&&!s.warpTime&&s.view!==2){
   const cam=view.cam
   for(let {w:newWorld,dir,range} of nearby(s)){
    if(s.agl<=8000||newWorld.i===s.target&&remote||newWorld.R/range<.00025)continue
    if(dir.y< -Math.sqrt(1-Math.pow(w.R/(w.R+s.alt),2)))continue
    const proj=dir.clone().applyQuaternion(cam.quaternion.clone().invert())
    if(proj.z>-.01)continue
    proj.applyMatrix4(cam.projectionMatrix)
    if(abs(proj.x)>.87||abs(proj.y)>.79)continue
    tags+='<div class="navpin '+(remote&&newWorld.i===s.target?'active':'')+'" style="left:'+(50+50*proj.x)+'%;top:'+(50-50*proj.y)+'%">◇　'+newWorld.name+'</div>'
   }
  }
  $('markers').innerHTML=tags
  const remap=str=>str.replace(/空格|Shift|(?<![A-Z])[A-Z](?![A-Z])/g,k=>keyName(prefs.bindings?.[k==='空格'?'Space':k==='Shift'?'ShiftLeft':'Key'+k])||k)
  $('flight').classList.toggle('outside',at&&s.view>0)
  $('flight').classList.toggle('pedestrian',foot)
  $('bottomline').replaceChildren()
  for(let item of remap(goal).split(/　{2,}/)){
   const hint=document.createElement('span')
   const match=item.match(/^(长按 |低头 |按住 )?([A-Z]|空格|Shift|Space|Ctrl)　? ?(.+)$/)
   if(match){
    if(match[1])hint.append(match[1])
    const key=document.createElement('kbd');key.textContent=match[2]
    hint.append(key,match[3])
   }else hint.textContent=item
   $('bottomline').append(hint)
  }
  $('actionbar').innerHTML=prompt?`<kbd>${remap('E')}</kbd> ${prompt.name}`:''
  $('target').innerHTML=!at?'':route?'<small>'+phase+'　'+Math.floor(route.progress*100)+'%</small>'+worlds[route.from].name+'　→　'+target.name:remote?'<small>已锁定　·　'+km(legDistance(s,target))+'</small>'+target.name+'　长按 J 跃迁':w.giant?'<small>气态巨行星 · 无固态地表</small>M 选择卫星 '+worlds[w.parent].name:s.locked?'<small>着陆点　·　'+distance(s.dst)+'</small>'+target.name+(s.guide==='land'?'　自动着陆':s.onGround?'　停稳':'　Z 飞往标记'):'<small>未规划航线</small>M 星图　/　T 目视锁定'
  if(foot&&s.guideHome){
    let [x,z,title]=footGuide(s)
    let dx=x-s.player.x,dz=z-s.player.z
    let dir=Math.atan2(-dx,-dz)-s.wyaw
    $('target').innerHTML=`<small>${title}</small><span style="display:inline-block;transform:rotate(${-dir}rad)">↑</span>　${distance(hypot(dx,dz))}`
  }
  $('note').textContent=route?(s.warpTime<CHARGE?'自动对准 '+target.name+'　·　'+(CHARGE-s.warpTime).toFixed(1)+' s':'距出口　'+((ARRIVAL-s.warpTime)/(s.abort?2.25:1)).toFixed(1)+' s'):s.guide==='vertical'&&s.drop.bad?s.drop.bad+'　·　悬停中，按 N 接管':toast||(s.bad&&s.agl<100&&!s.guide&&!s.onGround?s.bad:'')
  $('hold').style.setProperty('--hold',100*(route?route.progress:clamp(timer/.75))+'%')
  $('hold').hidden=!holding&&!route
 }
 function tick(dt){
  if(s.mode!==lastmode){clear();lastmode=s.mode;magnification=1}
  if(holding&&!keys[holding]){holding='';timer=0}
  if(holding&&keys[holding]){
   timer+=dt
   if(timer>=.75){let x=holding;timer=0;holding='';action(x)}
  }
  if(s.mode==='walk'){
   s.wyaw+=(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))*dt*1.83
   s.wpitch=clamp(s.wpitch+(Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown))*dt*1.27,-1.47,1.47)
  }
  advanceTurn(dt)
 }
 const pin=document.createElement('div')
 pin.id='destination'
 pin.innerHTML='<i></i><span></span><small></small>'
 $('flight').append(pin)
 function marker(others){
  const remote=s.target!==s.world,cam=view.cam
  pin.hidden=!s.locked||!!s.route||api.intro()||(!remote&&s.w.giant)||(!remote&&s.onGround&&s.dst<12)
  if(pin.hidden)return
  const dest=worlds[s.target],o=remote&&others.find(a=>a.w===dest)
  const pos=remote?(o?o.delta.clone():departure(dest).multiplyScalar(legDistance(s,dest))):siteVector(s,s.targetSite,surface(s.w,...s.targetSite))
  const range=max(0,pos.length()-(remote?dest.R:0))
  const beyond=!remote&&pos.y< -s.alt-20&&s.dst>Math.sqrt(2*s.w.R*max(0,s.agl))
  pos.sub(cam.position).applyQuaternion(cam.quaternion.clone().invert())
  const depth=-pos.z,screen=cam.projectionMatrix.elements
  let x=pos.x*screen[0],y=-pos.y*screen[5]
  if(depth<0&&hypot(x,y)<.001)y=1
  const bound=max(abs(x)/.78,abs(y)/.60),edge=bound>depth
  const scale=max(.0001,depth,bound)
  pin.style.left=(50+50*x/scale)+'%'
  pin.style.top=(50+50*y/scale)+'%'
  pin.classList.toggle('edge',edge)
  pin.classList.toggle('flip',x/scale>.4)
  pin.firstChild.style.transform='rotate('+(edge?Math.atan2(y,x)+Math.PI*.5:Math.PI*.25)+'rad)'
  pin.children[1].textContent=remote?dest.name+(o?'':' · 跨星系'):(beyond?'地平线外':'着陆标记')
  pin.lastChild.textContent=range>=1e9?(range/1e9).toFixed(2)+' 百万 km':range>1e5?Math.round(range/1000).toLocaleString('en-US')+' km':distance(range)
 }
 let controller={ui,sound,prefs,draw,marker,tick,clear,save,start,keydown,point}
 controller.poll=gamepad(s,controller,api);return controller
}
