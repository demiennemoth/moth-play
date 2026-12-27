// The same venue definitions drive door labels, room dressing and available actions.
window.Living=(()=>{
 const icon=window.Intaglio||(()=> '')
 const venues=[
 ['Почта Эдгара','За стойкой тихо шуршат недоставленные сны.','G15 G09 D22 G27 G01','Проверить почту'],
 ['Последняя чашка','Сахар здесь подают в маленьких гробиках.','G12 G07 D24 G05 G20','Заварить чай'],
 ['Часовая башня','На циферблате осталась одна часовая стрелка.','G27 G29 D15 G23 G27','Вернуть стрелку'],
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
 ['Письмо из завтра','Прочитайте письмо на почте в Поселении.','В кармане пальто остался билет № 25 567.'],
 ['Белая заплата','Расспросите трёх жителей о ночи пожара.','На дворе насчитали одиннадцать детей из двенадцати.'],
 ['Цена стежка','Отнесите находку в Музей забытых вещей при Антикварной лавке. Корвин сверит билет с кассовой книгой.','Все билеты куплены на моё имя. За каждый я платила памятью.'],
 ['Четыре огня','Зажгите четыре алтаря в южных районах.','Стрелка компаса повернулась к часовне.'],
 ['Тринадцатый час','Верните стрелку на Часовую башню над часовней.','Соня осталась на том берегу. Вера пошла со мной домой.']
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
 // Short, non-musical Foley cues. Share one context and one page-noise sample.
 let paper
 function play(l,key=''){
  if(!l.sound||!window.AudioContext||document.hidden)return
  const ctx=play.ctx??=new AudioContext(),t=ctx.currentTime
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  function burst(from,to,duration,level,delay=0){
   const start=t+delay,g=ctx.createGain(),o=ctx.createOscillator()
   o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+duration)
   g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+.007)
   g.gain.exponentialRampToValueAtTime(.0001,start+duration)
   o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration+.01)
  }
  if(['read','leaf','folio','work','plant'].includes(key)){
   if(!paper){
    paper=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.32),ctx.sampleRate)
    const data=paper.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain()
   src.buffer=paper;f.type='bandpass';f.frequency.setValueAtTime(key==='plant'?550:3100,t)
   f.frequency.exponentialRampToValueAtTime(380,t+.27)
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.11,t+.064);gain.gain.exponentialRampToValueAtTime(.0001,t+.31)
   src.connect(f);f.connect(gain);gain.connect(ctx.destination);src.start()
  }else if(['water','irrigate','plot'].includes(key)){
   for(let j=0;j<4;j++)burst(350+Math.random()*360,1430,.095,.028,j*.052)
  }else if(['spark','wish','draw','harvest','buy','loot'].includes(key)){
   burst(1360,1350,.49,.038);burst(3179,3172,.25,.014);burst(2310,2302,.34,.016,.027)
  }else burst(460,138,.074,.028)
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
