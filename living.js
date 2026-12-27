// The same venue definitions drive door labels, room dressing and available actions.
window.Living=(()=>{
 const icon=window.Intaglio||(()=> '')
 const venues=[
 ['Почта Эдгара','За стойкой тихо шуршат недоставленные сны.','G15 G09 D22 G27 G01','Проверить почту'],
 ['Последняя чашка','Сахар здесь подают в маленьких гробиках.','G12 G07 D24 G05 G20','Заварить чай'],
 ['Часовая башня','За циферблатом дрожит тринадцатая стрелка.','G27 G29 D15 G23 G27','Настроить часы'],
 ['Склеп кукол','Среди осколков фарфора что-то блестит.','A07 G16 C17 A14 D10','Раскопки'],
 ['Кабинет энтомолога','Светлячки засыпают под стеклянными колпаками.','G12 G11 D07 D08 P02','Расставить ловушку'],
 ['Зимний сад','Пыльца указывает на растение, которого нет в гербарии.','P17 G08 P10 P14 P20','Скрестить ростки'],
 ['Музей забытых вещей','Дары здесь помнят своих прежних хозяев.','G15 G10 D16 G12 G23','Передать экспонат'],
 ['Театр сновидений','Занавес соткан из чужих воспоминаний.','G26 G02 C13 G26 G24','Войти в сон'],
 ['Озеро желаний','В окне мельницы видна серебристая рябь.','P18 G05 T15 D18 T08','Забросить удочку'],
 ['Аптека полыни','Пузырьки тихо звенят в такт дыханию.','G15 G11 D07 T09 G21','Приготовить духи'],
 ['Ателье «Чёрная нить»','Шёлк здесь получают из лунных лепестков.','G14 G09 T11 G30 G25','Сшить наряд'],
 ['Станция Полночь','Поезда уходят в те места, которые мы забыли.','G27 G05 G16 G29 G22','Выбрать станцию']
 ]
 const catches=[['Фарфоровый палец','Ключ от склепа','Сердце автомата'],['Фонарница','Жук-часовщик','Шёлковый призрак'],['Стеклянный карп','Траурный угорь','Рыба-луна']]
 const chapters=[
 ['Письмо из завтра','Прочитайте письмо на почте в Поселении.','Я сама прислала себе ключ от замурованной двери.'],
 ['Стёртые имена','Познакомьтесь с тремя жителями.','На дворе насчитали одиннадцать детей из двенадцати.'],
 ['Коллекционер','Передайте находку в музей Антикварной лавки.','В бархате осталась моя память о первом утре.'],
 ['Южное созвездие','Зажгите четыре алтаря в южных районах.','Стрелка компаса повернулась к часовне.'],
 ['Тринадцатый час','Верните стрелку на место в Часовне.','Соня осталась на том берегу. Вера пошла со мной домой.']
 ]
 function progress(h){
  const l=h.life
  return [!!l.letter,Object.keys(h.friends).length>=3,l.exhibits.length>0,Object.keys(h.lights).length===4,!!l.dawn]
 }
 function init(h){
  return h.life??={favorites:[],finds:[],exhibits:[],fish:0,silk:0,perfume:0,pie:0,stamps:{},chapter:0,weather:0,light:false,sound:false}
 }
 function route(x,y,tx,ty,obstacles,valid){
  // Visibility tests skip the grid on open stretches. A* uses half-unit tiles around buildings.
  const allowed=(a,b)=>valid(a,b)&&!obstacles.some(([u,v,r])=>Math.abs(a-u)<r+.06&&Math.hypot(a-u,b-v)<r+.06)
  function clear(a,b,c,d){
   const n=Math.ceil(Math.hypot(c-a,d-b)*5)
   for(let j=1;j<=n;j++)if(!allowed(a+(c-a)*j/n,b+(d-b)*j/n))return false
   return true
  }
  if(clear(x,y,tx,ty))return [[tx,ty]]
  const queue=[[x,y,0,0,null]],best=new Map()
  let closest=queue[0],distance=Infinity
  for(let i=0;i<1800&&queue.length;i++){
   queue.sort((a,b)=>b[3]-a[3])
   const node=queue.pop(),[a,b,g]=node,d=Math.hypot(a-tx,b-ty)
   if(d<distance){closest=node;distance=d}
   if(d<.55&&clear(a,b,tx,ty)){closest=[tx,ty,0,0,node];break}
   if(d<.42)break
   for(let j=0;j<8;j++){
    const u=a+Math.round(Math.cos(j*Math.PI/4))*.5,v=b+Math.round(Math.sin(j*Math.PI/4))*.5
    const cost=g+Math.hypot(u-a,v-b),key=Math.round(u*2)+','+Math.round(v*2)
    if(cost>=(best.get(key)??Infinity)||!allowed(u,v)||!allowed((a+u)/2,(b+v)/2))continue
    best.set(key,cost);queue.push([u,v,cost,cost+Math.hypot(u-tx,v-ty),node])
   }
  }
  const points=[]
  for(let p=closest;p[4];p=p[4])points.unshift(p.slice(0,2))
  const result=[]
  while(points.length){
   let j=points.length-1
   while(j&&!clear(x,y,...points[j]))j--
   ;[x,y]=points[j];result.push([x,y]);points.splice(0,j+1)
  }
  return result
 }
 let playing
 function silence(){
  if(playing){playing.pause();playing=null}
 }
 function effect(l,name){
  if(!l.sound||document.hidden||!window.Audio)return
  silence()
  const clip=playing=new Audio('sounds/'+name+'.mp3')
  clip.volume=name==='hinge'?.28:.38
  clip.play().catch(()=>{})
 }
 function play(l){
  if(!l.sound||!window.AudioContext)return
  const ctx=play.ctx??=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
  ctx.resume();osc.type='sine';osc.frequency.setValueAtTime(825,t);osc.frequency.exponentialRampToValueAtTime(490,t+.07)
  gain.gain.setValueAtTime(.034,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.19)
  osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(t+.2)
 }
 // Wind and rain use filtered noise. Footsteps reuse the same buffer.
 let wind,lastStep=0
 function ambience(enabled,weather,walking){
  if(!enabled)silence()
  const ctx=play.ctx
  if(!ctx)return
  if(!enabled){
   if(wind){wind.source.stop();wind.source.disconnect();wind=null}
   return
  }
  const time=ctx.currentTime
  if(!wind){
   const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buffer.getChannelData(0)
   for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   source.buffer=buffer;source.loop=true;filter.type='lowpass';gain.gain.value=0
   source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start()
   wind={buffer,source,filter,gain}
  }
  if(wind.weather!==weather){
   wind.weather=weather
   wind.filter.frequency.setTargetAtTime(weather==='Дождь'?3200:weather==='Ветер'?490:240,time,.24)
   wind.gain.gain.setTargetAtTime(weather==='В доме'?.012:weather==='Дождь'?.045:.062,time,.24)
  }
  if(walking&&time-lastStep>.285){
   lastStep=time
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   src.buffer=wind.buffer;filter.type='lowpass';filter.frequency.value=weather==='В доме'?430:850
   gain.gain.setValueAtTime(.17,time);gain.gain.exponentialRampToValueAtTime(.0001,time+.16)
   src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start(time,Math.random()*2,.18)
  }
 }
 return {init,icon,venues,catches,chapters,progress,route,play,ambience,effect}
})()
