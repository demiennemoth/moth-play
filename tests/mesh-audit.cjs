const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
global.window=global
for(const f of ['reliquary','atelier','orchard','village','estate-models'])require('../'+f+'.js')
const sums={}
function inspect(group,id,parts){
 const s=sums[group]??={models:0,triangles:0,zeroNormals:0,transparent:0}
 s.models++
 assert(parts.length,id)
 for(const p of parts){
  assert(p.pos.length===p.norm.length && p.pos.every(Number.isFinite)&&p.norm.every(Number.isFinite),id)
  const n=p.idx||p.pos
  assert(n.length%3===0,id)
  if(p.idx)assert(p.idx.every(i=>i<p.pos.length/3),id)
  if(p.color[3]<1)s.transparent++
  for(let i=0;i<p.norm.length;i+=3)if(Math.hypot(p.norm[i],p.norm[i+1],p.norm[i+2])<1e-6)s.zeroNormals++
  s.triangles+=n.length/(p.idx?3:9)
 }
}
for(const v of Atelier.items.filter(v=>v.k))inspect(Atelier.groups[v.k]||v.k,v.id,Atelier.model(v.k,v.i))
for(let i=0;i<5;i++)inspect('Arcade',i,Atelier.model(10,i))
const shell=Atelier.model(9,0)
inspect('Interior','casework',shell)
for(const part of shell)for(let i=0;i<part.pos.length;i+=3){
 const [x,y,z]=part.pos.subarray(i,i+3)
 if(z>0&&Math.abs(x)<6)assert(y<.3,'Front rail blocks the player')
}
Village((id,p)=>inspect('Village',id,p))
for(const [id] of EstateModels.catalog)inspect('Estate',id,EstateModels.mesh(id))
const batches=EstateModels.catalog.flatMap(([id])=>EstateModels.mesh(id)).length
assert(batches<=80, "Furniture batch regression: "+batches)
const src=fs.readFileSync('index.html','utf8')
const decode=vm.runInThisContext('(()=>{'+src.slice(src.indexOf('function decode(value)'),src.indexOf('const models=Object.fromEntries'))+';return loadGLB})()')
for(const [id,data] of Object.entries(JSON.parse(src.split(',DATA=')[1].split(';')[0])))inspect(id==='Moth'?id:'Farm',id,id==='Moth'?Reliquary.tailor(decode(data)):decode(data))
for(const dir of ['life04','gothic'])for(const f of fs.readdirSync(dir).filter(v=>v.endsWith('.glb')))inspect(dir,f,decode(Uint8Array.from(fs.readFileSync(dir+'/'+f))))
for(const [id,data] of Object.entries(JSON.parse(fs.readFileSync('life04/home.json','utf8'))))inspect('Home',id,decode(data))
global.fetch=async path=>({ok:true,arrayBuffer:async()=>Uint8Array.from(fs.readFileSync(path)).buffer})
Reliquary.load((id,parts)=>{
 assert.equal(parts[0].pigment.length,parts[0].pos.length)
 inspect('Reliquary',id,parts)
}).then(()=>{
 assert.equal(sums.Reliquary.models,11)
 for(const [k,s] of Object.entries(sums))assert.equal(s.zeroNormals,0,k)
 console.log(sums)
})
