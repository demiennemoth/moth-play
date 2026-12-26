const assert=require('node:assert/strict')
global.window=global
require('../village.js')
const models={}
Village((id,parts)=>models[id]=parts)
const stone=models.chapel.find(p=>p.surface===26)
assert(stone)
assert.equal(stone.norm.length,stone.pos.length)
assert(stone.norm.every(Number.isFinite))
assert(stone.pos.every(Number.isFinite))
assert.equal(stone.pos.length%9,0)
for(let i=0;i<stone.pos.length;i+=3){
 const [x,y,z]=stone.pos.subarray(i,i+3)
 // Jamb backs embed 0.08 units into the facade at 1.50.
 assert(z>=1.419 && z<2.2)
 assert(y>1.2 || Math.abs(x)>.5)
}
assert(!models.inn.some(p=>p.surface===26))
console.log('Stone portal triangles',stone.pos.length/9)
