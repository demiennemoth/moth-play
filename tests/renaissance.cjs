const assert=require('node:assert/strict')
global.window=global
global.setInterval=()=>{}
let ui,gate
global.document={createElement:()=>({querySelector:()=>null}),body:{append(el){ui=el},classList:{add(){},remove(){}}}}
require('../atelier.js')
require('../estate-models.js')
require('../hollow.js')
const state={coins:30000,midnight:{dust:22,expansion:{models:['E01']},xp:321},worn:{head:'C01'}}
let saved
Hollow({state,canvas:{addEventListener(){}},addMesh(id){assert(id.startsWith('hollow-'))},gl:{},save(){saved=JSON.stringify(state)}},state.midnight,{append(el){gate=el}},{})
gate.onclick()
const h=state.midnight.hollow
function act(...actions){for(let v of actions)ui.onclick({target:{closest(){return {dataset:{h:v}}}}})}
assert.equal(new Set(Atelier.items.map(a=>a.id)).size,150)
assert.deepEqual(Atelier.groups.map((_,k)=>Atelier.items.filter(a=>a.k===k).length),[30,25,20,15,15,15,10,20])
for(let a of Atelier.items){
 if(a.k)for(let p of Atelier.model(a.k,a.i)){
 assert(p.pos.length&&p.pos.length%9===0&&p.pos.length===p.norm.length)
 assert(p.pos.every(Number.isFinite)&&p.norm.every(Number.isFinite))
 }
}
act('tab6','cat7')
Math.random=()=>.95
let dust=state.midnight.dust
for(let i=0;i<10;i++)act('wish')
assert.equal(h.pity,0)
assert.equal(Atelier.items.find(a=>a.id===h.history[0]).tier,2)
assert.equal(state.midnight.dust,dust+16)
h.stock=20;h.tea=10
for(let i=0;i<10;i++){
 act('tab0','go'+[2,2,5,3,4,8,6,3,7,9][i],'meet'+i)
 for(let t=0;t<45;t++)window.hollowFrame(()=>{},()=>{},8,6,performance.now()+i*2500+t*50,()=>{})
 act('order','order')
 assert.equal(h.friends[i],3)
 assert(h.bag['C'+String(i+1).padStart(2,'0')])
}
act('tab4','cat3')
for(let a of Atelier.items.filter(a=>a.k===3))act('item'+a.id,'buy')
assert.equal(Object.keys(h.built).length,15)
act('tab2','plot0','itemP01','plant')
assert(h.plots[0].wet)
h.plots[0].until=0
act('plot0','tea')
assert(h.honey&&h.tea)
act('elixir')
assert.equal(h.honey,0)
assert.equal(JSON.parse(saved).midnight.xp,321)
assert.deepEqual(JSON.parse(saved).midnight.expansion.models,['E01'])
assert.equal(JSON.parse(saved).worn.head,'C01')
console.log('PASS geometry, legacy fields, pity and duplicates, all neighbor orders, buildings, automatic watering, tea and alchemy')
const beforeLights=h.bag.C05||0
for(let round=0;round<2;round++){
 for(let i=10;i<14;i++){
  act('tab0','go'+i,'loot')
  for(let t=0;t<25;t++)window.hollowFrame(()=>{},()=>{},8,6,30000+round*8000+i*1500+t*50,()=>{})
 }
 assert.equal(Object.keys(h.lights).length,4)
 assert.equal(h.bag.C05,beforeLights+1)
}
console.log('PASS four altars, one-time reward')
