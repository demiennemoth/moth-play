const assert=require('node:assert/strict')
global.window=global
global.setInterval=()=>{}
let ui,gate
global.document={createElement:()=>({querySelector:()=>null}),body:{append(el){ui=el},classList:{add(){},remove(){}}}}
require('../atelier.js')
require('../estate-models.js')
require('../living.js')
require('../demienne.js')
require('../woodcut.js')
require('../orchard.js')
require('../village.js')
require('../hollow.js')
const state={coins:30000,midnight:{dust:22,expansion:{models:['E01']},xp:321},worn:{head:'C01'}}
let saved
Hollow({state,canvas:{addEventListener(){}},addMesh(id){assert(id.startsWith('hollow-'))},gl:{enable(){},disable(){},depthMask(){},blendFunc(){},blendColor(){},clear(){}},save(){saved=JSON.stringify(state)}},state.midnight,{append(el){gate=el}},{})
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
 for(let t=0;t<45;t++)window.hollowFrame(()=>{},()=>{},8,6,performance.now()+i*2500+t*50,()=>{},()=>{})
 assert.equal(h.friends[i],1)
 assert.match(ui.innerHTML,/Плоды Лунного сада/)
 act('order')
 assert.match(ui.innerHTML,/Чай · /)
 act('order')
 assert(ui.innerHTML.includes('data-h="promise'+i+'"'))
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
  for(let t=0;t<25;t++)window.hollowFrame(()=>{},()=>{},8,6,30000+round*8000+i*1500+t*50,()=>{},()=>{})
 }
 assert.equal(Object.keys(h.lights).length,4)
 assert.equal(h.bag.C05,beforeLights+1)
}
console.log('PASS four altars, one-time reward')
const route=Living.route(0,0,6,0,[[3,0,1.3]],()=>true)
assert(route.length>1)
assert.deepEqual(route.at(-1),[6,0])
const clock=Date.now
let time=clock()
Date.now=()=>time
let tick=200000
function venue(id){
 act('tab0','go'+id,'door')
 for(let j=0;j<48;j++)window.hollowFrame(()=>{},()=>{},8,6,tick+=50,()=>{},()=>{})
 assert(ui.innerHTML.includes('data-h="work"'),id)
}
function investigate(i,answer,choice){
 act('tab12','cue1')
 assert.equal(h.life.curtain.length,i)
 for(let j=0;j<2;j++){
  act('seekfile'+j)
  for(let t=0;t<48;t++)window.hollowFrame(()=>{},()=>{},8,6,tick+=50,()=>{},()=>{})
  assert(ui.innerHTML.includes('data-h="inspectfile'+j+'"'),i)
  act('inspectfile'+j)
 }
 act('deduce'+((answer+1)%3),'cue1')
 assert.equal(h.life.inquest[i],3)
 assert.equal(h.life.curtain.length,i)
 act('deduce'+answer,'cue'+choice,'cue1','tab7','read')
 assert.equal(h.life.inquest[i],7)
 assert.equal(h.life.curtain.length,i+1)
}
h.stock=16;h.feed=10;h.honey=4;h.tea=11
venue(2);act('work','back','tab7','read','read')
assert.equal(h.life.chapter,1)
investigate(0,1,1)
assert.equal(h.stock,12)
assert.equal(h.life.chapter,2)
venue(3);act('bake','serve')
venue(5);act('work')
venue(6);act('work')
venue(7);act('work')
venue(8);act('work','work','back','tab7','read')
assert.equal(h.life.chapter,2)
investigate(1,2,2)
investigate(2,0,1)
assert.equal(h.life.chapter,4)
venue(4);act('work','back','tab7','read')
assert.equal(h.life.chapter,4)
assert(!h.life.dawn)
investigate(3,1,2)
venue(4);act('work','back','tab7','read')
assert.deepEqual(h.life.curtain,[1,2,1,2])
assert.equal(h.life.chapter,5)
venue(9);act('work');time+=2200;act('reel')
venue(10);act('work');time+=2000;act('reel')
assert.equal(h.life.fish,1)
venue(11);act('work')
assert.equal(h.life.perfume,1)
venue(12);act('thread','thread')
assert.equal(h.life.silk,2)
venue(13);act('work')
const start=state.coins
act('tab6','cat1','ten')
assert.equal(state.coins,start-200)
assert(h.history.slice(0,10).some(id=>Atelier.items.find(a=>a.id===id).tier===2))
Date.now=clock
console.log('PASS obstacle routing, 12 venues, 5 chapters, fishing, crafting, multi-draw')
act('tab1')
assert.match(ui.innerHTML,/Залы приюта/)
assert(!ui.innerHTML.includes('Мой дом'))
h.rooms[0]=[{id:'D06',x:1,y:2,rot:0,up:.14}]
const oldUrns=h.bag.D06
act('saveplan','take0')
assert.equal(h.bag.D06,oldUrns+1)
act('undo')
assert.equal(h.bag.D06,oldUrns)
assert.equal(h.rooms[0].length,1)
act('redo','applyplan')
assert.equal(h.rooms[0].length,1)
assert.equal(h.bag.D06,oldUrns)
act('tab2','plot2','itemP01','plant')
assert.equal(h.plots[2].id,'P01')
console.log('PASS room history, layout restore, chosen garden bed')
const notes=Atelier.items.map(item=>Demienne.note(item.id))
assert(notes.every(note=>typeof note==='string'&&note.length>10))
assert.equal(new Set(notes).size,150)
assert.equal(Demienne.pages.length,6)
act('tab7','leaf5')
assert(ui.innerHTML.includes('третью чашку'))
console.log('PASS 150 object memories, six pages, final letter')
// Simulate a finished game whose curtain choices predate the eight documents.
act('tab12')
assert.match(ui.innerHTML,/Письмо без марки/)
const finalChoices=[...h.life.curtain],stock=h.stock
h.life.inquest.fill(0)
act('tab7','tab12')
assert.match(ui.innerHTML,/Архив пожара/)
for(const answer of [1,2,0,1]){
 for(const j of [0,1]){
  act('seekfile'+j)
  for(let n=0;n<48;n++)window.hollowFrame(()=>{},()=>{},8,6,tick+=50,()=>{},()=>{})
  act('inspectfile'+j)
 }
 act('deduce'+answer)
}
assert.match(ui.innerHTML,/Мать Софьи/)
assert.deepEqual(h.life.curtain,finalChoices)
assert.equal(h.stock,stock)
assert.equal(h.life.chapter,5)
console.log('PASS archive, old choices and final letter')
function walk(){
 for(let n=0;n<65;n++)window.hollowFrame(()=>{},()=>{},8,6,tick+=50,()=>{},()=>{})
}
Object.assign(h,{stock:2,feed:4,tea:0})
Object.assign(h.life,{silk:3,fish:1})
act('tab7','tab13')
for(let i=0;i<10;i++){
 const visit='neighbor'+i,choice='decide'+(2*i+i%2)
 act(visit);walk()
 assert(ui.innerHTML.includes('data-h="promise'+i+'"'),i)
 act('promise'+i)
 assert.equal(h.life.bonds[i],1)
 act(visit);walk()
 if(!i){
  act(choice)
  assert.equal(h.life.bonds[i],1)
  h.tea=3
  act('tab13',visit);walk()
 }
 assert(ui.innerHTML.includes('data-h="'+choice+'"'),i)
 act(choice,choice)
 assert.equal(h.life.bonds[i],2+i%2)
 act(visit);walk()
 const before=h.affection[i]||0
 act('reply'+i,'reply'+i)
 assert.equal(h.affection[i],before+2)
 assert.equal(h.life.bonds[i],4+i%2)
 act('tab13')
}
assert.equal(h.stock+h.tea+h.feed+h.life.silk+h.life.fish,0)
assert.match(ui.innerHTML,/Первая ночь без дежурных/)
assert.match(ui.innerHTML,/Пять тёплых окон/)
assert.deepEqual(JSON.parse(saved).midnight.hollow.life.bonds,h.life.bonds)
console.log('PASS ten residents, missing supplies, one-time decisions, replies and memorial')
const dustBeforeVisit=state.midnight.dust
act('invite5','guest','guest')
assert.equal(h.life.invitee,5)
assert.equal(state.midnight.dust,dustBeforeVisit+2)
assert.match(ui.innerHTML,/Корвин весь вечер/)
act('tab13','invite1')
assert.equal(h.life.invitee,5)
console.log('PASS invitation, daily limit and saved visit')
