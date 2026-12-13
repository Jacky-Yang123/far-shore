import {worldLight} from './surfaces.js'
import {game} from './game.js'
import * as T from 'three'
import {v,sin,cos,PI} from './art.js'
import {makeRenderer} from './render.js'
import {createShip} from './ship.js'
import {worlds} from './worlds.js'
const view=makeRenderer()
const {scene,cam,key,fill}=view
const ship=createShip(scene)
scene.userData.vessel=ship.root
const $=s=>document.querySelector('#'+s)
$('title').hidden=false
let start=performance.now()
function title(t){
 cam.position.set(-298+sin(t*.044)*12,144+sin(t*.042)*7,-232+11*sin(t*.052))
 if(cam.aspect<1){cam.position.multiplyScalar(1.5);cam.lookAt(0,-18,-8)}
 else cam.lookAt(46,5,-19)
 cam.fov=cam.aspect>1?Math.max(34,64/cam.aspect):Math.min(74,30/cam.aspect)
 cam.updateProjectionMatrix()
 let sun=v(.46,.351,-.82).normalize().applyQuaternion(cam.quaternion)
 key.intensity=8.54;key.color.set(0xffddaf);fill.intensity=.524;scene.environmentIntensity=.171;fill.color.set(0x9ac5f4);fill.groundColor.set(0x7398c3)
 view.light(sun,v(),209)
 let earth=v(.38,-1.07,-.94).normalize().applyQuaternion(cam.quaternion)
 worldLight.planetDisk.value.set(earth.x,earth.y,earth.z,.712)
 worldLight.planetTone.value.set(0x77a6d0).multiplyScalar(.43)
 view.backdrop(cam,worlds[0],3e6,sun,t,true)
 ship.update(0,.61+.022*sin(t*1.4),false)
}
game(view,ship,title)
