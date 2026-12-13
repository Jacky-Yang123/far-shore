export const names={
 KeyW:'前进',KeyS:'后退',KeyA:'左移',KeyD:'右移',KeyQ:'左滚',KeyE:'操作 / 右滚',Space:'上升 / 跳跃',ControlLeft:'下降 / 蹲下',ShiftLeft:'加力 / 慢跑',KeyZ:'引导驾驶',KeyN:'原地垂直着陆 / 接管',KeyV:'切换镜头',KeyB:'改平',KeyL:'照明',KeyG:'起落架',KeyM:'星图',KeyT:'目视锁定',KeyJ:'跃迁',KeyP:'主机开关',KeyH:'离开座椅',KeyR:'脉冲推进 / 寻船',KeyF:'飞行辅助',KeyC:'巡航',KeyX:'制动',AltLeft:'环视'
}
export const keyName=code=>code?.replace(/^Key/,'').replace('Left','').replace('Control','Ctrl').replace('Space','空格').replace('Digit','')||''
export function configureKeys(root,prefs,save){
 const map=prefs.bindings??(prefs.bindings={})
 const section=document.createElement('details')
 section.className='keyChoices'
 section.innerHTML='<summary>自定义键位</summary><div class="key-grid"></div><button class="resetkeys">恢复默认键位</button>'
 root.appendChild(section)
 const grid=section.querySelector('.key-grid')
 let picking=''
 function redraw(){
  grid.replaceChildren()
  for(let [action,text] of Object.entries(names)){
   const b=document.createElement('button')
   b.innerHTML='<span>'+text+'</span><kbd></kbd>'
   b.lastElementChild.textContent=picking===action?'按键…':keyName(map[action]||action)
   b.onclick=()=>{picking=action;redraw()}
   grid.appendChild(b)
  }
 }
 section.querySelector('.resetkeys').onclick=()=>{for(let a in map)delete map[a];picking='';redraw();save()}
 function choose(e){
  if(!section.isConnected){removeEventListener('keydown',choose,true);return}
  if(!picking)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.code!=='Escape'&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ControlLeft|AltLeft)$/.test(e.code)){
   let old=map[picking]||picking
   let swap=Object.keys(names).find(n=>(map[n]||n)===e.code)
   if(swap)map[swap]=old
   map[picking]=e.code
   save()
  }
  picking='';redraw()
 }
 addEventListener('keydown',choose,true)
 redraw()
}
export function gamepad(s,input,api){
 let previous=[],held=[],prev=0,active=false
 const focusMove=n=>{
  let list=[...document.querySelectorAll((input.ui.current?'#overlay':'#title')+' button:not(:disabled),#overlay input,#overlay select')].filter(o=>o.getClientRects().length)
  if(list.length)list[(list.indexOf(document.activeElement)+n+list.length)%list.length].focus()
 }
 return ()=>{
  const pad=navigator.getGamepads?.()?.[0]
  if(!pad){
   if(active){input.clear();held=[];previous=[];active=false}
   return
  }
  active=true
  let now=performance.now(),dt=Math.min(.06,(now-prev)/1000);prev=now
  let down=pad.buttons.map(b=>b.pressed),hit=i=>down[i]&&!previous[i]
  let axis=i=>{let x=pad.axes[i]||0;return Math.abs(x)<.14?0:Math.sign(x)*Math.pow((Math.abs(x)-.14)/.86,1.55)}
  if(!api.playing()||input.ui.current){
   if(hit(12)||hit(14))focusMove(-1)
   if(hit(13)||hit(15))focusMove(1)
   if(hit(0)){if(document.activeElement?.tagName==='BUTTON')document.activeElement.click();else if(!api.playing())input.start()}
   if((hit(1)||hit(9))&&input.ui.current)input.ui.close()
   previous=down;return
  }
  if(hit(9))input.ui.open('pause')
  if(api.intro()){if(hit(0))api.skip();previous=down;return}
  let foot=s.mode==='walk',x=axis(0),y=axis(1)
  let commands=foot?['KeyE','ControlLeft','Space','KeyR','ShiftLeft','KeyL','','','KeyM','','ShiftLeft','KeyL']:['Space','ControlLeft','KeyX','KeyV','KeyQ','KeyE','KeyS','KeyW','KeyM','','ShiftLeft','KeyL','KeyZ','KeyP','KeyH','KeyJ']
  let buttons=commands.filter((c,i)=>c&&down[i])
  if(x<-.21)buttons.push('KeyA');if(x>.21)buttons.push('KeyD')
  if(y<-.21)buttons.push('KeyW');if(y>.21)buttons.push('KeyS')
  for(let code of held)if(!buttons.includes(code))api.keys[code]=false
  for(let code of buttons)if(!held.includes(code)){api.keys[code]=true;input.keydown(code)}
  if(!input.ui.current)input.point(axis(2)*dt*815,axis(3)*dt*683)
  previous=down;held=buttons
 }
}
