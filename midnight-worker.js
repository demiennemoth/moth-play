// Only the game and its own assets participate. Unrelated GitHub Pages routes pass through.
const cacheName='midnight-nocturne-84'
const base=self.registration.scope
const shell=['nocturne/pollen.svg','nocturne/votive.svg','nocturne/key.svg','nocturne.css','nocturne/corner.svg','nocturne/crest.svg','nocturne/damask.webp','nocturne/moth.svg','nocturne/page.svg','nocturne/pewter.webp','nocturne/plate.svg','nocturne/ruby.svg','nocturne/seal.svg','nocturne/setting.svg','nocturne/slate.webp','nocturne/vellum.webp','nocturne/walnut.webp','midnight.html','index.html','midnight-loader.js','midnight.css','gothic.css','renaissance.css','hollow.css','living.css','atelier.js','model-cards.js','living.js','hollow.js','estate-models.js','midnight.js','midnight-cover.jpg','renaissance-arch.svg','midnight.webmanifest','icons/N10.webp','life04/home.json','seal.svg','demienne.js','grimoire.css','lace.svg','blackletter.ttf','ossuary.css','ossuary.svg','hollow-night.png','dial.svg','theatre.css','brooch.svg']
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
   send({ready:true})
  }catch{send({error:true})}
 })())
})
