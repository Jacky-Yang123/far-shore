import {v,PI,clamp,cos,sin} from './math.js'
export const systems=['栈湾','余烬','寒汐','双炬']
const data=[
['澄海','CHENGHAI','温带海洋 · 栈湾七号台',6371,9.81,1,0x6c796c,0x202e30,0xabcee5,0x224b64,0.35],
['折弦','CHORD','冰卫星 · 断环盆地',1680,1.57,0,0xc5d4da,0x3a5365,0x6d879d,0x8195a3,0.12],
['灰砾','ASHEN','低重力 · 破碎巨坑',215,.42,0,0x9c9288,0x49474a,0xb6b2aa,0x786f60,.05],
['回澜','SWELL','风暴海洋 · 火山岛弧',5470,8.5,1.2,0x6b8463,0x2f3938,0x90d5e8,0x124361,.6],
['铁锈湾','OXIDE','薄尘 · 古河谷',3390,3.71,.12,0xbd7149,0x67361f,0xd49f7a,0x463832,.06],
['长昏','VESPER','潮汐锁定 · 斜照高地',5160,7.63,.28,0xb8885d,0x534132,0xf6b39b,0x646577,.2],
['黑汐','CINDER','玄武岩 · 活跃裂隙',3600,5.46,.23,0x554741,0x1e191b,0xae7668,0xff5211,.18],
['白釉','KAOLIN','蒸发盐盆地 · 晶簇',5875,9.25,.79,0xffefcc,0x86644c,0x82adba,0xc5ad87,.07],
['鸣砂','SIROCCO','风蚀沙海 · 红色岩盘',4700,6.8,.68,0xe0a769,0xae5931,0xd29d79,0xb66338,.08],
['缺月','BREACH','无大气 · 冲击玻璃',1030,1.1,0,0x686975,0x24222d,0xd6c6b8,0x9c8f85,.02],
['蓝脊','FISSURE','水冰 · 古裂带',2440,2.67,.035,0x9bd2e5,0x22597a,0xb4d4e7,0xb2dbea,.035],
['鸦海','CORVUS','液态烃湖 · 浓霾',2640,1.68,1.46,0x9e6b36,0x44231b,0xffb257,0x27241d,.55],
['远瀑','PLUME','冰粒喷流 · 极地',630,.65,0,0xe0d9d0,0x607789,0x99aabb,0xb4bbc6,.04],
['负雪','WHITEOUT','极寒 · 冰川',4229,6.43,1.1,0xe1e4ed,0x3f4c5e,0x9eaec1,0x57778d,.67],
['回针','SPINDLE','层状沉积 · 极昼',2700,3.2,.45,0xc7a793,0x69595d,0xab9db8,0xe6d8cf,.22],
['双影','PARHELION','双星 · 台地',4680,7.3,.54,0xc5bcaf,0x504e56,0xbab1ab,0x6d6d7a,.15],
['绿砾','OLIVINE','橄榄岩 · 海蚀台',5825,9.62,.75,0x8e9960,0x454738,0xd1e7bd,0x243b3a,.18],
['云井','CALDERA','高压大气 · 火山口',7060,12.04,1.75,0x917b65,0x4d433d,0x98c7dc,0x226389,.79],
['弧灯','HALO','环影 · 断崖',1330,1.4,0,0xb4aca7,0x5e5552,0xc2c5ce,0x726f6e,.02],
['旧雨','PLUVIA','湖群 · 峰林',6380,9.93,1.1,0x788f88,0x2c3a38,0x8ab8b9,0x234553,.43]]
export const worlds=data.map(([name,code,bio,R,g,air,base,rock,sky,sea,cloud],i)=>({i,name,code,bio,R:R*1000,g,air,base,rock,sky,sea,cloud,system:i/5|0,wet:[0,3,11,16,17,19].includes(i),day:7200+1137*i,seed:410+i*523}))
// Ringed primaries use the same indices in the navigation catalogue and the sky.
export const giants=[1,18].map((parent,k)=>({
 ...worlds[parent],i:20+k,parent,giant:true,name:k?'霜冠':'金阑',code:k?'RIME':'AUREOLE',
 bio:'带环气态巨行星 · '+worlds[parent].name+'的主星',system:worlds[parent].system,
 R:k?19200000:15800000,g:k?12.2:10.3,base:k?0x91b6c5:0xd7ae7a,cloud:0,day:38200
}))
export const destinations=[...worlds,...giants]
export const planet=i=>destinations[i]
export const SUN=v(-.58,.24,-.78).normalize()
export function sunlight(w,time){let a=w.i===5?0:time*PI*2/w.day
 return v(-.68*cos(a)+.05*sin(a),((w.i===1?.82:w.i===2?.51:w.i===9?.44:.12+.06*(w.i%6)))*cos(a)+.96*sin(a),-.73*cos(a)+.12*sin(a)).normalize()}
