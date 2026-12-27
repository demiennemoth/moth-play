const assert=require('node:assert/strict'),fs=require('node:fs')
global.window=global
require('../orchard.js')
const L=JSON.parse(fs.readFileSync('index.html','utf8').split('const L=')[1].split(',DATA=')[0])
const keys=L.plots.map(p=>p.id)
Orchard.layout(L)
assert.equal(keys.length,80)
const plots={},scene=[]
for(const p of L.plots){
 assert.equal(L.plots.filter(q=>Math.abs(p.x-q.x)<3.52&&Math.abs(p.y-q.y)<3.14).length,1)
 assert.equal(Orchard.interact(p.x,p.y,{plots}),false)
 plots[p.id]={state:p.initial}
}
assert.deepEqual(keys,L.plots.map(p=>p.id))
let clicks=[],watered=[]
global.document={querySelector:s=>({click:()=>clicks.push(s)})}
global.midnightFarm=(act,p)=>{assert.equal(act,'water');assert(!p.watered);p.watered=true;watered.push(p)}
Orchard.interact(6.9,-19,{plots})
Orchard.interact(-10,26.8,{plots})
assert.deepEqual(clicks,['[data-go=farm]','[data-nav=shop]'])
for(const [i,crop] of ['shade','turnip','moon'].entries()){
 const p=plots[keys[i]]
 Object.assign(p,{state:'growing',crop,until:Date.now()+60000})
 Orchard.interact(12,-21,{plots})
 assert.equal(watered.at(-1),p)
}
assert.equal(watered.length,3)
function stage(i){
 const list=[]
 Orchard.populate(list,L,{plots})
 for(const name of ['moon','turnip','shade'])assert(list.some(p=>p.asset==='hollow-'+name+i))
}
stage(1)
watered.forEach(p=>p.until=Date.now()+1000)
stage(2)
watered.forEach(p=>p.state='ready')
stage(3)
console.log('PASS 80 plots, 3 facilities, 9 growth models')
const grouped=Orchard.batches([{asset:'oak',x:1,y:2,z:3,rot:90},{asset:'oak',x:2,y:4}])
assert.equal(grouped.size,1)
assert.equal(grouped.get('oak').length,8)
assert.deepEqual([...grouped.get('oak').slice(0,3)],[1,3,-2])
assert.ok(Math.abs(grouped.get('oak')[3]-Math.PI/2)<1e-5)
const forest=[]
Orchard.populate(forest,L,{plots})
for(const tree of forest.filter(item=>/-(elder|ash|willow|fir|cypress)$/.test(item.asset))){
 for(const bed of L.plots)assert(Math.abs(tree.x-bed.x)>2.7||Math.abs(tree.y-bed.y)>2.65,bed.id+' under '+tree.asset)
}
assert(!forest.some(p=>p.asset==='hollow-saint'))
// Fixed flowerbeds must clear even the plots that are still for sale.
// Bound rotating plants by their full sweep, fixed troughs by their footprint.
require('../village.js')
const footprints={}
Village((id,parts)=>{
 if(!/^(bank\d|briar|thicket|parterre)$/.test(id))return
 let radius=0,x=0,y=0
 for(const {pos} of parts)for(let i=0;i<pos.length;i+=3){
  x=Math.max(x,Math.abs(pos[i]))
  y=Math.max(y,Math.abs(pos[i+2]))
  radius=Math.max(radius,Math.hypot(pos[i],pos[i+2]))
 }
 footprints['hollow-'+id]={x,y,radius}
})
assert.equal(Object.keys(footprints).length,7)
for(const obj of forest){
 const f=footprints[obj.asset]
 if(!f)continue
 for(const bed of L.plots){
  const u=Math.abs(obj.x-bed.x)-1.61,v=Math.abs(obj.y-bed.y)-1.34
  assert(obj.rot?Math.hypot(Math.max(0,u),Math.max(0,v))>f.radius:u>f.x||v>f.y,bed.id+' under '+obj.asset)
 }
}
console.log('PASS planting clearance')
