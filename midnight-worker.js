// Only the game and its own assets participate. Unrelated GitHub Pages routes pass through.
const cacheName='midnight-final-121'
const base=self.registration.scope
const shell=['engraving/ashlar.jpg','sounds/knock.mp3','sounds/hinge.mp3','sounds/toll.mp3','engraving/visitor.svg','engraving/livery.webp','engraving/keyplate.webp',...Array.from({length:12},(_,i)=>'engraving/atlas-'+(i+2)+'.webp'),'engraving/damask.webp','engraving/relief.webp','engraving/repousse.webp','reliquary.js','engraving/collection.bin','intaglio.js','engraving/meadow.jpg','orchard.js',...Array.from({length:6},(_,i)=>`engraving/leaf-${i}.webp`),'engraving/wood.jpg','village.js','woodcut.js','woodcut.css','engraving/album.png','engraving/bones.png','engraving/chain.png','engraving/channel.png','engraving/coin.png','engraving/column.png','engraving/dust.png','engraving/east.png','engraving/end.png','engraving/fill.png','engraving/garden.png','engraving/gargoyle.png','engraving/gear.png','engraving/home.png','engraving/journal.png','engraving/key.png','engraving/map.png','engraving/moth.png','engraving/oracle.png','engraving/pendant.png','engraving/phases.png','engraving/rail.png','engraving/rule.png','engraving/se.png','engraving/shop.png','engraving/spire.png','engraving/stone.png','engraving/sw.png','engraving/tip.png','engraving/title.png','engraving/vanitas.png','engraving/web.png','engraving/west.png','engraving/village.webp','midnight.html','index.html','core.bin','life04/room.bin','midnight-loader.js','midnight.css','gothic.css','renaissance.css','hollow.css','living.css','atelier.js','model-cards.js','living.js','hollow.js','estate-models.js','midnight.js','midnight-cover.jpg','renaissance-arch.svg','midnight.webmanifest','icons/N10.webp','life04/home.json','seal.svg','demienne.js','grimoire.css','lace.svg','blackletter.ttf','ossuary.css','ossuary.svg','hollow-night.png','dial.svg','theatre.css','brooch.svg']
const pathOf=url=>url.split('?')[0].slice(base.length)
const allowed=path=>shell.includes(path)||/^(life04\/C\d\d\.(png|glb)|gothic\/G\d\d\.glb|icons\/[A-Z]\d\d\.webp)$/.test(path)
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(base)||!allowed(pathOf(request.url)))return
 event.respondWith((async()=>{
  try{
   const response=await fetch(request)
   if(response.ok||response.status<500)return response
  }catch{}
  return await caches.match(base+pathOf(request.url),{cacheName})||Response.error()
 })())
})
self.addEventListener('message',event=>{
 if(event.data?.action!=='offline')return
 event.waitUntil((async()=>{
  const send=message=>event.ports[0].postMessage(message)
  try{
   const files=new Set(shell)
   for(let i=1;i<=30;i++){
    const id=String(i).padStart(2,'0')
    files.add('gothic/G'+id+'.glb')
    files.add('life04/C'+id+'.png')
    files.add('life04/C'+id+'.glb')
   }
   for(const id of event.data.items)if(/^[A-Z]\d\d$/.test(id))files.add('icons/'+id+'.webp')
   const queue=Array.from(files),cache=await caches.open(cacheName)
   let done=0
   async function load(){
    while(queue.length){
     const key=base+queue.shift()
     const r=await fetch(key,{cache:'reload'})
     if(!r.ok)throw Error('Missing asset')
     await cache.put(key,r)
     if(++done%20===0)send({done,total:files.size})
    }
   }
   await Promise.all([load(),load(),load(),load()])
   // CacheStorage is shared by all projects on this origin. Only retire this game's entries.
   for(const name of await caches.keys()){
    if(!/^midnight-[a-z]+-\d+$/.test(name)||Number(name.split('-').pop())>=121)continue
    const old=await caches.open(name)
    if(!await old.match(base+'midnight.html'))continue
    const keys=await old.keys()
    if(keys.every(r=>r.url.startsWith(base)&&allowed(pathOf(r.url))))await caches.delete(name)
   }
   send({ready:true})
  }catch{send({error:true})}
 })())
})
