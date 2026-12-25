// The same venue definitions drive door labels, room dressing and available actions.
window.Living=(()=>{
 const paths={
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17 M4 14l3-4',
 house:'M3 21h18M5 21V10L12 2l7 8v11M3 12l9-10 9 10M9 21v-6q3-6 6 0v6M12 7v3M10.5 8.5h3',
 leaf:'M12 22V10M12 18Q2 18 2 8q10 0 10 10ZM12 14Q22 14 22 4q-10 0-10 10ZM12 9Q6 5 12 1q6 4 0 8Z',
 book:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15 M5 8l4 1M5 12l4 1M15 10l4-2',
 shop:'M3 9l3-6h12l3 6q0 6-6 2-3 4-6 0-6 4-6-2ZM5 13v8h14v-8M10 21v-5h4v5M9 11l1-8M15 11l-1-8',
 case:'M2 12h20v9H2zM2 12V8q0-5 5-5h10q5 0 5 5v4M7 3v18M17 3v18M11 12v3h2v-3',
 star:'M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1ZM4 2v5M1.5 4.5h5M19 18v4M17 20h4',
 moon:'M18 17A10 10 0 0 1 7 3a10 10 0 1 0 11 14ZM17 2v10M12 7h10',
 camera:'M2 7h5l2-4h6l2 4h5v14H2zM17 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
 clock:'M12 3a9 9 0 1 0 .01 0M12 6v6l4 3M10 1h4',
 settings:'M12 5a7 7 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M4 20l3-3M17 7l3-3',
 wing:'M12 9Q3-2 2 6q0 8 8 7-8 2-5 7 5 2 7-7 2 9 7 7 3-5-5-7 8 1 8-7-1-8-10 3ZM12 9v8M12 9l-3-6M12 9l3-6'
 }
 const icon=name=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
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
 ['Письмо из завтра','Прочитайте письмо на почте в Поселении.','На конверте ваш почерк. «Вспомни утро».'],
 ['Стёртые имена','Познакомьтесь с тремя жителями.','Каждый помнит звон часов, но никто не помнит рассвет.'],
 ['Коллекционер','Передайте находку в музей Антикварной лавки.','Из экспоната выпала записка. «Огонь помнит дорогу».'],
 ['Южное созвездие','Зажгите четыре алтаря в южных районах.','Стрелка компаса повернулась к часовне.'],
 ['Тринадцатый час','Верните стрелку на место в Часовне.','На один удар сердца небо стало розовым. Моль вспомнила своё первое утро.']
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
 return {init,icon,venues,catches,chapters,progress,route,play,ambience}
})()
