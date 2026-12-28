// Only game state is accepted. Complete validation before writing either storage key.
function readSave(raw,L,lookup){
 const requireValue=v=>{if(!v)throw Error('Invalid game save')}
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const list=(a,test)=>Array.isArray(a)&&a.every(test)
 const item=id=>typeof id==='string'&&Object.hasOwn(lookup,id)
 const amount=v=>Number.isSafeInteger(v)&&v>=0
 requireValue(typeof raw==='string'&&raw.length<=2*1024*1024)
 const data=JSON.parse(raw),saved=data?.midnight?.hollow
 function check(v,depth){
  requireValue(depth<=32)
  if(typeof v==='number')requireValue(Number.isFinite(v))
  if(typeof v==='string')requireValue(!/[<>"']/.test(v))
  if(v&&typeof v==='object')for(const [key,value] of Object.entries(v)){
   requireValue(!['__proto__','constructor','prototype'].includes(key)&&!/[<>"']/.test(key))
   check(value,depth+1)
  }
 }
 check(data,0)
 requireValue(record(saved)&&record(data.plots)&&amount(data.coins)&&amount(data.harvest))
 const clothes=new Set(L.collection.map(v=>v.id))
 requireValue(list(data.owned,id=>clothes.has(id)))
 if(data.worn)requireValue(record(data.worn)&&Object.values(data.worn).every(id=>!id||clothes.has(id)))
 for(const {id} of L.plots){
  const plot=data.plots[id]
  requireValue(record(plot)&&['locked','empty','growing','ready'].includes(plot.state))
  if(plot.state==='growing')requireValue(Number.isFinite(plot.until))
  if(plot.crop)requireValue(['turnip','moon','shade'].includes(plot.crop))
 }
 requireValue(list(saved.rooms,r=>list(r,p=>record(p)&&item(p.id)&&Number.isFinite(p.x)&&Number.isFinite(p.y)))&&saved.rooms.length)
 requireValue(list(saved.plots,p=>p===null||record(p)&&item(p.id)&&lookup[p.id].k===2&&Number.isFinite(p.until)))
 requireValue(list(saved.history,item))
 for(const key of ['bag','seen','friends','built','found','style','visits'])requireValue(record(saved[key]))
 if(data.furniture)requireValue(list(data.furniture,f=>record(f)&&L.home.furniture.some(v=>v.id===f.id)&&Number.isFinite(f.x)&&Number.isFinite(f.y)&&(!f.asset||EstateModels.catalog.some(([id,,slot])=>f.asset===id&&f.id===slot)||L.home.furniture.some(v=>v.id===f.id&&v.asset===f.asset))))
 if(saved.lessons!=null)requireValue(typeof saved.lessons==='boolean')
 if(saved.seals!=null)requireValue(amount(saved.seals)&&saved.seals<=3)
 const stars=saved.stars
 if(stars!=null)requireValue(record(stars)&&amount(stars.won)&&stars.won<=3&&amount(stars.display)&&stars.display<=stars.won&&amount(stars.stamp)&&amount(stars.mask)&&stars.mask<=31)
 const v=saved.vigil
 if(v!=null)requireValue(record(v)&&amount(v.panes)&&v.panes<=7&&amount(v.until)&&v.until<=8640000000000000&&amount(v.harvest)&&amount(v.started))
 const l=saved.life
 if(l!=null){
  requireValue(record(l)&&record(l.stamps)&&amount(l.chapter)&&l.chapter<=Living.chapters.length)
  if(l.invitee!==undefined)requireValue(amount(l.invitee)&&l.invitee<10)
  if(l.bonds!==undefined)requireValue(Array.isArray(l.bonds)&&l.bonds.length===10&&l.bonds.every(v=>amount(v)&&v<=5))
  if(l.inquest!==undefined)requireValue(Array.isArray(l.inquest)&&l.inquest.length===4&&l.inquest.every(v=>[0,1,2,3,7].includes(v)))
  if(l.curtain!==undefined)requireValue(Array.isArray(l.curtain)&&l.curtain.length<=4&&l.curtain.every(choice=>choice===1||choice===2))
  if(l.trace!=null)requireValue(l.trace===1||l.trace===2)
  requireValue(list(l.favorites,item))
  for(const key of ['finds','exhibits','memories'])requireValue(list(l[key]??[],v=>typeof v==='string'))
  requireValue(Array.isArray(l.finds)&&Array.isArray(l.exhibits)&&l.exhibits.length<=9)
 }
 return data
}
window.Hollow=function(g,m,nav,dialog){
 const {items,groups,model}=Atelier,{state:s,canvas,save}=g
 const $=id=>document.getElementById(id),lookup=Object.fromEntries(items.map(a=>[a.id,a]))
 const group=k=>items.filter(a=>a.k===k),at=(k,i)=>group(k)[i]
 const h=m.hollow??={rooms:[[]],bag:{D01:1,D06:1,P01:3,P06:2},seen:{D01:1,D06:1,P01:1,P06:1},plots:[null,null,null,null],friends:{},built:{},found:{},level:0,feed:0,stock:0,tea:0,honey:0,wood:0,history:[],pity:0,style:{},visits:{}}
 const vigil=h.vigil??={panes:0,until:0,harvest:0,started:0}
 const relics=['Сфера астронома','Часы вдовы','Пять свечей']
 const inscriptions=[
  'Он нашёл звезду, с которой ещё можно увидеть их свадьбу.',
  'Она переворачивала часы, пока помнила звук его шагов.',
  'Четыре свечи за тех, кто не вернулся. Пятая — чтобы им было видно дорогу.'
 ]
 const relicMeshes=['orrery','sandglass','votive']
 const stars=h.stars??={won:0,display:0,stamp:0,mask:17}
 let puzzle=false
 const switches=[3,7,14,28,24]
 // Construct each starting board by reversing a known sequence of moves.
 function startMask(){
  const moves=[[2],[1,3],[0,2,4],[0,3],[1,4],[0,1,2],[2,3],[1,2,4],[0,4],[1,2]]
  const seq=moves[stars.won<3?stars.won:3+day()%7]
  return seq.reduce((mask,i)=>mask^switches[i],31)
 }
 function syncStars(){
  if(stars.won===3&&stars.stamp!==day()){
   stars.stamp=day()
   stars.mask=startMask()
  }
 }
 function cabinet(b){
  syncStars()
  const done=stars.won===3&&stars.mask===31
  const label=done?'До завтра · +1 ✧ получено':stars.won===3?'Огни дня · +1 ✧':'Пять огней · '+stars.won+'/3'
  const choices=relics.slice(0,stars.won).map((name,i)=>b('relic'+(i+1),name,false,stars.display===i+1)).join('')
  if(!puzzle)return '<div class="relics">'+b('stars',label,done)+choices+(stars.won?b('relic0','Скрыть',!stars.display):'')+(stars.display?'<p>'+inscriptions[stars.display-1]+'</p>':'')+'</div>'
  const row=switches.map((_,i)=>{
   const lit=stars.mask&(1<<i)
   return b('spark'+i,(lit?'✦':'◇')+' '+(i+1),false,!!lit)
  }).join('')
  return '<div class="relics"><strong>'+(relics[stars.won]||label)+'</strong><p>Зажгите все пять огней. Касание меняет выбранный огонь и его соседей.</p><div>'+row+'</div>'+b('restartstars','Сначала')+b('closestars','К залу')+'</div>'
 }
 function playStars(k,n){
  syncStars()
  if(k==='relic'&&n>=0&&n<=stars.won)stars.display=n
  if(k==='closestars')puzzle=false
  if(stars.won===3&&stars.mask===31)return
  if(k==='stars')puzzle=true
  if(!puzzle)return
  if(k==='restartstars')stars.mask=startMask()
  if(k!=='spark'||!(n>=0&&n<5))return
  stars.mask^=switches[n]
  if(stars.mask!==31)return
  puzzle=false
  flash('joy')
  if(stars.won<3){
   msg='В зале появился предмет · '+relics[stars.won]
   stars.display=++stars.won
   stars.mask=startMask()
  }else{
   m.dust++
   msg='Огни дня · +1 ✧'
  }
 }
 const voices=[
  'На стекле проступила детская ладонь. «Мама, я всё ещё вижу свет в твоём окне».',
  '«Когда вода поднялась до паперти, ты велела мне звонить в колокол».',
  '«Лодки шли на звук. Я считал их по фонарям. Их было шесть».',
  '«В последней сидела ты. Я видел, как ты тянулась за мной».',
  '«Я привязал верёвку к запястью. Поэтому колокол звонил и под водой».',
  '«Ты столько лет оставляла окно открытым. У тебя совсем замёрзли руки».',
  '«Закрой окно, мама. Я дома». На рассвете старуха впервые за сорок лет проспала утренний звон.'
 ]
 function cooling(minutes){
  return 'Стекло остывает · '+Math.floor(minutes/60)+' ч '+minutes%60+' мин. Можно закрыть игру.'
 }
 function vigilPanel(b){
  const remaining=Math.ceil((vigil.until-now())/60000)
  const next=vigil.until?remaining>0?
   '<p>'+cooling(remaining)+'</p>':
   b('unseal','Вставить стекло · +2 ✧'):
   vigil.started===day()?'<p>Следующее бдение после полуночи UTC.</p>':
   vigil.harvest===day()?b('kindle','Зажечь свечу на 8 часов'):
   b('tab2','Собрать урожай в Лунном саду')
  return '<article class="vigil"><h2>Окно звонаря · '+vigil.panes+'/7</h2>'+
   '<p>Вода унесла сына стекольщицы. Верни его голос матери, собирая по осколку их разбитое окно.</p>'+
   '<p>Раз в сутки собери урожай и оставь свечу на 8 часов. Утром вставь стекло в витраж зала. Пропущенные дни ничего не отнимают.</p>'+
   (vigil.panes===voices.length?'<p>Окно цело. За каждое новое бдение — 2 ✧.</p>':'')+
   '<div id="vigilAction">'+next+'</div>'+
   (vigil.panes?'<blockquote>'+voices[vigil.panes-1]+'</blockquote>':'')+
   (vigil.panes>1?'<details><summary>Предыдущие голоса</summary>'+voices.slice(0,vigil.panes-1).map(line=>'<blockquote>'+line+'</blockquote>').join('')+'</details>':'')+'</article>'
 }
 h.affection??={}
 h.lights??={}
 const functions=['Все сезоны','Ускоренный полив','Чай дороже на 8 ☽','Мёд при сборе','Двойной компост','Ещё один гриб','Урожай дороже на 5 ☽','35% на дополнительный урожай','Чай из одного плода','Двойная заварка','Эликсир даёт 5 ✧','Улучшения за полцены','Больше места для урожая · +1','Автополив','Возвращает семена']
 const jobs=['Разносит письма','Заводит часы','Ухаживает за могилами','Ткёт полотно','Звонит к вечерне','Оценивает монеты','Собирает травы','Рисует карту','Прививает яблони','Зажигает фонари']
 const places=['Залы приюта','Лунный сад','Поселение','Ночной рынок','Часовня','Кладбище','Грибной лес','Оранжерея','Антикварная лавка','Сад за зеркалом','Мельничный ручей','Колодец желаний','Площадь затмения','Северная застава']
 const lives=[
 [
  "червяк-почтальон",
  "Я несу письмо на двенадцатую кровать. Подскажешь, где теперь приют?",
  "Ты каждый раз просишь доставить его завтра. У меня таких писем целый шкаф."
 ],
 [
  "улитка-часовщица",
  "Часы за стеной отбивают лишний удар. Я сняла маятник. Всё равно слышно.",
  "Слышишь? Так стучала в дверь девочка. Я до сих пор считаю."
 ],
 [
  "жук-могильщик",
  "Каждую весну на одном камне появляется свежая зарубка.",
  "Я отмечал её рост, каким он мог бы быть. Дальше своего плеча рука не поднялась."
 ],
 [
  "паучиха-ткачиха",
  "У театрального бархата две изнанки. На одной до сих пор идёт спектакль.",
  "Распустишь весь шов — мы снова станем деревом и тряпками. Я боюсь, Моль."
 ],
 [
  "летучая мышь, звонарь",
  "В ту ночь я звонил, пока верёвка не прожгла ладони.",
  "Они приняли набат за конец спектакля. Даже на улице ещё хлопали."
 ],
 [
  "ворон-антиквар",
  "Мне принесли на продажу коробочку молочных зубов. За неё просили одну свечку.",
  "Я выкупил всю комнату девочек. В музее она теперь ровно такой ширины, как была."
 ],
 [
  "жаба-травница",
  "В книге приюта одиннадцать имён. Лекарства я выдавала на двенадцать.",
  "У неё была аллергия на мяту. Больше я в саду мяту не сажаю."
 ],
 [
  "мышь-картограф",
  "Сколько ни черчу выход из театра, карандаш упирается в стену.",
  "Здесь была дверь. Её заложили, чтобы зимой не дуло в спальню."
 ],
 [
  "гусеница-садовница",
  "У пепелища ничего не росло, пока дети не принесли землю в карманах.",
  "Рябина прижилась. В первый год я укрывала её на зиму маленьким пальто."
 ],
 [
  "мотылёк-смотритель",
  "Зеркало показывает тех, кто должен был здесь состариться.",
  "Седая женщина в стекле всё поправляет тебе воротничок. Ты её узнала?"
 ]
]
 const homes=[2,2,5,3,4,8,6,3,7,9]
 let meshRevision=0
 const cache={},pending={},bounds={}
 let target=null,previous=0,active=false,place=0,room=0,tab=0,cat=0,pick=null,edit=null,angle=0,msg='',W,H,px=0,py=-2,turn=0,filter=0,npc=0
 const ui=document.createElement('div');ui.id='hollow';ui.hidden=true;document.body.append(ui)
 const gate=document.createElement('button');gate.id='portal7';gate.innerHTML='<img src="engraving/key.png" alt="" width="21" height="30">Мир';gate.firstElementChild?.addEventListener('error',function(){this.src='engraving/map.png'},{once:true});nav.append(gate)
 const now=()=>Date.now(),day=()=>Math.floor(now()/86400000),season=()=>Math.floor(day()/7)%4,weather=()=>life.weather?sky():['Туман','Дождь','Ясно','Ветер'][day()%4]
 const count=id=>h.bag[id]||0,add=(id,n=1)=>{h.bag[id]=count(id)+n;if(n>0)h.seen[id]=1}
 const pay=n=>{if(s.coins<n){msg='Нужно ещё '+(n-s.coins)+' ☽';return false}s.coins-=n;return true}
 const built=i=>h.built[at(3,i).id],has=i=>count(at(4,i).id)
 function install(id,parts){
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
 for(let p of parts)for(let j=0;j<p.pos.length;j++){let v=p.pos[j],l=j%3;lo[l]=Math.min(lo[l],v);hi[l]=Math.max(hi[l],v)}
 let size=hi.map((v,j)=>v-lo[j]),scale=id.startsWith('G')?Math.min(1,3.8/Math.max(...size)):1
 // The projecting porch must not shift the authored wall origin or its shader coordinates.
 if(!['chapel','postoffice'].includes(id))for(let p of parts)p.pos=p.pos.map((v,j)=>(v-(j%3===1?lo[1]:(hi[j%3]+lo[j%3])/2))*scale)
 bounds[id]=size.map(v=>v*scale);g.addMesh('hollow-'+id,parts);cache[id]=parts;meshRevision++
 }
 const retryAt=new Map()
 async function ensure(id){
 if(cache[id])return
 if(pending[id])return pending[id]
 if(retryAt.get(id)>Date.now())return
 retryAt.delete(id)
 const a=lookup[id]
 if(a.k)return install(id,model(a.k,a.i))
 pending[id]=fetch('gothic/'+id+'.glb?v=120').then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}).then(b=>install(id,g.loadGLB(new Uint8Array(b)))).catch(()=>{retryAt.set(id,Date.now()+10000);msg='Ошибка загрузки '+id;if(active&&pick===id){pick=null;render()}}).finally(()=>{delete pending[id]})
 return pending[id]
 }
 // Reuse a single mesh for each finish.
 function panel(id,w,height,d,color){
 if(cache[id])return
 // Independent room panels. Furniture geometry has no bearing on the walls.
 const pos=[],norm=[],half=[w/2,height/2,d/2]
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const n=[0,0,0];n[i]=sign
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   const vertex=n.slice();vertex[(i+1)%3]=a;vertex[(i+2)%3]=sign*b
   pos.push(...vertex.map((v,j)=>v*half[j]));norm.push(...n)
  }
 }
 install(id,[{pos:new Float32Array(pos),norm:new Float32Array(norm),surface:id==="ground"?13:id.startsWith("floor")?11:id.startsWith("galleryWall")?75:id.startsWith("wall")?12:1,color:[...color,1]}])
 }
 // Lancets sit between the existing wall posts, outside the furniture footprint.
 const windowX=[-5.45,-4.55,-3.45,-2.55,-1,1,2.55,3.45,4.55,5.45]
 function lancet(id,tint){
  const layers=[]
  function layer(color,surface=1){
   const part={pos:[],norm:[],surface,color:[...color,1]}
   layers.push(part)
   return (a,b,c,z)=>{
    for(const [x,y] of [a,b,c,a,c,b]){
     part.pos.push(x,y,z);part.norm.push(0,0,1)
    }
   }
  }
  const brass=layer([.37,.19,.075]),lead=layer([.028,.019,.018])
  const glass=layer(tint,tint[0]>.1?74:1)
  function arch(draw,w,base,z){
   const points=[[-w,base],[w,base],[w,1.15]]
   for(let j=1;j<=16;j++){
    const x=1-j/8
    points.push([w*x,1.15+w*1.6*Math.sqrt(1-((Math.abs(x)+1)/2)**2)])
   }
   for(let j=0;j<points.length;j++)draw([0,.85],points[j],points[(j+1)%points.length],z)
  }
  function bar(draw,x,y,w,h,z){
   draw([x,y],[x+w,y],[x+w,y+h],z)
   draw([x,y],[x+w,y+h],[x,y+h],z)
  }
  arch(brass,.395,0,0);arch(lead,.365,.035,.01);arch(glass,.324,.09,.02)
  bar(lead,-.022,.08,.044,1.53,.03)
  for(const height of [.53,1.13])bar(lead,-.34,height,.68,.045,.03)
  bar(brass,-.43,0,.86,.075,.04)
  for(const part of layers){
   part.pos=new Float32Array(part.pos);part.norm=new Float32Array(part.norm)
  }
  install(id,layers)
 }
 lancet('unlit',[.015,.026,.037])
 lancet('amber',[1,.57,.17])
 lancet('blue',[.26,.62,.91])
 // A brass watch with a moving pupil, a wax-sealed clue, and two inkcap sentries.
 // Models share their geometry across all rooms. Local +Z faces the player.
 function relicProp(id,build){
  const groups=new Map()
  function oval(color,x,y,z,w,h,d,tilt=0,light=false){
   const part=groups.get(color)??{color:[...color,1],surface:light?74:color===gilt?80:color===ivory?81:color===ruby?82:84,pos:[],norm:[]}
   groups.set(color,part)
   const c=Math.cos(tilt),s=Math.sin(tilt)
   function point(i,j){
    const t=i*Math.PI/8,a=j*Math.PI/12
    const u=Math.cos(a)*Math.sin(t),v=Math.cos(t),q=Math.sin(a)*Math.sin(t)
    const f=u/w,g=v/h,r=q/d,l=Math.hypot(f,g,r)
    part.pos.push(x+w*u*c-h*v*s,y+w*u*s+h*v*c,z+d*q)
    part.norm.push((f*c-g*s)/l,(f*s+g*c)/l,r/l)
   }
   for(let i=0;i<8;i++)for(let j=0;j<24;j++){
    if(i){point(i,j);point(i,j+1);point(i+1,j)}
    if(i<7){point(i+1,j);point(i,j+1);point(i+1,j+1)}
   }
  }
  build(oval)
  install(id,[...groups.values()].map(p=>({...p,pos:new Float32Array(p.pos),norm:new Float32Array(p.norm)})))
 }
 const gilt=[.64,.32,.073],ink=[.024,.012,.021],ivory=[.86,.68,.44],ruby=[.66,.018,.036],fire=[1,.52,.11]
 function eye(o,y,z,r){
  o(ivory,0,y,z,r,r*.75,r*.46)
  o(ruby,0,y,z+r*.32,r*.52,r*.58,r*.26)
  o(ink,0,y,z+r*.52,r*.16,r*.48,r*.14)
  o(fire,-r*.17,y+r*.24,z+r*.66,.045,.045,.035,0,true)
 }
 relicProp('watchEye',o=>{
  o(gilt,0,0,0,.68,.7,.21);o(ink,0,0,.1,.61,.63,.16)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   o(fire,.5*Math.sin(a),.51*Math.cos(a),.22,.024,i%3?.06:.1,.025,-a,true)
  }
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   o(ruby,.637*Math.sin(a),.651*Math.cos(a),.104,.041,.045,.026)
  }
  eye(o,0,.25,.38)
  o(gilt,0,.75,0,.13,.14,.12)
  for(const sign of [-1,1])for(let j=0;j<3;j++)
   o(gilt,sign*(.72+j*.11),.18+j*.18,0,.41,.097,.083,sign*(.28+j*.2))
 })
 relicProp('inkcap',o=>{
  o(ivory,0,.57,0,.21,.76,.22,.21)
  o(ruby,-.1,1.27,0,.79,.53,.73,.13)
  o(ink,-.1,1.12,0,.83,.15,.78,.13)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   o(ivory,-.1+.56*Math.sin(a),1.58+.07*Math.sin(a),.49*Math.cos(a),.087,.092,.09)
  }
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   o(ivory,-.1+.6*Math.sin(a),1.032+.06*Math.sin(a),.52*Math.cos(a),.065,.063,.071)
  }
  eye(o,.72,.22,.23)
 })
 relicProp('seal',o=>{
  o(gilt,0,0,0,.45,.5,.1)
  o(ruby,0,0,.08,.37,.43,.09)
  for(const sign of [-1,1]){
   o(ivory,.4*sign,.28,.03,.5,.2,.08,.57*sign)
   o(ivory,.37*sign,-.13,.03,.34,.16,.08,-.45*sign)
  }
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   o(gilt,.303*Math.sin(a),.356*Math.cos(a),.132,.028,.03,.021)
  }
  o(fire,0,.07,.17,.1,.1,.05,0,true)
  o(fire,0,-.045,.17,.055,.12,.04,0,true)
 })
 install('glow',model(1,10).filter(p=>p.surface===9))
 const finishes=[[.19,.095,.105],[.055,.15,.15],[.16,.11,.21]]
 // The finish identifies both the location and its material family.
 const rooms=[
  [.32,.168,.074],[.29,.116,.058],[.35,.22,.07],[.13,.14,.164],
  [.115,.223,.171],[.092,.235,.202],[.24,.15,.074],[.27,.065,.066],
  [.108,.186,.244],[.13,.194,.117],[.18,.103,.119],[.199,.178,.14]
 ]
 rooms.forEach((c,j)=>{
  panel('wallSet'+j,13,3.8,.24,c)
  panel('floorSet'+j,13,.16,10,c)
 })
 finishes.forEach((c,j)=>{panel('floor'+j,13,.16,10,c);panel('wall'+j,13,3.8,.24,c);panel('galleryWall'+j,13,3.8,.24,c)})
 panel('soil',2,.16,1.72,[.21,.11,.06]);panel('trim',.14,3.91,.34,[.54,.32,.13])
 const style=()=>h.style[room]??={wall:1,floor:0}
 // Coordinates use the same XY plane as the original engine. One camera follows the entire valley.
 const grid=[[5,4,7,9],[6,2,3,8],[10,11,12,13]]
 const centers={}
 grid.forEach((row,r)=>row.forEach((id,c)=>centers[id]=[(c-1)*18,(1-r)*16]))
 const districts=grid.flat()
 const locked=id=>id>=7&&id<=9&&!h.visits[id]
 const region=(x,y)=>grid[1-Math.round(y/16)]?.[1+Math.round(x/18)]
 const verses=['Мельник прятал свет под жерновом.','На дне колодца зажглась вторая луна.','Часы на площади отбили тринадцать.','Страж уступил дорогу рассвету.']
 const names=['Тис','Терновник','Рябина','Ель','Вереск','Алтарь','Искра','Тень','Дом','Светильник']
 window.Village?.(install)
 // Gallery meshes are only drawn indoors. Share one in-flight request.
 let gallery
 function prepareInterior(){
  if(g.gl&&window.Reliquary&&!gallery)gallery=Reliquary.load(install).catch(e=>{gallery=null;console.warn(e)})
 }
 const paths=[],obstacles=[]
 let seed=3789
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function prop(id,x,y,rotation=0,radius=0){
  paths.push([id,x,y,rotation])
  if(window.Village){
   const rec=paths[paths.length-1]
   if(id==='B02')rec[0]='spring'
   if(id==='B01')rec[0]='glasshouse'
   if(id==='A05')rec[0]='basin'
   if(id==='P08')rec[0]='heath'
   if(id==='Дом'){rec[0]='inn';rec[3]=x<0?22:-18}
   if(id==='Вереск'||id==='P08'&&y<0&&y>-8){rec[0]='heath';if(Math.abs(x)<4&&y>-5&&y<0)rec[1]=Math.sign(x)*5.35}
   if(id==='Алтарь')rec[0]='post'
   if(id==='A02'&&x===2.25&&y>18)rec[0]='chapel'
   if(id==='A01'&&x===2.25&&y===4.8)rec[0]='postoffice'
   if(id==='Светильник')rec[0]='gaslight'
   if(['Рябина','Тис','Ель','Терновник'].includes(id))rec[0]=id==='Терновник'?'ash':'fir'
   if(id==='A06'&&Math.abs(y+6.7)<.01){rec[0]=Math.abs(x)<4?'seat':'palisade';rec[2]=-5.05;rec[1]*=.83;rec[3]=x<0?12:-12}
  }
  if(radius)obstacles.push([x,y,radius])
 }
 const silhouettes={
  2:['Дом','A01','Дом'],3:['A11','A05','A11'],4:['A07','A02','A12'],5:['A14','A03','A08'],
  6:['Тис','P04','Терновник'],7:['P15','B01','P17'],8:['A04','Дом','A13'],9:['A15','G25','A15'],
  10:['P18','B03','A10'],11:['A06','B02','A06'],12:['A08','A05','A08'],13:['A04','A12','A04']
 }
 for(const id of districts){
  let [x,y]=centers[id]
  if(window.Village){
   const side=id%2?1:-1
   prop('ridge'+id%3,x+side*7.93,y+3.46,side*9)
   if([5,6,7,10,11].includes(id))prop('ridge'+(id+1)%3,x-side*7.86,y-2.24,-side*8)
  }
  silhouettes[id].forEach((v,j)=>prop(v,x+[-4.5,2.25,5.65][j],y+4.8,0,v==='Дом'?1.9:1.04))
  for(let s of [-1,1]){
   prop('Светильник',x+s*4.6,y+1.6,0,.4)
   if([2,4,5,8,13].includes(id))prop('Терновник',x+s*5.57,y-.4,12*s,.46)
   if(s===1)prop('Алтарь',x+3.45,y-3.15,0,.55)
   for(let j=0;j<5;j++){
    const species=id===5?1:id===9?2:id===10?3:Math.floor(random()*4)
    prop(names[species],x+s*(6.35+random()*1.98),y+(j<2?3+j*2.7:-2.7-(j-2)*2.1),random()*360,.53)
   }
   for(let j=0;j<9;j++){
    const a=x+s*(1.9+random()*5.4),b=y-(2+random()*5.2)
    if((id===6||id===5||Math.abs(a-x)>4.65)&&Math.hypot(a-x-3.45,b-y+3.15)>1)prop(id===6?'P0'+(1+j%5):j%3?'Вереск':id===5?'A14':'P08',a,b,random()*100)
   }
   for(let j=0;j<2;j++)prop(id===5?'A07':'A06',x+s*(2.5+2*j),y-6.7)
  }
 }
 obstacles.push([-21.7,-19.7,2.4])
 const keys=new Set()
 let pause=null,cx=0,cy=0,meeting=-1,goal=null,marks=[],zoom=1,markers,journey=2
 const clamp=(v,l,r)=>Math.max(l,Math.min(r,v))
 const here=()=>place>=2&&!pick&&!edit&&!insideVenue
 const life=Living.init(h),ico=Living.icon
 life.memories??=[]
 life.greetings??={}
 life.projects??={}
 const curios=['Кусачий конверт','Печать вдовы','Ключ от завтрашней двери',
 'Чашка с молочными зубами','Чайник забвения','Пирог на поминки',
 'Песок последней минуты','Бессонный будильник','Маятник палача',
 'Коронованный череп','Дама под вуалью','Гробница напёрстка',
 'Бабочка из моноклей','Лупа дознавателя','Урна для стрекоз',
 'Зрячий мухомор','Роза под присягой','Сад стеклянных игл',
 'Орбита рубина','Зубная шарманка','Кубок суфлёра','Цилиндр с третьим глазом',
 'Маска утопленника','Зонт для сухого дождя','Полумесяц на цепи','Весы аптекаря',
 'Шкатулка портнихи','Флакон чёрного шёлка','Воротник из фарфора','Чемодан без хозяина']
 const found=life.curios=Array.isArray(life.curios)?[...new Set(life.curios.filter(i=>Number.isInteger(i)&&i>=0&&i<curios.length))]:[]
 let exhibit=found.length-1,plinthX,spinCase=0,caseDrag=null
 // Three keepsakes in each of the first six venues, two in the others.
 function lostObjects(){
  const k=place-2,start=k<6?3*k:18+2*(k-6)
  return (k<6?[-4.87,4.87,0]:[-4.87,4.87]).map((x,j)=>[start+j,x,-4.58]).filter(([i])=>!found.includes(i))
 }
 function showcase(b){
  if(room||!found.length||puzzle)return ''
  const final=found.length===curios.length?'<p>На дне чемодана лежали тридцать бирок. Я узнала свой почерк. В ночь пожара я велела детям подписать вещи, чтобы утром никто не перепутал чужое пальто.</p>':''
  return final+'<small>Находки · '+found.length+'/'+curios.length+' · '+curios[found[exhibit]]+'</small>'+
   b('loupe','Рассмотреть')
 }
 const periods=['ночь','утро','день','вечер']
 const schedule=()=>Math.floor(new Date().getHours()/6)
 const birthday=i=>(day()+i*9)%30===0
 const phrases=[
 ['Лунные письма сами находят конверт.','Разношу сны, пока адресаты не проснулись.','На площади опять перепутали почтовые ящики.','За чаем я читаю письма без адреса.'],
 ['Я чиню часы по звуку тишины.','Роса смывает спешку.','Ползу в мастерскую. Может, к ужину доберусь.','На сегодня время закончилось.'],
 ['Проверяю, всё ли спокойно под землёй.','Граблю дорожки маленьким камертоном.','Мои розы обожают скрипку.','Спой со мной для тех, кто уснул.']
 ]
 const scheduleText=i=>phrases[i]?.[schedule()]||[jobs[i],'Завтракает у окна',jobs[i],'Гуляет перед сном'][schedule()]
 const flash=(name,ms=2600)=>{gesture.name=name;gesture.end=now()+ms}
 let windowGuest=-1,furn=-1,guest=-1,bed=-1,leaf=0,bookmark=null
 function homeVisitor(){
  if(life.stamps.invited===day()&&h.friends[life.invitee]>=3)return life.invitee
  const friends=homes.map((_,i)=>i).filter(i=>h.friends[i]>=3)
  return friends.length?friends[day()%friends.length]:-1
 }
 function memory(text){
  life.memories.unshift(text);life.memories.length=Math.min(12,life.memories.length)
 }
 const visits=Living.venues
 const sky=()=>['По календарю','Туман','Дождь','Ясно','Ветер','Снег'][life.weather]||'По календарю'
 const clock=()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
 const gesture={end:0,name:'idle'}
 let insideVenue=false,catchAt=0,rolls=[],query='',photo=false,route=[],bearing=0,desired=0,preview=null
 const undone=[],redone=[]
 const venue=()=>visits[place-2]
  // Backdrop, work surface, two free-standing pieces. Keep the entrance clear.
  const layouts=[
   [[-5,3,14],[.1,1.65], [3.8,2.1,-15],[1.55,3.2,-19]],
   [[4.8,3,-18],[-1.95,1.64,17],[-2.2,.28,17],[.8,3.7]],
   [[-3.1,3.4,18],[0,2.54],[-2,.51],[3.1,3.4,-18]],
   [[0,3.76],[-1.97,1.18,26],[2.5,2.34,-18],[-3.65,3.2]],
   [[-4.45,3.36,20],[-1.6,2.05,12],[.72,3.19],[2.19,2.55]],
   [[-4.49,3.34],[-.98,.96,12],[-2.96,2.1],[.89,3.49]],
   [[-4.69,3.44,14],[.1,2.35],[-2.53,1.45,22],[2.49,2.35]],
   [[-1.6,3.61,26],[0,2.46],[1.6,3.61,-26],[0,.78]],
   [[-4.1,3.27],[-.91,1.38,-21],[-2.56,.52],[1.7,2.33]],
   [[4.62,3.61,-18],[1.33,2.17,-14],[-1.49,1.11],[-2.16,3.54]],
   [[-4.65,3.41,18],[-1.89,1.38,24],[.14,3.58],[2.62,2.63,-23]],
   [[-.54,3.86],[2.85,2.17,-22],[-4.34,2.88,19],[4.66,3.42]]
  ]
 // Lamp, work stand, its prop, freestanding accent, moon window and slope.
 const scenes=[
  ['G20',-5.2,-1.7,'G10',4.55,-1,'D10',-12,'G16',-4.9,.65,3,-.48],
  ['G23',4.9,-1.15,'G08',-4.65,-1.4,'D24',16,'G01',-4.5,.15,-3,.55],
  ['G20',-4.8,-1.35,'G04',4.4,-1.1,'C05',-19,'G27',-5.1,1.63,0,.42],
  ['G23',-4.2,-1.65,'G04',4.45,-1,'D06',22,'A14',5.04,1.24,0,-.35],
  ['G20',4.92,-1.26,'G10',-4.48,-1.12,'D17',-12,'P04',-4.65,.63,-3,.57],
  ['G22',-4.36,-1.83,'G08',4.48,-1.07,'P06',15,'P17',-5.12,.54,3,-.65],
  ['G20',-5.25,-1.36,'G04',4.56,-.68,'C03',-14,'G26',-4.52,1.1,0,.23],
  ['G23',4.69,-1.2,'G04',-4.59,-1.62,'D09',24,'G01',-4.77,.04,0,-.18],
  ['G22',-4.86,-1.68,'G04',4.36,-.9,'T08',-12,'P14',4.88,.8,3,-.47],
  ['G23',4.66,-1.42,'G10',-4.55,-1,'T10',14,'P11',-4.58,.72,-3,.34],
  ['G20',-4.88,-1.13,'G08',4.48,-1,'C03',-21,'G01',4.9,.56,3,-.46],
  ['G22',4.92,-1.51,'G04',-4.7,-1.12,'D14',12,'G16',-5.19,.28,-3,.52]
 ]
 const accents=['G16','G01','D15','A14','P04','P20','D19','D20','T08','T10','G26','G05']
 const staging=scenes.map((scene,i)=>{
  const [lamp,x,z,base,bx,bz,prop,,extra,ex,ez,windowX,slope]=scene
  const [,desk,left,right]=layouts[i]
  const arch=[0,0,1,4,2,2,4,3,0,2,3,1][i]
  const furniture=visits[i][2].split(' ')
  const ids=[...new Set([lamp,base,prop,extra,accents[i],...furniture,...(i===7?['G23']:i===11?['G16']:[])])]
  return {ids,sill:[2.08,1.68,.51,.63,.07][arch],arch,furniture,supports:[base,furniture[1]],insert:'arcade'+arch,
   light:new Float32Array([x,-z,windowX,slope]),
   contacts:new Float32Array([[bx,bz],desk,left,right,[ex,ez],[x,z]].flatMap(([x,y])=>[x,-y]))}
 })
 function prepareVenue(stage){
  for(const id of stage.ids)if(!cache[id]&&!pending[id])ensure(id)
  if(!cache.casework)install('casework',model(9,0))
  if(!cache[stage.insert])install(stage.insert,model(10,stage.arch))
 }
 const area=()=>insideVenue?venue()[0]:places[place]
 const chapter=()=>Living.chapters[life.chapter]
 const spin=(x,y,r=bearing)=>[x*Math.cos(r)+y*Math.sin(r),y*Math.cos(r)-x*Math.sin(r)]
 const lockedTile=(x,y)=>{const j=region(x,y);return x>=-26&&x<=44&&y>=-23&&y<=23&&j&&!locked(j)}
 const roomNames=['Гостиная','Гостевая','Библиотека','Кухня','Оранжерея','Гардеробная','Мастерская','Чердак','Подвал','Тайная комната']
 const titleRoom=i=>roomNames[i]||'Зал '+(i+1)
 function historyEdit(before,after){
  undone.push({room,before,after});if(undone.length>30)undone.shift();redone.length=0
 }
 function reverseEdit(from,to,reverse){
  const step=from.at(-1)
  if(!step||step.room!==room){msg='Выберите комнату последней правки';return}
  const next=reverse?step.before:step.after,current=h.rooms[room],delta={}
  for(const p of current)delta[p.id]=(delta[p.id]||0)+1
  for(const p of next)delta[p.id]=(delta[p.id]||0)-1
  if(Object.keys(delta).some(id=>count(id)+delta[id]<0)){msg='Предмет уже используется';return}
  for(const id in delta)add(id,delta[id])
  h.rooms[room]=structuredClone(next);to.push(from.pop())
 }
 // The stranger in the glass. Only completed seals survive leaving the scene.
 h.seals??=0
 let wrongEcho=false,vanished=false
 const echoes=[
  ['Письмо под полом','Дважды стучат снизу. Между досками белеет угол конверта.',
   'Меня ломают, чтобы прочесть чужую тайну. На мне остался оттиск перстня. Что я?',
   ['Ключ','Печать','Замок'],1,'При свечах на пальцах остался красный воск.','knock'],
  ['Часы без стрелок','Колокол гудит. В зеркале за вашим плечом кто-то считает.',
   'Часы бьют раз в секунду. От первого удара до последнего прошло двенадцать секунд. Сколько было ударов?',
   ['Двенадцать','Одиннадцать','Тринадцать'],2,'Первый удар прозвучал в нулевую секунду.','toll'],
  ['Гостья','Петли скрипят. Дверь по эту сторону зеркала закрыта.',
   'Я ношу твоё лицо. Ты поднимаешь правую руку, я — левую. Сегодня я сделала это первой.',
   ['Отражение','Тень','Эхо'],0,'Проведи пальцем по стеклу. С той стороны на нём остался след.','hinge']
 ]
 function mirror(b){
  const q=echoes[h.seals]
  return '<article class="mirror seal'+h.seals+'"><div class="silverglass" aria-hidden="true"><i></i></div><div>'+
   '<small>За стеклом · Печати '+h.seals+'/3</small>'+
   (q?'<h2>'+q[0]+'</h2><em>'+q[1]+'</em><p>'+q[2]+'</p>'+
    q[3].map((answer,i)=>b('answer'+h.seals+i,answer)).join('')+
    (wrongEcho?'<p role="status">Стекло холодеет. '+q[5]+'</p>':''):
    '<h2>Пустая рама</h2><p>Девочка выходит в коридор. Моль остаётся за стеклом. На обороте рамы её почерком выведено «На этот раз я успела поменяться».</p><small>Печати сняты · 3 ✧ получено</small>')+
   '<footer>'+b('echoaudio',life.sound?'Выключить звук':'Включить звук')+(life.sound&&q?b('listen','Послушать ещё'):'')+b('tab7','К дневнику')+'</footer></div></article>'
 }
 function echoAction(k,n){
  if(k==='mirror'){
   tab=11;wrongEcho=false
  }else if(tab!==11)return
  const q=echoes[h.seals]
  if(k==='echoaudio'){
   life.sound=!life.sound
   Living.play(life)
   if(!life.sound)Living.ambience(false)
  }
  if(!q)return
  if(k==='answer'&&Math.floor(n/10)===h.seals){
   wrongEcho=n%10!==q[4]
   if(!wrongEcho){
    h.seals++
    if(h.seals===3){m.dust+=3;memory('За стеклом · Гостья вышла в коридор')}
   }
  }
  Living.effect(life,wrongEcho&&k==='answer'?'knock':echoes[h.seals]?.[6]||'toll')
 }
 // Resolve goals from the same flags as the chapter rewards, including early finds.
 // Each performance leaves a permanent entry in the prompt book.
 const acts=[
  ['Пустая кровать','За сценой пахнет сырой простынёй. Надзирательница считает детей по парам. Одиннадцать. Она ставит Веру, тряпичную куклу Сони, рядом с последней девочкой. «Теперь двенадцать. Подпиши».',
   ['Подписать ведомость','Наутро матери Сони выдали мешок с платьем. В графе «получила ребёнка» уже стояла моя подпись.'],
   ['Выкрикнуть имя Сони','Мать узнала мой голос. До весны она дежурила у служебного входа. Я носила ей кипяток и ни разу не вышла без маски.']],
  ['Свидетель','Мортис кладёт на стол обгоревшую защёлку. На внутренней стороне — борозды от ножниц. «Здесь ты заперла дверь, Моль. Помнишь, чтобы девочки не сбежали с репетиции?»',
   ['Отдать защёлку в суд','Суд вызвал меня на октябрь. К октябрю приют снесли. В протоколе остались только размеры двери.'],
   ['Спрятать в подкладку','Каждый раз, когда Вера садится мне на колени, железо оставляет на её щеке прямоугольную вмятину.']],
  ['Изнанка','Загораются четыре рампы. Вера читает список погибших. После первого имени у неё кончается голос. Из суфлёрской будки Соня подсказывает ей моё.',
   ['Выйти на поклон','В первом ряду сидят уже взрослые девочки. Одна поднимает руку, чтобы заслонить от меня лицо своей дочери.'],
   ['Остаться за занавесом','Вера кланяется одна. Её тянут за нити так долго, что к утру обе руки приходится пришить заново.']],
  ['Последний звонок','Стрелка дрожит у меня между пальцами. За стеной Соня просит оставить ей голос Веры. «Ты же всё равно забудешь, как я говорила». Вера зажимает рот обеими ладонями.',
   ['Вернуть Соне колыбельную','Из стены доносится первый куплет. На втором известь осыпается мне в ладони. С тех пор Вера поёт только без слов.'],
   ['Оставить голос Вере','«Мама», — пробует Вера. В стене ещё долго шуршит платье. Я знаю, что Соня ждёт, когда я поправлю её.']]
 ]
 const curtain=life.curtain??=[]
 const supplies=()=>[h.stock,h.tea,h.feed,h.tea][curtain.length]
 const costs=[4,4,8,7], materials=['Плоды для краски','Чай для свидетелей','Компост для сада памяти','Чай для поминок']
 // Two bits per case record which documents were actually inspected.
 const cases=[
  {
   sources:[
    [2,'Вскрыть возвратное письмо','Мать пишет Эдгару. «За Соню я расписалась в шесть утра. Мне велели ждать у ворот. В семь вышли девочки. Восемь часов я простояла там с её пальто».'],
    [3,'Посмотреть счёт за завтрак','Раздача в семь пятнадцать. Одиннадцать порций. Внизу приписка кухарки. «Двенадцатую оставила на плите. К вечеру сняла кожицу с молока и вылила».']
   ],
   question:'Чего на самом деле стоит подпись матери в книге выдачи детей?',
   answers:['Соня ушла домой до завтрака','Мать подписала книгу до выхода детей','Мать забрала Соню вечером'],
   correct:1,hint:'Сравните время подписи и час, когда открылись ворота.',
   verdict:'Ей дали расписаться за живую дочь за час до того, как вывели остальных.'
  },
  {
   sources:[
    [12,'Развернуть выкройку','Мастер обвёл на бумаге ножницы Сони. У левого лезвия отломан кончик. По просьбе Моли он зашил карман, чтобы ножницы больше не выпадали на сцене.'],
    [5,'Поднять железную планку','В пазу задвижки застряло остриё с половинкой клейма ателье. Паз смотрит в коридор. Чтобы дотянуться до него со сцены, пришлось бы просунуть лезвие в щель.']
   ],
   question:'Как Соня пыталась открыть дверь?',
   answers:['Перерезала шнур занавеса','Сняла петли из коридора','Поддела наружный засов ножницами'],
   correct:2,hint:'Куда был обращён паз с обломком лезвия?',
   verdict:'Мои стежки удержали ножницы в кармане. Мой засов удержал Соню внутри.'
  },
  {
   sources:[
    [6,'Снять этикетку со стекла','Энтомолог приколол к листу четырёх белых мотыльков. Под каждым — дата и девичья фамилия. Самая поздняя запись сделана через тридцать один год после пожара.'],
    [13,'Сверить проездные','В книге станции четыре льготных билета на годовщину. Все четыре пассажирки предъявили удостоверения воспитанниц приюта. На обратном пути каждая ехала с дочерью.']
   ],
   question:'Для кого каждый год оставляли четыре места в первом ряду?',
   answers:['Для выживших воспитанниц','Для погибших девочек','Для четырёх надзирательниц'],
   correct:0,hint:'Кто мог получить льготный билет спустя тридцать один год?',
   verdict:'Они привозили дочерей туда, куда сами боялись войти.'
  },
  {
   sources:[
    [11,'Прочитать рецепт для Веры','«Вера, кукла. Заменить восковой валик в груди. Старый хранить в темноте, подальше от тепла». В графе оплаты — обручальное кольцо матери Сони.'],
    [4,'Завести фонограф','На валике слышно, как Соня дважды сбивается на слове «ласточка». Потом за окном проезжает телега. Голос за стеной повторяет обе ошибки. И снова проезжает та же телега.']
   ],
   question:'Что отвечает Моли из-за стены?',
   answers:['Другая воспитанница','Запись с воскового валика','Эхо сегодняшнего разговора'],
   correct:1,hint:'Почему вместе с голосом каждый раз возвращается одна и та же телега?',
   verdict:'Я просила у неё прощения двадцать лет. Валик вмещает сорок две секунды.'
  }
 ]
 const files=life.inquest??=[0,0,0,0]
 // A completed 113 save can investigate missing files without replaying its choices.
 const archiveMode=()=>life.chapter===5&&curtain.length===acts.length
 const caseIndex=()=>archiveMode()?files.findIndex(v=>v!==7):curtain.length
 const currentCase=()=>life.chapter>curtain.length?cases[caseIndex()]:null
 const solved=i=>files[i]===7
 function dossier(b,i){
  const file=cases[i],mask=files[i]
  let html='<div class="dossier"><small>Дело '+(i+1)+' из 4 · '+((mask&1)+((mask>>1)&1))+'/2 свидетельств</small>'
  for(const [j,[id,title,text]] of file.sources.entries()){
   const name=visits[id-2][0]
   html+=(mask&(1<<j))?'<blockquote><strong>'+name+'</strong><br>'+text+'</blockquote>':
    b('seekfile'+j,'Идти · '+name)+'<small>'+title+'</small>'
  }
  if(mask===3)html+='<p>'+file.question+'</p>'+(msg?'<p role="status">'+msg+'</p>':'')+file.answers.map((answer,j)=>b('deduce'+j,answer)).join('')
  if(solved(i))html+='<p><em>'+file.verdict+'</em></p>'
  return html+'</div>'
 }
 function clueHere(){
  const file=currentCase()
  if(!file||catchAt)return -1
  return file.sources.findIndex(([id],j)=>id===place&&!(files[caseIndex()]&(1<<j)))
 }
 function evidence(b){
  const file=currentCase(),j=file?.sources.findIndex(([id])=>id===place)
  if(!file||j<0||catchAt)return ''
  return files[caseIndex()]&(1<<j)?b('tab12','К материалам дела'):b('inspectfile'+j,'✦ '+file.sources[j][1])
 }
 function harvestNote(){
  const growing=h.plots.filter(Boolean)
  if(!growing.length)return 'Выберите пустую грядку. У первой культуры семя вернётся после сбора.'
  const t=now(),ready=growing.filter(p=>p.until<=t).length
  if(ready)return 'Можно собрать грядок — '+ready
  const seconds=Math.ceil((Math.min(...growing.map(p=>p.until))-t)/1000)
  return 'Ближайший урожай через '+Math.floor(seconds/60)+' мин '+seconds%60+' с'
 }
 let aftermath=false
 function theatre(b){
  const i=curtain.length,a=acts[i],ready=a&&life.chapter>i
  let body='<article class="performance"><small>Кукольный театр приюта</small><h2>Двенадцатая</h2>'
  if(archiveMode()){
   const j=caseIndex()
   if(j>=0)body+='<h3>Архив пожара · '+acts[j][0]+'</h3><p>В деле остались пробелы. Выборы в спектакле сохранятся.</p>'+dossier(b,j)
   else body+='<h3>Письмо без марки</h3><p>Моль, я получила вашу записку. Вы спрашиваете, какого числа поставить крестик возле её имени.</p><p>Оставьте клетку пустой. В ту ночь мне сказали, что Соня уехала с вами. Я ещё сорок лет покупала на её день рождения билет до вашей станции. Кассир выучил меня в лицо. С прошлого апреля он сам приносит мне билет на дом.</p><p>Если вам ещё нужен мой адрес, он на обороте. Я теперь живу в комнате, где вы выдавали пальто.</p><em>Мать Софьи</em>'
  }
  if(aftermath&&i){
   const scene=acts[i-1],choice=scene[curtain[i-1]+1]
   body+='<h3>'+scene[0]+'</h3><b>'+choice[0]+'</b><p>'+choice[1]+'</p>'
   if(ready)return body+b('nextact','Следующее действие')+'</article>'
  }
  if(!a)body+='<p>В зале остался один зритель. Вера сидит у прохода и держит для Сони свободное место.</p>'
  else if(!ready)body+='<p>Действие '+(i+1)+' откроется после главы '+(i+1)+'.</p>'
  else{
   body+='<h3>'+a[0]+'</h3><p>'+materials[i]+' · '+supplies()+' / '+costs[i]+'</p>'
   if(supplies()<costs[i]){
    const need=costs[i]-supplies()
    const fruit=i===0?need:i===2?Math.ceil(need/(built(4)?4:2)):Math.ceil(need/(built(9)?2:1))*(built(8)?1:2)
    body+='<small id="harvest-note">'+harvestNote()+'</small>'+b('tab2','В Лунный сад')+
     '<small>'+(i===0?'Соберите плоды.':'Под грядками выберите «'+(i===2?'Компост':'Чай')+'».')+
     ' Нужно плодов — '+fruit+', в запасе — '+h.stock+'.</small>'
   }
   if(solved(i)&&supplies()<costs[i]){
    const task=parallelTask()
    if(task)body+='<p>Пока растёт урожай</p>'+b('errand',task.label+(task.count?' · '+task.count:''))
   }
   if(!solved(i))body+=dossier(b,i)
   else body+='<p><em>'+cases[i].verdict+'</em></p>'
   if(solved(i)&&supplies()>=costs[i])body+='<div class="puppetstage"><img alt="" src="engraving/leaf-'+(i+2)+'.webp"></div><p>'+a[1]+'</p><small>Выбор останется в пьесе. Расход — '+costs[i]+'</small>'+b('cue1',a[2][0])+b('cue2',a[3][0])
  }
  return body+curtain.map((choice,j)=>{
   const scene=acts[j],answer=scene[choice+1]
   return '<details><summary>'+scene[0]+'</summary>'+(solved(j)?dossier(b,j):'')+'<p>'+scene[1]+'</p><b>'+answer[0]+'</b><p>'+answer[1]+'</p></details>'
  }).reverse().join('')+'</article>'
 }
 function parallelTask(){
  const c=life.chapter
  if(c===1&&Object.keys(h.friends).length<3||
     c===2&&life.exhibits.length<2||
     c===3&&Object.keys(h.lights).length<4)return destination(true)
 }
 function destination(skipStage=false){
  const c=life.chapter
  if(!chapter())return {label:'Прочесть финал',action:'leaf'}
  if(!skipStage&&curtain.length<c)return {label:'Спектакль · действие '+(curtain.length+1),action:'stage'}
  if(Living.progress(h)[c])return {label:'Глава готова · +25 ☽',action:'journal'}
  if(c===1){
   const i=homes.findIndex((j,i)=>!h.friends[i]&&!locked(j))
   return {id:homes[i],action:'meet',i,label:'Найти · '+at(6,i).name,count:Object.keys(h.friends).length+'/3'}
  }
  if(c===3){
   const id=[10,11,12,13].find(j=>!h.lights[j])
   return {id,action:'loot',label:'Зажечь · '+places[id],count:Object.keys(h.lights).length+'/4'}
  }
  const id=c===0?2:c===4?4:life.finds.length?8:life.stamps[5]!==day()?5:life.stamps[6]!==day()?6:10
  if(locked(id)&&m.dust<id-6){
   const free=districts.find(j=>!locked(j)&&h.found[j]!==day())
   if(free)return {id:free,action:'loot',label:'Собрать пыль · '+places[free]}
   return {action:'income',label:'Поручения за пыль'}
  }
  return {id,action:'door',label:({2:'Идти на почту',4:'Войти в башню',5:'Искать в склепе',6:'Искать в лесу',8:'В музей',10:'На рыбалку'})[id]+(locked(id)?' · '+(id-6)+' ✧':'')}
 }
 function lead(d=destination()){
  if(d.action==='stage'){action('tab12');return}
  if(d.action==='income'){action('income');return}
  if(d.action==='journal'){action('tab7');return}
  if(d.action==='leaf'){action('leaf5');return}
  if(locked(d.id)&&!confirm('Открыть район «'+places[d.id]+'» за '+(d.id-6)+' ✧?'))return
  edit=pick=null;furn=bed=-1;gardenHelp=puzzle=false
  navigate(d.id)
  action(d.action==='meet'?'meet'+d.i:d.action)
 }
 const traces=[
  ['В конверте что-то звякнуло. К сургучу прилипла красная нить.',''],
  ['На ключе двенадцать зарубок. Последнюю кто-то пытался спилить.','За стеной щёлкнул замок. С той стороны тоже был ключ.'],
  ['Узелок завязан левой рукой. Так умела только девочка, которой я подшивала пальто.','Из шва выпала пуговица. Я пришила её на рукав в тот день, когда нас стало на одну меньше.']
 ]
 function firstLetter(b){
  const trace=life.trace||0
  return '<article class="first-letter"><img width="112" height="112" src="engraving/leaf-1.webp" alt="Письмо с сургучной печатью">'+
   '<small>Глава I · Письмо из завтра</small><h2>Дорогая Моль,</h2>'+
   '<p>«У правой кромки занавеса ты найдёшь ряд мелких стежков. Распори первый. Только первый».</p>'+
   '<div class="evidence">'+b('trace1',ico('key')+'Ключ',false,trace===1)+b('trace2',ico('spool')+'Нить',false,trace===2)+'</div>'+
   '<p role="status">'+traces[trace][0]+'</p>'+b('read','Распороть стежок · +25 ☽')+'</article>'
 }
 function questPanel(b){
  if(life.letter&&!life.chapter)return firstLetter(b)
  const d=destination(),task=chapter()
  const title=task?.[0]||'Тринадцатый час'
  const note=d.action==='stage'?'В театре приюта восстановите ночь пожара. Решения Моли изменят последнюю страницу.':task?task[1]:'Все пять глав открыты. Узнайте, кто вернулся домой.'
  const link=!life.chapter&&!life.letter&&place===2?b('postroute',d.label):d.action==='journal'?b('read','Прочитать главу · +25 ☽'):b('lead',d.label)
  return '<article class="questline"><img alt="" src="engraving/leaf-'+life.chapter+'.webp"><div><small>'+
   (task?'Глава '+(life.chapter+1)+' из 5':'Эпилог')+(d.count?'　◆　'+d.count:'')+'</small><h2>'+title+'</h2><p>'+note+'</p>'+link+'</div></article>'
 }
 // 0: not accepted, 1: promised, 2/3: decision awaiting a reply, 4/5: returned.
 const stories=[
  {title:'До востребования',site:13,need:'tea',
   ask:'В камере хранения ждёт женщина с номерком. Я двадцать лет носил ей пустые конверты. Возьми термос. Если спросит про меня, скажи как есть.',
   scene:'На скамье лежит письмо. Женщина просит прочесть вслух. Внизу чужой рукой выведено «Целую, Соня».',
   paths:[['Показать чужой почерк','Она вернула все письма. На каждом карандашом исправлена одна и та же ошибка. Соня писала «цылую».'],['Прочитать до подписи','Она слушала до конца. Утром пришла на почту с прописью. Мы учились писать как Соня.']]},
  {title:'Минута тишины',site:4,need:'silk',
   ask:'Ниткой можно связать молоточки башенных часов. Хоть раз хочу уснуть в час пожара.',
   scene:'В чаше колокола лежат беруши звонаря. На верёвке записка с просьбой будить ночную смену в приютской больнице.',
   paths:[['Связать молоточки','Я проснулась от того, что по улице ходил звонарь. Стучал ложкой в каждое окно.'],['Обмотать молоточки шёлком','Вместо боя вышел тихий стук. Я впервые услышала, как за стеной храпит мой муж.']]},
  {title:'На вырост',site:12,need:'silk',
   ask:'Я зарубил её рост на камне. В ателье хранится мерка за последнее лето. Сшей по ней ленту.',
   scene:'На бумажной полосе две черты. Нижняя подписана «босиком». У верхней приклеена подошва деревянного башмачка.',
   paths:[['Отмерить босиком','До нижней черты ей не хватало пальца. Видно, привставала на носки. Я оставил обе.'],['Прибавить каблук','Она так любила казаться старше. Спасибо, что у неё остались эти два сантиметра.']]},
  {title:'Второй шов',site:5,need:'silk',
   ask:'Куклы в склепе лежат лицом вниз. У одной расползается спина. Зашей, пока не проснулась.',
   scene:'Из прорехи выглядывает свёрнутая записка. «Пожалуйста, оставь мне руки свободными».',
   paths:[['Пришить руки к телу','Я сама написала ту записку, когда они ещё слушались. Теперь мне приходится просить, чтобы меня обняли.'],['Освободить запястья','На рассвете она сама зашила спину. А потом принесла мне иголку.']]},
  {title:'После набата',site:3,need:'fish',
   ask:'В ночной столовой сидит глухой старик. Отнеси ему рыбу. Спроси, почему он хлопал в ту ночь.',
   scene:'Старик складывает мокрые ладони. На каждой проступают по три круглых рубца. «Покажи ему, как я это делал».',
   paths:[['Повторить хлопки','По три удара, пауза. Так он показывал мне, на каком этаже ещё горит свет.'],['Нарисовать рубцы','Это от раскалённых заклёпок. Пока мы кричали на него, он пытался поднять занавес.']]},
  {title:'Комната на продажу',site:2,need:'tea',
   ask:'На почте ждут опись детской. Завари чай для оценщика. Он не может войти туда трезвым.',
   scene:'Оценщик выпил чай. «Пустая кровать стоит дороже. Если впишем имя, придётся искать наследников».',
   paths:[['Вписать Софью','Сегодня пришла женщина с документами. Забрала только наволочку.'],['Оставить строку пустой','Кровать купил трактирщик. На ней теперь спит его дочь. Я каждый вечер хожу мимо окна.']]},
  {title:'Вместо мяты',site:11,need:'stock',
   ask:'Принеси в аптеку два плода. Соня задыхалась от мяты. Кто-то исправил состав микстуры в моей книге.',
   scene:'Под свежей наклейкой сохранилось слово «мята». На обороте — счёт за двенадцать одинаковых пузырьков.',
   paths:[['Отдать счёт матери','Она знала. Каждую среду меняла свой завтрак на отдельную склянку.'],['Вернуть счёт в аптеку','Мне вернули стоимость двенадцати доз. Я до сих пор держу деньги в кулаке.']]},
  {title:'Запасной выход',site:6,need:'feed',
   ask:'Возьми компост, примани жуков к стене кабинета. Там, где дерево под штукатуркой, они прогрызут ход.',
   scene:'Жуки обвели два косяка. Правый ведёт в кладовую. За левым пахнет снегом.',
   paths:[['Вскрыть левый проход','На моём плане впервые появился двор. За дверью детские следы заканчиваются у самой ступеньки.'],['Вскрыть кладовую','Там лежали таблички «Выход». Ни одной дырочки от гвоздя.']]},
  {title:'Дикая рябина',site:10,need:'feed',
   ask:'На берегу выросла вторая рябина. Подсыпь земли. Не знаю, переживёт ли она ещё одну пересадку.',
   scene:'Корень обхватил дужку жестяного ведёрка. На донышке нацарапаны одиннадцать имён.',
   paths:[['Оставить деревце у воды','Они пришли полить его всей гурьбой. Самой младшей теперь шестьдесят.'],['Перенести к приюту','До весны ветки стояли чёрные. Сегодня я нашла на одной почку.']]},
  {title:'Обратная сторона',site:9,need:'tea',
   ask:'Поставь чай перед зеркалом в театре. Когда оно запотеет, я смогу показать тебе, кто там живёт.',
   scene:'Седая женщина вывела пальцем «Ты меня видишь?». Из зала подошла Вера и встала на цыпочки.',
   paths:[['Поднять Веру к стеклу','С той стороны тоже подняли куклу. У неё вместо одного глаза пришита пуговица от твоего пальто.'],['Стереть надпись','Она провела ладонью вслед за твоей. Теперь на стекле остался один чистый круг размером с лицо.']]}
 ]
 const bonds=life.bonds??=Array(stories.length).fill(0)
 const visitsAtHome=[
  'Эдгар снимает с сумки ремень. За ужином впервые за много лет обе его руки свободны.',
  'Агата чинит кухонные часы. Уходя, просит оставить их на семь минут позади всех остальных.',
  'Мортис достал складную линейку. Мы мерили рост Веры прямо на дверном косяке.',
  'Арахна заштопала мне рукава. На изнанке одного оставила карман для писем.',
  'Веспер принёс две деревянные ложки. Оказывается, до пожара он играл на свадьбах.',
  'Корвин весь вечер переставлял стулья. «Вот теперь, — сказал он, — всем хватит места».',
  'Флора научила Веру отличать полынь от мяты с закрытыми глазами.',
  'Пип начертил дорогу от своей кровати до моей. На сгибе карты поместился весь город.',
  'Ирис оставила в стакане ветку рябины. Мы договорились пересаживать её вместе.',
  'Люмен отвернул зеркало к стене. Мы просидели до утра, глядя друг на друга.'
 ]
 const litWindows=()=>bonds.filter(v=>v>=4).length
 const nameOf=i=>at(6,i).name
 const goods={
  stock:[h,'Плоды',2,'Собрать в Лунном саду'],
  tea:[h,'Чай',1,'Заварить из плодов в саду'],
  feed:[h,'Компост',2,'Приготовить из плодов в саду'],
  silk:[life,'Шёлк',1,'Сплести нить из двух плодов в ателье'],
  fish:[life,'Рыба',1,'Поймать на озере']
 }
 function windowRow(){
  return '<div class="lit-windows" aria-hidden="true">'+bonds.map(v=>'<i class="'+(v===4?'amber':v===5?'blue':'')+'"></i>').join('')+'</div>'
 }
 function neighborBook(b){
  const total=litWindows()
  let out=windowGuest>=0?'<article class="neighbors"><h2>Окно · '+nameOf(windowGuest)+'</h2>':'<article class="neighbors"><h2>Окна приюта · '+total+'/10</h2>'+windowRow()
  if(windowGuest<0){
  if(total===10&&life.chapter===5){
   const warm=bonds.filter(v=>v===4).length
   out+='<h3>Первая ночь без дежурных</h3><p>Я шла домой и по привычке считала окна. Из каждого мне махали. На десятом я сбилась и заплакала.</p><p>'+
    (warm>5?'Под жёлтыми лампами соседи переписывали книгу приюта. На этот раз каждый ставил подпись только за себя.':warm<5?'В голубом свете за стеклом Вера учила взрослых кукол читать. Никто не поправлял её, когда она называла себя по имени.':'Пять тёплых окон, пять холодных. Вера попросила открыть между ними дверь. По обе стороны стояли люди с одинаковыми ключами.')+
    '</p><p>Внизу, на подоконнике, меня ждал ключ от одиннадцатой комнаты. На бирке было моё имя.</p>'
  }else out+='<p>После плодов и чая у каждого соседа появится личная просьба. Вернитесь за ответом, чтобы зажечь окно. После пятой главы десять окон откроют последнюю запись.</p>'
  out+=b('tab1','Посмотреть окна в залах')
  }
  return out+stories.map((story,i)=>({story,i})).filter(({i})=>windowGuest<0||i===windowGuest).sort((a,b)=>{
   const rank=v=>v===2||v===3?0:v===1?1:v===0?2:3
   return rank(bonds[a.i])-rank(bonds[b.i])
  }).map(({story,i})=>{
   const v=bonds[i],level=h.friends[i]||0,id=v===1?story.site:homes[i]
   const label=v>=2?'Вернуться за ответом':v===1?visits[id-2][0]:['Познакомиться','Отнести два плода','Отнести чай','Выслушать просьбу'][level]
   const title=nameOf(i)+' · '+(v?story.title:places[id])
   if(v>=4){
    const [choice,reply]=story.paths[v-4]
    return '<details'+(windowGuest===i?' open':'')+'><summary>'+title+'</summary><p>'+story.ask+'</p><p>'+story.scene+'</p><strong>'+choice+'</strong><p>'+reply+'</p>'+b('neighbor'+i,'Навестить')+
     (life.stamps.guest===day()?'<small>Следующий гость — завтра</small>':b('invite'+i,'Пригласить в приют'))+'</details>'
   }
   const [bag,material,cost,hint]=goods[story.need]
   return '<div>'+b('neighbor'+i,title+'<br><small>'+label+(locked(id)?' · '+(id-6)+' ✧':'')+'</small>')+
    (v===1?'<small>'+material+' · '+bag[story.need]+'/'+cost+' · '+hint+'</small>':'')+'</div>'
  }).join('')+'</article>'
 }
 function requestCard(b,i){
  const story=stories[i],v=bonds[i]
  if(v>=4)return '<p>«'+story.paths[v-4][1]+'»</p>'+b('tab13','Окна приюта · '+litWindows()+'/10')
  if(v>=2)return b('reply'+i,'Рассказать · '+story.paths[v-2][0])
  if(v===1)return b('neighbor'+i,'К месту просьбы · '+visits[story.site-2][0])
  return '<p>«'+story.ask+'»</p>'+b('promise'+i,'Взяться · '+story.title)
 }
 const favorIndex=()=>stories.findIndex((s,j)=>s.site===place&&bonds[j]===1)
 function favor(b){
  const i=favorIndex()
  if(i<0||catchAt)return ''
  const story=stories[i],[bag,label,cost,hint]=goods[story.need]
  const terms=label+' · '+bag[story.need]+'/'+cost
  return '<article class="favor"><strong>'+nameOf(i)+' · '+story.title+'</strong><p>'+story.scene+'</p>'+
   (bag[story.need]<cost?'<small>'+terms+' · '+hint+'</small>'+
    (story.need==='fish'?b('supply10','На рыбалку'):story.need==='silk'&&h.stock>=2?b('supply12','Сплести нить в ателье'):b('tab2','В Лунный сад'))+b('tab13','К соседям'):
    '<small>Будет потрачено · '+label+' × '+cost+'</small>'+story.paths.map(([choice],j)=>b('decide'+(2*i+j),choice)).join(''))+'</article>'
 }
 function menu(b){
  if(tab===14)return '<article class="loupe">'+b('back','‹ В зал')+
   '<h2>'+curios[found[exhibit]]+'</h2><p>Проведите по предмету для поворота</p>'+
   (found.length>1?b('prevcase','‹ Предыдущая')+' '+(exhibit+1)+' / '+found.length+' '+b('turncase','Следующая ›'):'')+
   '<div>'+b('spinleft','↶ Влево')+b('spinright','Вправо ↷')+'</div></article>'
  const done=Living.progress(h),c=chapter()
  const heading=(name,sub)=>'<div class="folio-title">'+ico(name)+'<strong>'+sub+'</strong></div>'
  if(tab===10)return Demienne.page(leaf,curtain)+'<div class="page-controls">'+b('leaf'+(leaf-1),'‹',leaf===0)+b('tab7','К дневнику')+b('leaf'+(leaf+1),'›',leaf>=life.chapter)+'<small>Открыто страниц · '+(life.chapter+1)+' / 6</small></div>'
  if(tab===13)return neighborBook(b)
  if(tab===12)return theatre(b)
  if(tab===11)return mirror(b)
  if(tab===7)return b('tab12',archiveMode()?(currentCase()?'Архив пожара':'Письмо без марки · архив'):'Спектакль · Двенадцатая')+b('tab13','Окна приюта · '+litWindows()+'/10')+questPanel(b)+Woodcut.journal(b,h,life,place,bookmark??life.chapter,true)+'<div class="sidetales">'+b('mirror','За стеклом · '+h.seals+'/3')+b('income','Поручения и награды')+'</div>'+vigilPanel(b)
  if(tab===8)return heading('settings','Настройки')+b('lessonstart','Обучение · первые шаги')+
    '<div class="options">'+b('audio','Звуки · '+(life.sound?'вкл':'выкл'))+b('quality','Графика · '+(life.light?'экономная':'полная'))+b('climate','Погода · '+sky())+b('full','Полный экран')+b('snap','Снимок сцены')+b('export','Скачать сохранение')+
    b('import','Загрузить копию')+b('slot','Записать в слот '+slot)+b('slots','Выбрать слот · '+slot)+(hasBackup('moth-slot-'+slot)?b('restore','Загрузить слот '+slot):'')+
    (hasBackup('moth-before-import')?b('recover','Отменить восстановление'):'')+
    (hasBackup('moth-before-new')?b('beforeNew','Вернуться к прошлой игре'):'')+
    b('offline',downloading?'Скачивание…':'Скачать для офлайн-игры',downloading)+'</div><small>Прогресс сохраняется автоматически в этом браузере. Слоты 1–3 — ручные копии. Выбор номера не загружает игру. Для другого устройства скачайте сохранение и загрузите файл там.</small><small>Коснитесь земли для маршрута или тяните палец для движения. WASD / стрелки — идти · Q / R — камера · E — взаимодействие · Esc — назад.</small>'
  if(tab===9){
   const [,,,verb]=venue()
   const remaining=lostObjects()
   const treasure=catchAt||!remaining.length?'':'<details class="bed-list"><summary>Коснитесь предмета с искрой · осталось '+remaining.length+'</summary>'+remaining.map(([i])=>b('collectcurio'+i,curios[i])).join('')+'</details>'
   let detail={
    2:life.chapter?(life.stamps.mail===day()?'Почта на сегодня разобрана.':'Проверьте, пришло ли новое письмо.'):life.letter?'Письмо для Moth Demienne. Прочитайте главу в дневнике.':'На конверте адрес сгоревшего приюта.',
    3:'Чай '+h.tea+' · Плоды '+h.stock+' · Мёд '+h.honey+' · Пироги '+life.pie,
    4:life.dawn?'Часы идут.':curtain.length<4?'Часы молчат до конца спектакля.':'Понадобятся четыре южных огня.',
    5:'Исследуйте землю раз в день.',
    6:'Пойманные насекомые можно передать в музей.',
    7:'Два плода и компост дадут редкое семя.',
    8:'Выставка '+life.exhibits.length+'/9 · '+(life.exhibits.join(' · ')||'Ждём первую находку'),
    9:'Поймайте вспышку, пока не растаял сон.',
    10:'После поклёвки успейте вытянуть леску. Рыба × '+life.fish,
    11:'Мёд и два плода → духи · Запас '+life.perfume,
    12:'Две нити → наряд · Шёлк × '+life.silk,
    13:'Проезд по лощине бесплатный.'
   }[place]
   return '<div class="scene-line">'+b('back','‹ Назад')+'<span>'+(clueHere()>=0?'Печать с крыльями хранит улику':catchAt?'Коснитесь часов на золотой отметке':'Коснитесь часов с глазом')+'</span></div>'+evidence(b)+favor(b)+(place===9&&!catchAt?b('tab12','Спектакль · Двенадцатая'):'')+ '<small>'+detail+'</small>'+
   (catchAt?'<div class="timing"><i></i></div>'+b('reel',place===10?'Подсечь':'Поймать'):b('work',verb))+treasure+
   (place===2&&life.letter&&!life.chapter?b('tab7','Открыть дневник'):'')+
   ([2,4,5].includes(place)?b('mirror','За стеклом · '+h.seals+'/3'):'')+
   (place===3?b('bake','Испечь пирог')+b('serve','Продать пирог · +54 ☽',!life.pie)+b('soup','Суп из рыбы'):place===12?b('thread','Сплести нить · 2 плода'):place===11?b('sellperfume','Продать за 65 ☽'):'')
  }
 }
 function venueAction(k){
  if(k==='bake'||k==='soup'||k==='serve'){
   if(k==='bake'&&h.honey&&h.stock>=2){h.honey--;h.stock-=2;life.pie++;msg='Готов пирог с мёдом'}
   else if(k==='soup'&&life.fish){life.fish--;g.adjust('food',35);msg='Моль сыта'}
   else if(k==='serve'&&life.pie){life.pie--;s.coins+=54;msg='+54 ☽'}
   else msg=k==='bake'?'Для пирога нужны два плода и мёд':k==='serve'?'Сначала испеките пирог':'Поймайте рыбу на Озере желаний'
   return
  }
  if(k==='sellperfume'){if(life.perfume){life.perfume--;s.coins+=65;msg='+65 ☽'}else msg='Сначала приготовьте духи';return}
  if(k==='thread'){if(h.stock>=2){h.stock-=2;life.silk++;msg='Шёлковая нить готова'}else msg='Нужны два плода';return}
  if(k==='reel'){
   const t=now()-catchAt;catchAt=0
   if(t<1600||t>3600){msg='Попробуйте ещё раз, когда стрелка будет на золоте';return}
   if(place===9){if(life.stamps.dream===day()){msg='Сон уже записан';return}life.stamps.dream=day();m.dust+=3;msg='Сон о рассвете · +3 ✧';return}
  }
  if(place===13){insideVenue=false;tab=0;return}
  if((place===9||place===10)&&k==='work'){catchAt=now();return}
  if([5,6,10].includes(place)){
   if(place!==10&&life.stamps[place]===day()){msg='Возвращайтесь завтра';return}
   life.stamps[place]=day()
   const pool=Living.catches[place===5?0:place===6?1:2],name=pool[Math.floor(Math.random()*3)]
   if(place===10)life.fish++
   if(!life.exhibits.includes(name)&&!life.finds.includes(name))life.finds.push(name)
   else {msg=name+' · уже в коллекции';return}
   msg=name;return
  }
  switch(place){
   case 2:
    if(life.stamps.mail===day()){msg='Новых писем нет';break}
    life.stamps.mail=day();life.letter=true;s.coins+=12;msg='«Посмотри на изнанку занавеса». В конверте 12 ☽';break
   case 3:if(h.stock>=2){h.stock-=2;h.tea++;msg='Чай готов'}else msg='Нужны два плода';break
   case 4:if(curtain.length<4){msg='Сначала сыграйте четыре действия в дневнике';break}if(Object.keys(h.lights).length===4){life.dawn=true;msg='Пробило тринадцать. Откройте дневник'}else msg='Зажгите четыре алтаря';break
   case 7:if(h.stock>=2&&h.feed){h.stock-=2;h.feed--;let crop=at(2,4+5*Math.floor(Math.random()*4));add(crop.id);msg='Новое семя · '+crop.name}else msg='Нужны компост и два плода';break
   case 8:if(life.finds.length){let name=life.finds.shift();life.exhibits.push(name);s.coins+=10;m.dust++;msg=name+' · +10 ☽ +1 ✧'}else msg='Принесите находку из леса, склепа или озера';break
   case 11:if(h.stock>=2&&h.honey){h.stock-=2;h.honey--;life.perfume++;msg='Духи готовы'}else msg='Нужны два плода и мёд';break
   case 12:{
    const item=g.L.collection.find(v=>!g.owned.includes(v.id))
    if(life.silk>=2&&item){life.silk-=2;g.owned.push(item.id);msg='В гардеробе · '+item.name}
    else msg=item?'Нужны две нити':'Гардероб собран'
   }
  }
 }
 let slot=1
 function download(url,file){
  const link=document.createElement('a');link.download=file;link.href=url;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 const maxBackup=2*1024*1024
 function restore(raw){
  try{
   const data=readSave(raw,g.L,lookup)
   if(!confirm('Сохранить текущую игру в резервной копии и открыть выбранную?'))return
   localStorage.setItem('moth-before-import',JSON.stringify(s))
   localStorage.setItem('moth-midnight-v1',JSON.stringify(data));window.restoringHollow=true;location.reload()
  }catch{msg='Копия не подходит или хранилище заполнено';render()}
 }
 let downloading=false
 function hasBackup(key){
  try{return !!localStorage.getItem(key)}catch{return false}
 }
 async function offline(){
  if(downloading)return
  if(!('serviceWorker' in navigator)){msg='Офлайн-режим требует HTTPS или localhost';return}
  downloading=true
  msg='Загружаем файлы для игры без сети…'
  let timer,port
  function report(text,finished=false){
   clearTimeout(timer)
   if(finished){downloading=false;port?.close()}
   else timer=setTimeout(()=>report('Нет ответа. Повторите загрузку.',true),90000)
   // Other screens use output for the main action. Never overwrite it.
   if(!active||tab!==8)return
   msg=text
   const output=ui.querySelector('output')
   if(output)output.textContent=text
   const button=ui.querySelector('[data-h=offline]')
   if(button&&finished){button.disabled=false;button.textContent='Скачать для офлайн-игры'}
  }
  try{
   const ready=navigator.serviceWorker.register('./midnight-worker.js').then(()=>navigator.serviceWorker.ready)
   const reg=await Promise.race([ready,new Promise((_,reject)=>{timer=setTimeout(reject,30000)})])
   const channel=new MessageChannel()
   port=channel.port1
   port.onmessage=({data})=>{
    if(data.ready)report('Игра доступна офлайн',true)
    else if(data.error)report('Не все файлы загрузились. Повторите попытку.',true)
    else report('Загружено '+data.done+' из '+data.total)
   }
   report('Загружаем файлы для игры без сети…')
   reg.active.postMessage({action:'offline',items:items.map(v=>v.id)},[channel.port2])
  }catch{report('Офлайн-режим недоступен',true)}
 }
 function settings(k){
  const key='moth-slot-'+slot
  try{
   if(k==='offline')offline()
   if(k==='recover'||k==='beforeNew'){let raw=localStorage.getItem(k==='recover'?'moth-before-import':'moth-before-new');if(raw){restore(raw);return true}else msg='Нет резервной копии'}
   if(k==='slot'){if(localStorage.getItem(key)&&!confirm('Заменить копию в слоте '+slot+'?'))return true;localStorage.setItem(key,JSON.stringify(s));msg='Копия записана в слот '+slot}
   if(k==='slots')slot=slot%3+1
   if(k==='restore'){let raw=localStorage.getItem(key);if(raw){restore(raw);return true}else msg='Пустой слот'}
   if(k==='export')download(URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),'Midnight-Hollow-'+day()+'.json')
   if(k==='import'){
    const input=document.createElement('input');input.type='file';input.accept='.json'
    input.onchange=async()=>{
     const file=input.files[0]
     if(!file)return
     if(file.size>maxBackup){msg='Размер копии больше 2 МБ';render();return}
     try{restore(await file.text())}catch{msg='Не удалось прочитать файл';render()}
    }
    input.click()
   }
   if(k==='full')(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{msg='Полный экран недоступен';render()})
   if(k==='quality')life.light=!life.light
   if(k==='audio'){life.sound=!life.sound;Living.play(life);if(life.sound)Living.effect(life,'knock');else Living.ambience(false)}
   if(k==='climate')life.weather=(life.weather+1)%6
   if(k==='snap'){photo=true;msg='Создаём снимок…'}
  }catch{msg='Браузер ограничил действие'}
 }

 function resident(i,t){
  if(pause?.i===i&&(goal?.i===i||meeting===i))return pause.position
  const [x,y]=centers[homes[i]],side=[1,7].includes(i)?1:-1
  const phase=t/7600+i*1.17+schedule()*1.5
  return [x+side*(2.25+.84*Math.cos(phase)),y+[.16,.5,-.44,-.15][schedule()]+1.08*Math.sin(phase*1.24),.12+(i===4||i===9?.82:0)+.07*Math.sin(t/205+i)]
 }
 function walkTo(x,y,intent=null){
  stopManual()
  const dest=[clamp(x,-26,44),clamp(y,-23,23)]
  route=Living.route(px,py,...dest,obstacles,lockedTile)
  target=route.shift()||null
  if(!target){goal=null;msg='Здесь проход закрыт';return}
  if(intent?.door&&venue())prepareVenue(staging[place-2])
  goal=intent
  turn=Math.atan2(target[0]-px,py-target[1])*180/Math.PI
 }
 function approach(i){
  if(homes[i]!==place||locked(place))return
  const position=resident(i,performance.now()),[x,y]=position
  pause={i,position};target=goal=null;route=[]
  // A fixed side of the resident can be inside a wall or bench.
  const heading=Math.atan2(py-y,px-x)
  for(const offset of [0,1,-1,2,-2,3,-3,4]){
   const angle=heading+offset*Math.PI/4
   const a=x+1.25*Math.cos(angle),b=y+1.25*Math.sin(angle)
   if(region(a,b)!==place||obstacles.some(([u,v,r])=>Math.hypot(u-a,v-b)<r+.08))continue
   walkTo(a,b,{i})
   const end=route.at(-1)||target
   if(end&&Math.hypot(end[0]-x,end[1]-y)<1.86)break
  }
  if(goal?.i!==i){msg='Здесь проход закрыт';return}
  msg='Идём к '+['Эдгару','Агате','Мортису','Арахне','Весперу','Корвину','Флоре','Пипу','Ирис','Люмену'][i]
 }
 let steering=null,manual=false
 function releaseStick(){
  steering?.pad?.remove()
  steering=null
 }
 function stopManual(){
  if(manual){target=goal=null;route=[];manual=false}
 }
 function steer(e){
  if(e.type==='pointerdown'){
   if(e.isPrimary===false||e.button!==0||steering)return
   steering={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
   canvas.setPointerCapture?.(e.pointerId)
   return
  }
  if(!steering||e.pointerId!==steering.id)return
  const p=steering
  if(e.type==='pointerup'){
   releaseStick()
   if(p.pad){stopManual();return}
   return true
  }
  if(e.type!=='pointermove')return
  const dx=e.clientX-p.x,dy=p.y-e.clientY,d=Math.hypot(dx,dy)
  if(!p.pad){
   if(d<9)return
   p.pad=document.createElement('div')
   p.pad.className='moth-stick'
   p.pad.style.left=p.x+'px';p.pad.style.top=p.y+'px'
   p.pad.setAttribute('aria-hidden','true')
   document.body.append(p.pad)
   target=goal=null;route=[]
  }
  const scale=Math.min(1,36/Math.max(1,d))
  p.dx=dx*scale;p.dy=dy*scale
  p.pad.style.setProperty('--dx',p.dx+'px')
  p.pad.style.setProperty('--dy',-p.dy+'px')
 }
 for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
  if(steering?.id===e.pointerId){releaseStick();stopManual()}
 })
 function explore(t,dt){
  const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  const dy=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  const drag=steering?.pad&&Math.hypot(steering.dx,steering.dy)>6
  if(dx||dy||drag){
   const [u,v]=drag?[steering.dx,steering.dy]:[dx,dy]
   const len=Math.hypot(u,v)
   const [a,b]=spin(u/len,v/len,-bearing)
   manual=true;goal=null;route=[];target=[px+a,py+b]
   turn=Math.atan2(a,-b)*180/Math.PI
  }else stopManual()

  if(!target||dt<=0)return
  let [x,y]=target,d=Math.hypot(x-px,y-py),step=Math.min(.76,Math.max(0,dt)*.0068)*(drag?Math.min(1,Math.hypot(steering.dx,steering.dy)/36):1)
  const k=d?Math.min(1,step/d):0
  let a=px+(x-px)*k,b=py+(y-py)*k
  for(const [u,v,r] of obstacles){
   let l=Math.hypot(a-u,b-v)
   if(l<r&&l>0){a=u+(a-u)*r/l;b=v+(b-v)*r/l}
  }
  let id=region(a,b)
  if(!id||locked(id)){
   target=goal=null;keys.clear();msg=id?'Вход через карту · '+places[id]+' · '+(id-6)+' ✧':'Конец тропы';render();return
  }
  if(id!==place){place=journey=id;msg='';render()}
  const stopped=Math.hypot(a-px,b-py)<.0001
  px=a;py=b
  if(d<=step||stopped){
   target=route.shift()||null
   if(target){turn=Math.atan2(target[0]-px,py-target[1])*180/Math.PI;return}
   if(goal?.door&&Math.hypot(px-goal.x,py-goal.y)<1){
    Living.effect(life,place===4?'toll':place===5?'knock':'hinge')
    prepareInterior();insideVenue=true;keys.clear();tab=9;msg='';render()
   }
   if(goal?.i!=null){
    const i=goal.i,[x,y]=resident(i,t)
    if(Math.hypot(px-x,py-y)<1.9){
     npc=meeting=i;tab=3;keys.clear();h.seen[at(6,i).id]=1
     if(!h.friends[i]){h.friends[i]=1;memory('Знакомство · '+at(6,i).name)}
     msg='';save();render()
    }else{msg='Обойдите препятствие';render()}
   }else if(goal?.find&&Math.hypot(px-goal.x,py-goal.y)<1.5)action('find')
   goal=null
  }
 }
 function cast(show,x,z,y){
  const gl=g.gl
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
  try{show('Тень',x,z,y)}
  finally{gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
 }
 function street(show,actor,t,focus,w,y,backdrop){
  W=Math.max(4.5,4.97*w/y)/zoom;H=W*y/w
  bearing+=(desired-bearing)*Math.min(1,Math.max(.15,(t-(street.last||0))/100))
  if(Math.abs(desired-bearing)<.001)bearing=desired
  street.last=t
  ;[cx,cy]=spin(0,2.95,-bearing);cx+=px;cy+=py
  focus(W,H,cx,cy,true,bearing)
  marks=[]
  const inView=(x,z)=>{let [a,b]=spin(x-cx,z-cy);return Math.abs(a)<W*(1+.085*b)+3.5&&b<22&&b> -10}
  backdrop(['paths',meshRevision,place,cx,cy,W,H,bearing,life.light,!!cache.G25,place===10&&!life.light?Math.floor(t/210):0].join('/'),()=>{
  show('ground',cx,cy,-.18)
  if(window.Village){
   const [mx,my]=spin(0,32,-bearing)
   show('firmament',cx+mx,cy+my,-30,bearing*180/Math.PI)
   if(cy<8)show('viaduct',0,12,0)
  }
  // Keep the draw list in sync with cached opaque scenery on desktop.
  const translucent=street.translucent=[]
  for(const [id,x,z,r] of paths){
   if(!inView(x,z))continue
   if(place===2&&z>10&&cy<6)continue
   const [sx,sy]=spin(x-px,z-py)
   if(life.light&&(id==='Вереск'||id==='heath'))continue
   const radius=['Дом','inn','chapel','postoffice'].includes(id)?2.63:1.75
   const cover=clamp((radius+.45-Math.abs(sx))/.9,0,1)*clamp((.36-sy)/1.1,0,1)*clamp((sy+8.5)/1.5,0,1)
   const fade=['post','gaslight','Вереск','heath','A06','seat','palisade'].includes(id)?0:cover
   if(!fade)show(id,x,z,0,r)
   else if(fade<1)translucent.push({id,x,z,r,fade,sy})
  }
  })
  for(const id of districts){
   const [x,z]=centers[id]
   if(place===id&&h.found[id]!==day())marks.push(['loot',x+(id>=10?4.48:3.45),z-3.15,2.72,id>=10&&!h.lights[id]?'Зажечь':'Находка'])
   if(!inView(x,z))continue
   if(id>=10&&cache['shrine'+id]){
    show('shrine'+id,x+4.48,z-2.85)
    if(h.lights[id])show('ember108',x+4.48,z-2.52,1.22+.08*Math.sin(t/530))
   }
   if(!life.light&&id===place&&window.Village)for(let j=0;j<3;j++){
    const a=t*.00064+j*2.094
    show('wisp',x+2.67*Math.cos(a),z-1.42+1.87*Math.sin(a),.58+.35*Math.sin(a*3+j),-a*57.3)
   }
   if(h.lights[id])show('glow',x+4.48,z-2.52,1.5)
   if(h.found[id]!==day()){
    show('Искра',x+(id>=10?4.48:3.45),z-3.15,2.24+.16*Math.sin(t/350))

   }
   for(let j=0;j<(life.light?2:8);j++)show('Искра',x+5*Math.sin(j*13+t/6700),z+3*Math.cos(j*11+t/8100),.74+.61*Math.sin(j+t/800))
  }
  for(let i=0;i<homes.length;i++){
   let [x,z,up]=resident(i,t)
   if(locked(homes[i]))continue
   if(homes[i]===place)marks.push(['meet'+i,x,z,up+2.32,at(6,i).name])
   if(!inView(x,z))continue
   cast(show,x,z,-.075)
   show(at(6,i).id,x,z,up,18*Math.sin(t/770+i))

  }
  if(place===5&&!vanished&&tab===-1&&cache.mourner){
   const [x,y]=centers[5],z=y+1.6
   if(Math.hypot(px-x,py-z)<1.9){
    vanished=true
    Living.effect(life,'knock')
    msg=h.seals===3?'На камне твоё имя.':'Из-под камня стучат. Загляните в дневник · За стеклом'
    render()
   }else show('mourner',x,z,.09+.075*Math.sin(t/680),Math.atan2(px-x,z-py)*180/Math.PI)
  }
  const [doorX,doorY]=centers[place]
  marks.unshift(['door',doorX+2.25,doorY+3.46,.65,venue()[0]])
  cast(show,px,py,-.075)
  // Fading silhouettes must never punch holes through residents.
  const translucent=street.translucent||[]
  if(translucent.length){
   const gl=g.gl
   gl.depthMask(false)
   gl.enable(gl.BLEND)
   gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)
   try{
    for(const item of translucent.sort((a,b)=>b.sy-a.sy)){
     gl.blendColor(0,0,0,1-item.fade)
     show(item.id,item.x,item.z,0,item.r)
    }
   }finally{
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ZERO)
    gl.blendColor(0,0,0,0)
   }
  }
  // Moth is the last solid pass. Keep the full precision for her feathers and clothing.
  g.gl.clear(g.gl.DEPTH_BUFFER_BIT)
  actor({x:px,y:py,z:target?.09*Math.abs(Math.sin(t/120)):0,rot:turn})
  if(tab!==-1||!markers)return
  // The frame holds the names. World taps still use the real 3D anchors.
  for(let j=0;j<markers.children.length;j++){
   const el=markers.children[j],point=marks[j]
   if(!point){if(!el.hidden){el.hidden=true;delete el.dataset.h}continue}
   const [key,,,,label]=point
   if(el.dataset.h===key&&el.textContent===label)continue
   el.hidden=false;el.dataset.h=key;el.textContent=label
   el.title=(key==='door'?'Войти · ':key.startsWith('meet')?'Поговорить · ':'')+label
  }
 }

 panel('goodCorner',.16,.22,.16,[.2,.92,.6]);panel('badCorner',.16,.22,.16,[.97,.016,.06])
 panel('ground',110,.16,110,[.05,.05,.08])
 names.forEach((id,i)=>install(id,i===7?[{pos:[-1,0,-1,1,0,-1,1,0,1,-1,0,-1,1,0,1,-1,0,1],norm:Array(6).fill([0,1,0]).flat(),surface:34,color:[0,0,0,1]}].map(p=>({...p,pos:new Float32Array(p.pos),norm:new Float32Array(p.norm)})):model(8,i)))
 if(typeof window.addEventListener==='function'){
  window.addEventListener('keydown',e=>{
   if(!active||e.target?.tagName==='INPUT')return
   if(e.key==='Escape'){
    const camera=ui.querySelector('.watch details[open]')
    if(camera){camera.open=false;camera.querySelector('summary').focus();return}
    action(tab===-1?'exit':'back');return}
   if(tab!==-1||!here())return
   if(/^(Key[WASD]|Arrow(Up|Left|Right|Down))$/.test(e.code)){keys.add(e.code);e.preventDefault()}
   if(!e.repeat&&['KeyQ','KeyR'].includes(e.code))desired+=(e.code==='KeyQ'?-1:1)*Math.PI/4
   if(e.code==='KeyE'&&!e.repeat){
    let nearby=marks.map(([key,x,y])=>[key,Math.hypot(px-x,py-y)]).sort((a,b)=>a[1]-b[1])[0]
    if(nearby)action(nearby[0])
   }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)Living.ambience(false)})
  window.addEventListener('blur',()=>{keys.clear();releaseStick();stopManual();Living.ambience(false)})
 }
 function frame(draw,actor,w,y,t,focus,backdrop=(_,paint)=>paint(),illuminate=()=>{}){
 W=w;H=y
 if(life.sound&&!document.hidden)Living.ambience(true,here()||place===1?weather():'В доме',!!target&&tab===-1)
 if(!target&&t-(frame.idle||0)>24000&&now()>gesture.end){
  frame.idle=t
  flash(['yawn','bored','play','surprise'][Math.floor(t/24000)%4],2800)
 }
 if(target)frame.idle=t
 window.hollowMotion=target?'walk':(Date.now()<gesture.end?gesture.name:'idle')
 if(photo){photo=false;window.scenePhoto=()=>canvas.toBlob(blob=>{if(blob){download(URL.createObjectURL(blob),'Blackwood.png');msg='Снимок готов'}else msg='Не удалось создать снимок';if(active)ui.querySelector('output').textContent=msg})}
 if(here()&&tab===-1)explore(t,t-previous)
 else if(target&&!here()){
 const [x,z]=target,d=Math.hypot(x-px,z-py),step=Math.min(.28,(t-previous)*.005)
 if(d<=step){px=x;py=z;target=null}
 else{px+=(x-px)*step/d;py+=(z-py)*step/d}
 }
 previous=t
 function show(id,x,z,up=0,r=0){if(!cache[id]&&!pending[id])ensure(id);if(cache[id])draw('hollow-'+id,x,z,up,r)}
 if(tab===14){
  const id='curio'+found[exhibit],[w,h,d]=bounds[id]
  focus(Math.max(Math.hypot(w,d),h+.22*d),h,0,0,false,'cabinet')
  show(id,0,0,0,spinCase);return
 }
 if(pick&&!edit){if(cache[pick]){focus(Math.max(...bounds[pick]),bounds[pick][1]);show(pick,0,0,0,angle+t/52)}else ensure(pick);return}
 if(here()){street(show,actor,t,focus,w,y,backdrop);return}
 if(insideVenue){
  const stage=staging[place-2]
  if(!cache[stage.insert])prepareVenue(stage)
  const [back,desk,left,right]=layouts[place-2]
  const [lamp,lx,lz,base,bx,bz,object,angleY,extra,ex,ez]=scenes[place-2]
  illuminate(staging[place-2])
  show('floorSet'+(place-2),0,0,-.17);show('wallSet'+(place-2),0,5)
  show('casework',0,0)
  if(!life.light&&window.Village)show('wisp',2.4*Math.cos(t*.00065+place),2.1,2.16+.42*Math.sin(t*.0017),t*.04)
  show(stage.insert,0,4.48,stage.sill)
  if(place===2)for(const side of [-1,1])show('pigeonholes',side*2.68,4.14)
  if(place===2)show('mailcart',-2.34,.68,0,18)
  if(cache.cabinet){
   const relic=['oil','tapers','lamp','blade','lamp','tapers','blade','lamp','oil','oil','tapers','oil'][place-2]
   if([3,6,8,11,12].includes(place))show('cabinet',place%2?-4.87:4.87,3.8,0,place%2?17:-17)
   if([2,3,4,8,9,12,13].includes(place))show('pendant',place%2?2.45:-2.45,3.36,2.38)
   const tableX=place%2?2.54:-2.76,tableY=place===2?-2.25:-1.51
   if([2,3,6,11,12].includes(place)){
    show('tea',tableX,tableY,0,12)
    show(relic,tableX,tableY,.85,19)
   }else{
    const feature={4:'D25',5:'D19',7:'P14',8:'A14',9:'D20',10:'P06',13:'T15'}[place]
    show(feature,tableX,tableY,0,place===9?-32:14)
   }
   if(place===9)show('canopy',-4,2.4,0,15)
   if(place===7||place===10){
    show('stones',4.2,3.31)
    for(let i=0;i<5;i++)show('bank'+i%4,3.7+.26*i,3+Math.sin(i),.32,65*i)
   }
   if(place===13)show('mailcart',-2.37,1.08,0,-20)
  }
  show(lamp,lx,lz)
  show(base,bx,bz,0,angleY)
  if(cache[base])show(object,bx,bz,bounds[base][1],angleY)
  show(extra,ex,ez,0,-angleY)
  const furniture=stage.furniture
  const surface=bounds[furniture[1]]?.[1]||.92
  ;[back,desk,desk,left,right].forEach(([x,z,r=0],j)=>{
   if(j!==2||cache[furniture[1]])show(furniture[j],x,z,j===2?surface:0,r)
  })
  if(place===4)for(const x of [-1.6,1.6])show('C05',x,4.52,1.55)
  if(place===7)for(const [id,x,z] of [['P14',-3.13,3.56],['P11',-1.81,3.63],['P18',2.45,3.8],['P06',1.45,1.7]])show(id,x,z)
  if(place===9)for(const x of [-1.25,1.25])show('G23',x,1.47)
  if(place===13)show('G16',-3.92,1.1,0,18)
  if([3,5,9,13].includes(place))show('D02',place===3?-2.25:2.35,.2)
  if([4,5,9].includes(place))for(const side of [-1,1])show('D04',side*3.1,4.6,1.05)
  if([4,5,6,9,11].includes(place))show('D01',0,-1.75)
  show(accents[place-2],place===8?4.95:place%2?-4:4,place===8?-2.32:-3.39,0,-24)
  if([2,5,7,9].includes(place))show('D05',0,4.5,1.2)
  const host=homes.indexOf(place)
  if(host>=0)show(at(6,host).id,2.3,.4,.13+.07*Math.sin(t/370))
  if(place===8)life.exhibits.forEach((v,j)=>show('C'+String(j+1).padStart(2,'0'),j-4,-3.5))
  const sway=life.light?0:Math.sin(t/570)
  if(!catchAt)for(const [i,x,z] of lostObjects()){
   if(g.gl?.enable)cast(show,x,z,.023)
   show('curio'+i,x,z,.22+.08*sway,10*sway)
   show('Искра',x,z,2.24+.12*sway)
  }
  show('watchEye',.72,-.38,1.67+.09*sway,12*sway)
  if(clueHere()>=0)show('seal',-3.18,-.78,1.8-.13*sway,-12*sway)
  actor({x:0,y:-1.3,z:.14,rot:160});return
 }
 const courtyard=place===1&&!!window.Village
 if(courtyard){
  backdrop(['cloister',W,H,meshRevision,life.light].join('/'),()=>{
   show('cloister',0,0,-.19)
   for(let i=-6;i<=6;i++)show('palisade',i*2.6,4.55)
   for(let i=-3;i<=3;i++)show('finial',i*5.2,4.55)
   for(const sign of [-1,1]){
    show('gaslight',sign*5.42,.8)
    if(!life.light)show('heath',sign*5.3,-2.62)
    show('ash',sign*8.15,1.6)
    for(let i=0;i<5;i++){
     if(!life.light)show('heath',sign*(5.95+.34*Math.sin(i)),i*1.52-3.42,0,i*71)
     show((i+(sign>0?1:0))%3===1?'ash':'fir',sign*(7.2+i*1.85),2.6*Math.cos(i+sign*.76),0,17*i)
     show('palisade',sign*(7.01+i*2.58),-3.9)
    }
   }
  })
 }else show('floor'+(place?1:style().floor),0,0,-.17)
 if(!place){
 if(cache.canopy){
  show('pendant',2.98,3.4,2.29)
 }
 guest=homeVisitor()
 if(guest>=0)show(at(6,guest).id,-3.6,-2.8,.1+.08*Math.sin(t/310))
 show((room===0?'galleryWall':'wall')+style().wall,0,5)
 if(room===0)for(let i=0;i<windowX.length;i++){
  const x=windowX[i]
  show(bonds[i]===4?'amber':bonds[i]===5?'blue':'unlit',x,4.8,1.56)
 }
 // Keep player furniture in place, including rooms from earlier saves.
 const slots=[-4,4,-1.7,1.7].filter(x=>!h.rooms[room].some(p=>{
  if(layer(p.id)!==0||!bounds[p.id])return false
  const [width,depth]=extent(p)
  return Math.abs(x-p.x)<1.13+width/2&&Math.abs(2-p.y)<1+depth/2
 }))
 const [standX,relicX]=slots
 plinthX=room===0&&!edit&&!puzzle&&found.length?slots[stars.display?2:1]:undefined
 if(plinthX!==undefined)show('curio'+found[exhibit],plinthX,2,0,life.light?0:15*Math.sin(t/970))
 if(relicX!==undefined){
  if(puzzle&&tab===1&&!edit){
   show('votive',relicX,2)
   for(let i=0;i<5;i++)if(stars.mask&(1<<i)){
    show('starFlame',relicX+(i-2)*.45,2,2.76-Math.abs(i-2)*.31)
   }
  }else if(stars.display){
   show(relicMeshes[stars.display-1],relicX,2)
   if(stars.display===3)show('allFlames',relicX,2,2.14)
  }
 }
 if(cache.rose&&standX!==undefined){
  show('roseStand',standX,2)
  show('rose',standX,2,.56)
  for(let j=0;j<vigil.panes;j++){
   const angle=j*2*Math.PI/7
   show('jewel',standX+.73*Math.sin(angle),1.85,1.405+.73*Math.cos(angle))
  }
 }
 for(let j=-6;j<=6;j+=2)show('trim',j,4.81)
 for(let a of h.rooms[room]){
 if(a.up<.25&&layer(a.id)===0&&g.gl?.enable)cast(show,a.x,a.y,.012)
 show(a.id,a.x,a.y,a.up,a.rot)
 if(a.on&&bounds[a.id])show('glow',a.x,a.y,a.up+bounds[a.id][1])
 }
 if(edit&&preview&&bounds[edit.id]){
  show(edit.id,preview.x,preview.y,preview.up+.13,edit.rot)
  const [a,b]=extent(edit)
  for(const dx of [-1,1])for(const dy of [-1,1])show(preview.blocked?'badCorner':'goodCorner',preview.x+dx*a/2,preview.y+dy*b/2,preview.up+.04)
 }
 }else if(place===1){
 for(const side of [-1,1])show('inkcap',side*5.45,-1.7,0,-side*18+(life.light?0:Math.sin(t/620)*9))
 h.plots.forEach((p,j)=>{let x=j%4*2.35-3.52,z=1.6-Math.floor(j/4)*2.21;show(courtyard?(p?.wet?'loamWet':'loam'):'soil',x,z);if(p){
 const growth=p.start?clamp((now()-p.start)/Math.max(1,p.until-p.start),0,1):1
 show(growth<.34?'Вереск':p.id,x,z,.20)
 if(growth===1)show('Искра',x,z,.44+(bounds[p.id]?.[1]||.6)+.1*Math.sin(t/240))
 }})
 let buildings=Object.keys(h.built)
 if(buildings.length)show(buildings[h.barn||0]||buildings[0],0,4)
 if(buildings.length>1)show(buildings[((h.barn||0)+1)%buildings.length],4,4)
 if(buildings.length>2)show(buildings[((h.barn||0)+2)%buildings.length],-4,4)
 }
 actor({x:px,y:py,z:target?.09*Math.abs(Math.sin(t/120)):0,rot:turn})
 }
 function open(wing=false){
 if(!g.gl){alert('Для путешествий нужен WebGL 2');return}
 if(dialog.open)dialog.close()
 if(g.busy?.()){g.notice?.('Дождитесь окончания перехода');return}
 g.cancelBuild?.()
 navigate(wing?0:journey);msg='';h.guided=true;active=true;ui.hidden=false;document.body.classList.add('roaming');window.hollowFrame=frame;render()
 }
 gate.onclick=()=>open()
 g.resumeLetter=()=>{open();if(active)action('tab7')}
 let fromFarm=false
 g.options=()=>{open();if(active){fromFarm=true;action('tab8')}}
 g.openWing=()=>open(true)
 const actions={greet:'journal',gift:'bag',daily:'coin',work:'gear',serve:'feed',reel:'leaf',water:'wash',harvest:'plot',land:'seeds',bake:'feed',soup:'feed',thread:'dress',upgrade:'gear',wish:'oracle',ten:'dust',read:'book',postroute:'key',use:'key',move:'gear',take:'bag',save:'journal'}
 const button=(a,n,d=false,on=false)=>'<button data-h="'+a+'" '+(d?'disabled':'')+' class="'+(on?'lit':'')+'">'+(actions[a]?ico(actions[a]):'')+n+'</button>'
 const tabs=['Карта','Залы','Сад','Тропы','Вещи','Вещи','Оракул','Дневник']
 const rarity=['Обычный','Редкий','Чудесный']
 function portrait(id){
 return '<canvas class="model-card" width="180" height="180" data-model="'+id+'" title="Потяните, чтобы повернуть" style="--still:url(icons/'+id+'.webp)"></canvas>'
 }
 // Progress follows the real letter, chapter and collection, including older saves.
 h.lessons??=!life.chapter&&!life.letter
 let gardenHelp=false,showHint=false
 let seedId='P01'
 function plantHere(j){
  if(h.plots[j]||!count(seedId)||gardenHelp){action('plot'+j);return}
  bed=j;pick=seedId
  action('plant')
 }
 function gardenStep(){
  if(tab===4&&cat===2){
   if(pick&&count(pick))return [2,'Посадите выбранные семена. На одну грядку уйдёт одна порция.','plant']
   const seed=group(2).find(a=>count(a.id))
   if(seed&&!pick)return [2,'Выберите семена из запаса. Покупать ничего не нужно.','item'+seed.id,seed.name+' · в запасе '+count(seed.id)]
   return [2,seed?'Закройте карточку, чтобы выбрать семена из запаса.':'В запасе нет семян. Проверьте стоимость перед покупкой в каталоге.',seed?'cancel':'']
  }
  if(tab!==2)return
  if(vigil.harvest===day())return [4,vigil.until?'Урожай собран. В дневнике можно проверить свечу.':vigil.started===day()?'Урожай собран. Новую свечу можно зажечь завтра.':'Откройте «Окно звонаря» в дневнике и зажгите свечу на 8 часов. Игру можно закрыть.','tab7']
  const ready=h.plots.findIndex(p=>p&&p.until<=now())
  if(ready>=0)return [3,'Растение созрело. Соберите его, чтобы получить плоды и открыть бдение.','plot'+ready,'Собрать урожай']
  const growing=h.plots.findIndex(Boolean)
  if(growing<0)return [1,'Выберите пустую грядку для посева.','plot0','Выбрать грядку']
  const p=h.plots[growing]
  return p.wet?[3,'Земля влажная. Время до сбора указано на грядке.','']:[3,'Полейте грядку, чтобы сократить время роста.','plot'+growing,'Полить грядку']
 }
 function lesson(){
  if(gardenHelp)return gardenStep()
  if(tab===2||tab===4||tab===3||tab===6)return
  if((currentCase()&&[9,-1].includes(tab))||(tab===9&&favorIndex()>=0))return
  if(!h.lessons||tab===14||tab===13||tab===12||tab===11||tab===8||edit||pick||tab===10)return
  if(!life.letter){
   if(place===2&&tab===7)return [1,'Письмо хранится у Эдгара. Откройте дверь почты, чтобы забрать его.','postroute']
   if(place===2&&tab===9)return [2,'На конверте почерк Моли. Кто мог написать ей после пожара?','work']
   if(place===2&&tab===-1)return [1,goal?.door?'Моль идёт на почту. Дождитесь входа.':'У Эдгара письмо со следами огня. Коснитесь двери с конвертом.','deliver']
   return [1,'Вернитесь в Поселение за первым письмом.','returnpost']
  }
  if(!life.chapter){
   if(tab===7)return [4,'Осмотрите находки или сразу потяните за стежок.','read']
   if(tab===-1&&place===2)return [3,'Письмо у вас. Откройте дневник внизу.','journalroute']
   return [3,'В конверте 12 монет и записка вашим почерком. На ней завтрашнее число.','tab7']
  }
  if(stars.won)return [7,'Первая реликвия открыта. Познакомьтесь с тремя жителями Лощины или посадите семена в Саду.','lessonend']
  if(tab===7&&life.chapter===1)return [5,(traces[life.trace||0][1]||'За кирпичной стеной девочка спросила, можно ли выходить.')+' В Залах можно зажечь огни. Расследование откроется по кнопке «Спектакль».','tab1']
  if(tab!==1||furn>=0)return [5,'В Залах погасли пять огней. Зажгите их, чтобы открыть реликвию.','tab1']
  if(!puzzle)return [6,'Откройте «Пять огней». За решение вы получите Сферу астронома.','stars']
  if(!showHint)return [7,'В каждом огне спрятана искра памяти. Попробуйте зажечь все пять.','hintmove','Подсказать ход']
  // Reverse the shortest set of switches for the player's current board.
  let best=[]
  for(let bits=1;bits<32;bits++){
   const moves=switches.map((_,i)=>i).filter(i=>bits&(1<<i))
   if((!best.length||moves.length<best.length)&&moves.reduce((mask,i)=>mask^switches[i],stars.mask)===31)best=moves
  }
  if(best.length)return [7,'Нажмите огонь № '+(best[0]+1)+'. Он переключит и соседние огни. Цель — зажечь все пять.','spark'+best[0]]
 }
 function teach(){
  const step=lesson()
  if(!step||!ui.querySelectorAll)return
  const [number,text,key,shortcut]=step
  const card=document.createElement('div')
  card.className='lesson'
  card.innerHTML='<div><strong>'+(gardenHelp?'Сад · '+number+'/4':'Первые шаги · '+number+'/7')+'</strong>'+(key==='lessonend'?'':button('lessonskip','Пропустить'))+'</div><p role="status">'+text+'</p>'
  const section=ui.querySelector('section')
  const target=ui.querySelector('[data-h="'+key+'"]')
  if(shortcut)card.insertAdjacentHTML('beforeend',button(key,shortcut))
  else if(key==='lessonend')card.insertAdjacentHTML('beforeend',button(key,'Завершить обучение'))
  else if(key==='returnpost')card.insertAdjacentHTML('beforeend',button(key,'Вернуться на площадь'))
  else if(key==='tab7'&&target){if(target.closest('nav'))target.classList.add('lesson-target');else card.append(target)}
  else if(key==='tab1'||key==='tab7')card.insertAdjacentHTML('beforeend',button(key,key==='tab1'?'Зажечь огни':'Открыть дневник'))
  else if(target){
   target.classList.add('lesson-target')
   if(['read','stars'].includes(key)&&!target.closest('.first-letter'))card.append(target)
  }
  if(key==='lessonend')card.insertAdjacentHTML('beforeend',button('gardenhelp','Освоить сад')+button('followstory','Продолжить историю'))
  if(key==='tab1'&&tab===7&&life.chapter===1){
   const page=section.querySelector('[data-h=leaf1]')
   if(page){page.textContent='Дочитать письмо';card.append(page)}
  }
  if(tab===-1)ui.append(card)
  else if(tab===9)section.querySelector('.scene-line')?.after(card)
  else section.prepend(card)
 }
 function render(){
 let body='',b=button,a=lookup[pick],list=group(cat),scene=h.rooms[room]
 if(tab>=7)body=menu(b)
 else if(tab===-1)body=''
 else if(edit)body='Коснитесь пола для установки · '+lookup[edit.id].name+' '+b('spin','↻ '+edit.rot+'°')+b('cancel','Отмена')+stands(scene,edit.id,edit.index).map(j=>b('onto'+j,'На стол · '+lookup[scene[j].id].name)).join('')
 else if(tab===0)body='<div class="atlas">'+districts.map(j=>b('go'+j,'<img alt="" src="engraving/atlas-'+j+'.webp">'+places[j]+(locked(j)?' · '+(j-6)+' ✧':h.found[j]===day()?' ✓':'')+'<small>'+(j>=10?(h.lights[j]?'✦ Горит':'◇ Алтарь'):'' )+homes.map((v,i)=>v===j?at(6,i).name:'').filter(Boolean).join(' · ')+'</small>',false,j===place)).join('')+'</div><small>Зажгите четыре южных алтаря · '+Object.keys(h.lights).length+'/4 · Награда — Небесный компас. <br>Нажмите на землю или тяните палец · WASD или стрелки — идти · Нажмите на жителя для встречи.</small>'
 else if(tab===1){
  const guestId=homeVisitor()
  body='<div class="room-tabs">'+h.rooms.map((_,j)=>b('room'+j,titleRoom(j),false,j===room)).join('')+b('expand','＋ '+titleRoom(h.rooms.length)+' · '+h.rooms.length*100+' ☽')+'</div>'
  if(!scene.length)body='<small>Свободный зал для вашей коллекции. Для сна и ухода нажмите на домик вверху.</small>'+b('store','Выбрать предмет')+body
  if(room===0&&furn<0&&!puzzle)body='<small>Коснитесь окна, чтобы узнать, кто за ним живёт.</small>'+body
  if(furn<0)body=showcase(b)+cabinet(b)+(litWindows()?b('tab13','Окна приюта · '+litWindows()+'/10'):'')+body
  if(scene[furn])body+='<p class="caption">'+Demienne.note(scene[furn].id)+'</p><b>'+lookup[scene[furn].id].name+'</b> '+b('use'+furn,'Использовать')+b('move'+furn,'Перенести')+b('take'+furn,'Убрать')+b('clearitem','Готово')
  else body+='<div class="workbench"><fieldset><legend>Отделка</legend>'+(scene.length?b('store','Инвентарь'):'')+b('floor','Пол · 5 ☽')+b('wall','Обои · 5 ☽')+'</fieldset><fieldset><legend>Расстановка</legend>'+b('undo','↶ Отменить',undone.at(-1)?.room!==room)+b('redo','↷ Повторить',redone.at(-1)?.room!==room)+'</fieldset><fieldset><legend>Эскиз комнаты</legend>'+b('saveplan','Запомнить')+b('applyplan','Восстановить',!life.projects[room])+'</fieldset></div>'
  if(guestId>=0){
   const received=life.stamps.guest===day()
   body=(received?'<p class="caption">'+(bonds[guestId]>=4?visitsAtHome[guestId]:'Подарок получен · '+nameOf(guestId))+'</p>':b('guest','В гостях · '+nameOf(guestId)+' · встретить'))+body
  }
  if(scene.length)body+='<details class="bed-list"><summary>Предметы в комнате · '+scene.length+'</summary>'+scene.map((p,j)=>b('inspect'+j,lookup[p.id].name,false,j===furn)).join('')+'</details>'
 }
 else if(tab===2)body=seedBar(b)+(currentCase()?b('tab12',solved(caseIndex())?'К спектаклю':'Расследовать пожар'):'')+(gardenHelp?'':b('gardenhelp','Как вырастить урожай?'))+farm(b)
 else if(tab===4&&bed>=0&&cat===2){
  body='<article class="sowing"><h3>Грядка № '+(bed+1)+' · посадка</h3>'+
   (msg?'<p role="status">'+msg+'</p>':'')
  if(a)body+='<p>'+a.name+' · в запасе '+count(pick)+(a.i===0?' · после сбора вернётся семя':'')+'</p>'+(count(pick)?b('plant','Посадить'):b('sow','Купить и посадить · '+a.price+' ☽'))
  body+='<div class="seeds">'+list.map(v=>b('item'+v.id,v.name+' · '+(count(v.id)?'× '+count(v.id):v.price+' ☽'),false,v===a)).join('')+'</div></article>'
 }
 else if(tab===3){
 let i=npc,daily=g.dailyOrder?.(i),l=lives[i],f=h.friends[i]||0,gift=at(2,i),name=at(6,i).name
 body='<div class="conversation">'+portrait(at(6,i).id).replace('model-card','visitor')+'<b>'+name+' · '+l[0]+' ♡ '+(f+(h.affection[i]||0)+(daily?.friendship||0))+'</b><small>'+scheduleText(i)+(birthday(i)?' · Сегодня именины!':'')+'</small>'+(f>=3?requestCard(b,i):'«'+l[f>=2?2:1]+'»')+'<div>'+b('greet',life.greetings[i]===day()?'Уже общались':'Поболтать',life.greetings[i]===day())+b('gift','Подарить · '+gift.name+' × '+count(gift.id),!count(gift.id))+(f>=3?'':b('order',f===1?'Плоды Лунного сада · '+h.stock+'/2':'Чай · '+h.tea+'/1 → '+at(7,i).name))+(life.perfume?b('perfume','Духи · ×'+life.perfume):'')+(daily?b('daily',daily.label,!daily.ready):'')+(f<3?b('tab13','Окна приюта'):'')+b('back','Назад')+'</div></div>'
 }else{
 const draw=tab===6
 const selectBox=(id,label,options,value)=>'<select aria-label="'+label+'" data-choice="'+id+'">'+options.map((name,i)=>'<option value="'+i+'" '+(i===value?'selected ':'')+(draw&&i===6?'disabled':'')+'>'+name+'</option>').join('')+'</select>'
 const found=items.filter(v=>h.seen[v.id]).length
 body='<div class="shelves">'+selectBox('cat','Категория',groups,cat)
 if(draw){
  body+='</div><small>Случайный предмет из выбранной категории. Повтор даёт 2 ✧.</small>'+b('wish','Вызвать · 20 ☽')+b('ten','×10 · 200 ☽')+
   '<small>Обычный 70% · редкий 25% · чудесный 5%<br>Гарантия на 10-й · '+h.pity+'/10</small>'
  if(h.history.length)body+='<details><summary>Последние находки</summary>'+h.history.map(id=>lookup[id].name).join(' · ')+'</details>'
 }else{
  body+=selectBox('show','Фильтр коллекции',['Все вещи','В сумке','Не найдено','Избранное'],filter)+b('tab6','Оракул')+'</div>'
 }
 if(a){
 body+='<p class="caption">'+Demienne.note(a.id)+'</p>'
 let can=[0,1,4,5,7].includes(a.k)
 body+='<b>'+a.name+'</b> · '+rarity[a.tier]+' · '+(bounds[pick]?.map(x=>x.toFixed(1)).join(' × ')||'…')+' · '+count(pick)+' шт. '
 body+=b('turn','↻ Повернуть')+b('favorite',life.favorites.includes(pick)?'♥ В избранном':'♡ В избранное')
 if(a.k===3)body+=functions[a.i]+' '
 if(a.k===2)body+='Сезон · '+['весна','лето','осень','зима'][a.i%4]+' · '+(150+a.i*9)+' с '
 if(a.k===4)body+='Ускоряет рост на 3% · '
 if(a.k===6)body+=lives[a.i][0]
 if(!draw&&a.k!==6)body+=b('buy',a.k===3&&built(a.i)?'Построено':(a.k===3?'Построить':'Купить')+' · '+a.price+' ☽',a.k===3&&built(a.i))
 if(can&&count(pick))body+=b('place','В зал · '+titleRoom(room))
 if(a.k===2&&count(pick))body+=b('plant','В Лунный сад')
 body+=b('cancel','Закрыть')
 }
 if(draw&&rolls.length)body+='<div class="revealed">'+rolls.map(id=>'<img alt="'+lookup[id].name+'" title="'+lookup[id].name+'" src="icons/'+id+'.webp" class="oracle-prize">').join('')+'</div>'
 if(!draw){
  body+='<label class="seek"><input type="search" placeholder="Поиск в категории" maxlength="60" aria-label="Поиск в категории"><span>Найдено '+found+' / '+items.length+'</span></label>'
  const visible=list.filter(v=>!filter||(filter===1?count(v.id):filter===2?!h.seen[v.id]:life.favorites.includes(v.id)))
  body+='<div class="tray">'+visible.map(v=>b('item'+v.id,portrait(v.id)+(life.favorites.includes(v.id)?'♥ ':'')+v.name+'<br>'+(v.k===6?places[homes[v.i]]:v.price+' ☽ · ×'+count(v.id)),false,v===a)).join('')+'</div><small class="no-items" hidden>Здесь пока пусто. Измените фильтр или поиск.</small>'
 }
 }
 if(tab===0||tab===3||tab===9){
  const next=destination()
  if(tab===0||tab===3&&life.chapter===1&&h.friends[npc]<3||tab===9&&!catchAt&&!evidence(b)&&favorIndex()<0&&life.chapter>0&&(next.action==='journal'||next.id!==place)){
   const guide='<div class="threadline">'+b('lead','✦ '+next.label)+'</div>'
   body=tab===9?body+guide:guide+body
  }
 }
 const rowOffset=pick?ui.querySelector('.tray')?.scrollTop||0:0
 const scroll=ui.querySelector('.tray')?.scrollLeft||0
 const roaming=tab===-1
 const icons=['map','house','leaf','wing','shop','case','star','book']
 const toolbar=window.Woodcut?Woodcut.nav(tabs,b,tab):tabs.map((n,j)=>[3,5,6].includes(j)?'':b('tab'+j,ico(icons[j])+'<span>'+n+'</span>',false,j===tab)).join('')
 ui.className=roaming?'walking':tab===3?'speaking':tab===0?'mapping':tab===14?'venue cabinet':tab===9?'venue':tab===10?'reading':tab>=7?'folio':tab===6?'counter oracle':tab===4||tab===5?'counter':tab===1?'interior':'garden'
 const skyClass=['Дождь','Снег','Ветер','Туман'].indexOf(weather())
 const needs=Math.round(g.values?.energy??100)
 const frameName=['Атлас Чернолесья','Залы приюта','Лунный сад','','','','Оракул','','','',''][tab]
 if(frameName&&!edit&&tab!==2&&tab!==1)body='<h2 class="sealname">'+frameName+'</h2>'+body
 ui.innerHTML=roaming&&window.Woodcut?Woodcut.walk(b,toolbar,area(),clock(),weather(),needs,h.lessons&&place===2&&!life.chapter?'':msg,life.light?-1:skyClass,zoom,desired,place===2&&!life.chapter?(life.letter?'journal':'mail'):'income',life.chapter>0&&chapter()?destination().label:''):(roaming?'<div class="spectre"></div><div class="instrument">'+b('atlasdial','<i></i><span>Атлас</span>')+'<meter min="0" max="100" value="'+needs+'"></meter><small>Силы · '+needs+'%</small></div>':'')+'<header>'+b('exit',ico('house')+'<span>Дом</span>')+'<div class="locale"><b>'+area()+'</b><small>'+clock()+' · '+weather()+' · '+needs+'% сил</small></div><div class="purse"><span>'+ico('coin')+s.coins+'</span><span>'+ico('dust')+m.dust+'</span></div>'+(tab===8?'<span aria-hidden="true"></span>':b('tab8',ico('settings')+'<span>Настройки</span>'))+'</header><output role="status">'+msg+'</output>'+
 (roaming?'<div class="engraving" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="weather sky'+(life.light?-1:skyClass)+'"></div><div class="markers">'+'<button hidden></button>'.repeat(4)+'</div><aside>'+b('left','↶')+b('right','↷')+b('closer','＋')+b('farther','−')+b('snap',ico('camera'))+'</aside>':'')+
 '<section>'+(tab===14||tab===3||tab===9||tab===10?'':'<nav class="dock">'+(!roaming?b('back',ico('wing')+'<span>Назад</span>'):'')+toolbar+'</nav>')+body+'</section>'
 teach()
 if(tab===0)ui.querySelector('[data-h="go'+destination().id+'"]')?.classList.add('waypoint')
 const search=ui.querySelector('.seek input')
 if(typeof ui.querySelectorAll==='function'){
  const labels={tab8:'Настройки',exit:'Дом Моли',tab1:'Залы приюта',farmroute:'Ферма Моли',left:'Повернуть влево',right:'Повернуть вправо',snap:'Сфотографировать',closer:'Приблизить',farther:'Отдалить'}
  for(const node of ui.querySelectorAll('button[data-h]'))if(labels[node.dataset.h]){
   node.title=labels[node.dataset.h];node.setAttribute('aria-label',node.title)
  }

 }
 if(typeof ui.querySelectorAll==='function')for(const el of ui.querySelectorAll('[data-choice]')){
  el.onchange=()=>action(el.dataset.choice+el.value)
 }
 const seeds=ui.querySelector('#seed-choice')
 if(seeds)seeds.onchange=()=>{seedId=seeds.value;msg='Выбрано · '+lookup[seedId].name;render()}
 if(search){
  search.value=query
  search.oninput=()=>{
   query=search.value
   for(const btn of ui.querySelectorAll('.tray button'))btn.hidden=!btn.textContent.toLowerCase().includes(query.trim().toLowerCase())
   ui.querySelector('.no-items').hidden=!!ui.querySelector('.tray button:not([hidden])')
  }
  search.oninput()
 }
 markers=roaming?ui.querySelector('.markers'):null
 if(markers)ui.querySelector('[data-h=nearby]')?.setAttribute('aria-expanded','false')
 window.ModelCards?.mount(ui,async id=>{await ensure(id);return cache[id]})
 const tray=ui.querySelector('.tray')
 if(tray){tray.scrollLeft=scroll;tray.scrollTop=rowOffset;const chosen=tray.querySelector(".lit");if(chosen)tray.scrollTop=chosen.getBoundingClientRect().top-tray.getBoundingClientRect().top+tray.scrollTop-10}
 }
 function cropLabel(p){
  return lookup[p.id].name+' · '+(now()>=p.until?'Собрать':(p.wet?'':'Полить · ')+Math.ceil((p.until-now())/1000)+' с')
 }
 function seedBar(b){
  const options=group(2).filter(v=>count(v.id)||v.id===seedId).map(v=>
   '<option value="'+v.id+'" '+(v.id===seedId?'selected':'')+'>'+v.name+' × '+count(v.id)+'</option>').join('')
  return '<div class="seedbar"><select aria-label="Семена для посадки" id="seed-choice">'+options+'</select>'+
   b('seedshop','Все семена')+'</div><small>Коснитесь земли для посева или сбора. Грибы с глазами поливают весь сад.</small>'
 }
 function farm(b){
 const ready=h.plots.some(p=>p&&p.until<=now()),dry=h.plots.some(p=>p&&!p.wet&&p.until>now())
 return '<small>Здесь растут редкости для чая и заказов. За репой — '+b('farmroute','на ферму')+'</small><div class="supplies">'+ico('leaf')+['Весна','Лето','Осень','Зима'][season()]+' · '+weather()+' · Плоды '+h.stock+' · Чай '+h.tea+' · Мёд '+h.honey+' · Компост '+h.feed+'</div><details class="bed-list" '+(gardenHelp?'open':'')+'><summary>Список грядок и время роста</summary><div class="beds">'+h.plots.map((p,j)=>b('plot'+j,p?'<img alt="" src="icons/'+p.id+'.webp"><span>'+cropLabel(p)+'</span>' :'＋ Семена')).join('')+'</div></details><div class="workbench"><fieldset><legend>Уход</legend>'+b('gather','Собрать всё',!ready)+b('irrigate','Полить всё',!dry)+
 b('land','Грядка · 30 ☽',h.plots.length>=12)+b('upgrade','Инструменты '+h.level+' · '+(built(11)?25:50)+' ☽',h.level>=4)+b('feed','Компост · 1 плод')+'</fieldset><fieldset><legend>Мастерская</legend>'+b('tea','Чай · '+(built(8)?'1 плод':'2 плода'))+b('elixir','Алхимия · чай + мёд') +b('craft','Подсвечник · 2 мёда + 1 чай')+'</fieldset><fieldset><legend>Торговля и двор</legend>'+b('sell','Продать плод · +'+(built(6)?9:6)+' ☽')+b('trade','Продать чай · +'+(built(2)?19:14)+' ☽')+b('build','Постройки')+(Object.keys(h.built).length?b('barn','Осмотреть · '+lookup[Object.keys(h.built)[h.barn||0]].name):'')+'</fieldset></div><small>Выберите грядку для полива или сбора. Компост вносится при посеве. Улей даёт мёд при сборе.</small>'
 }
 function navigate(j){
 if(j===0)prepareInterior()
 insideVenue=false;catchAt=0;route=[];preview=null;query=""
 if(locked(j)){if(m.dust<j-6){msg='Нужно '+(j-6)+' ✧';return}m.dust-=j-6;h.visits[j]=1}
 keys.clear();goal=target=null;meeting=-1;place=j;px=0;py=-2;tab=j===0?1:j===1?2:-1
 if(j>=2){
  for(const id of staging[j-2].supports)if(id.startsWith('G')&&!cache[id]&&!pending[id])ensure(id)
  journey=j;[px,py]=centers[j];py-=2
 }
 }
 function award(a){
 if(a.k===3){h.built[a.id]=true;h.seen[a.id]=1}
 else add(a.id)
 }
 function select(id){
 pick=id;ensure(id).then(()=>{if(active&&pick===id)render()})
 }
 function action(v){
 releaseStick();stopManual()
 let n=Number(v.match(/\d+$/)?.[0]),k=v.replace(/\d+$/,''),a=lookup[pick],scene=h.rooms[room]
 if(k==='collectcurio'&&tab===9&&!catchAt&&lostObjects().some(([i])=>i===n)){
  found.push(n);exhibit=found.length-1
  msg=curios[n]+' · '+found.length+'/'+curios.length+' · В залах приюта'
  Living.effect(life,'knock');save();render();return
 }
 if(k==='loupe'&&tab===1&&found.length){tab=14;spinCase=0;caseDrag=null;msg='';render();return}
 if(tab===14){
  if(k==='back'){tab=1;caseDrag=null;render();return}
  if(k==='spinleft'||k==='spinright'){spinCase+=k==='spinleft'?-30:30;return}
  if(k==='prevcase'||k==='turncase'){
   exhibit=(exhibit+found.length+(k==='prevcase'?-1:1))%found.length
   spinCase=0;render();return
  }
 }
 if(k==='turncase'&&tab===1&&found.length){exhibit=(exhibit+1)%found.length;render();return}
 if(k==='back'&&tab===13&&windowGuest>=0){action('tab1');return}
 if(k==='tab'||k==='leave')windowGuest=-1
 if(!['closer','farther','left','right','resetview'].includes(k))msg=''
 if(['mirror','answer','listen','echoaudio'].includes(k)){
  if(k==='mirror'&&![7,9].includes(tab))return
  echoAction(k,n);save();render();return
 }
 if(k!=='audio'&&k!=='echoaudio')Living.play(life,k)
 if(k==='unseal'&&tab===7&&vigil.until&&now()>=vigil.until)Living.effect(life,'toll')
 if(tab===1&&!edit&&furn<0)playStars(k,n)
 if(k==='tab'||k==='nextact'||k==='back')aftermath=false
 if(k==='supply'&&tab===9&&!catchAt&&[10,12].includes(n)){
  navigate(n);action('door');return
 }
 if(k==='invite'&&tab===13&&bonds[n]>=4&&life.stamps.guest!==day()){
  life.stamps.invited=day();life.invitee=n
  action('tab1');return
 }
 if(['neighbor','promise','decide','reply'].includes(k)){
  const i=k==='decide'?Math.floor(n/2):n,story=stories[i]
  if(!story)return
  const talking=tab===3&&npc===i&&meeting===i&&place===homes[i]
  if(k==='neighbor'&&(tab===13||talking)){
   const pending=bonds[i]===1,id=pending?story.site:homes[i]
   if(locked(id)&&m.dust<id-6){msg='Для входа нужно '+(id-6)+' ✧';render();return}
   if(locked(id)&&!confirm('Открыть район «'+places[id]+'» за '+(id-6)+' ✧?'))return
   navigate(id);action(pending?'door':'meet'+i);return
  }
  if(k==='promise'&&talking&&h.friends[i]>=3&&!bonds[i]){
   bonds[i]=1;msg='Просьба записана в дневнике · Окна приюта'
   action('tab13');return
  }
  if(k==='decide'&&tab===9&&!catchAt&&place===story.site&&bonds[i]===1){
   const [bag,,cost]=goods[story.need]
   if(bag[story.need]>=cost){
    bag[story.need]-=cost;bonds[i]=2+n%2
    action('tab13');return
   }
  }
  if(k==='reply'&&talking&&[2,3].includes(bonds[i])){
   bonds[i]+=2;h.affection[i]=(h.affection[i]||0)+2
   msg='Зажжено окно · '+litWindows()+'/10 · +2 дружбы'
   memory(nameOf(i)+' · '+story.title);Living.effect(life,'knock')
  }
  save();render();return
 }
 if(currentCase()&&['seekfile','inspectfile','deduce'].includes(k)){
  const i=caseIndex(),file=cases[i],source=file.sources[n]
  if(tab===12&&k==='seekfile'&&source){
   navigate(source[0]);action('door');return
  }
  if(tab===9&&k==='inspectfile'&&source&&source[0]===place&&!catchAt){
   files[i]|=1<<n
   action('tab12');return
  }
  if(tab===12&&k==='deduce'&&files[i]===3){
   if(n===file.correct){files[i]=7;if(archiveMode())msg=file.verdict;memory(file.verdict);Living.effect(life,'knock')}
   else msg=file.hint
  }
  save();render();return
 }
 if(tab===12&&k==='cue'&&(n===1||n===2)){
  const i=curtain.length
  if(!aftermath&&i<4&&life.chapter>i&&solved(i)&&supplies()>=costs[i]){
   h[['stock','tea','feed','tea'][i]]-=costs[i]
   aftermath=true;curtain.push(n);memory(acts[i][n+1][1]);Living.effect(life,'toll')
  }
 }
 if(k==='tab'||k==='back'||k==='inspect')puzzle=false
 if(k==='gardenhelp'){
  if(stars.won&&life.chapter)h.lessons=false
  gardenHelp=true
  pick=edit=null;bed=-1
  if(tab!==2)navigate(1)
  save();render();return
 }
 if(k==='hintmove'){showHint=true;render();return}
 if(k==='spark'||k==='stars'||k==='restartstars')showHint=false
 if(gardenHelp&&k==='lessonskip'){gardenHelp=false;render();return}
 if(['tab','back','leave','exit','cat','atlasdial'].includes(k))gardenHelp=false
 if(k==='lessonskip'||k==='lessonend'){
  h.lessons=false
  msg=tab===-1?'':k==='lessonend'?'Обучение завершено':'Подсказки можно вернуть в настройках'
  save();render();return
 }
 if(k==='lessonstart'||k==='returnpost'){
  h.lessons=true
  puzzle=false;edit=pick=null;furn=-1
  navigate(life.chapter?0:2)
  save();render();return
 }
 if(k==='followstory'&&stars.won&&life.chapter){h.lessons=false;save();lead();return}
 if(k==='trace'&&tab===7&&!life.chapter&&life.letter&&(n===1||n===2)){
  life.trace=n;Living.effect(life,n===1?'hinge':'knock');save();render();return
 }
 if(k==='errand'&&tab===12){
  const task=parallelTask()
  if(task)lead(task)
  return
 }
 if(k==='lead'){lead();return}
 if(k==='deliver'&&place===2&&tab===-1)k='door'
 if(k==='journalroute'&&place===2&&tab===-1){k='tab';n=7}
 if(k==='postroute'&&place===2&&tab===7){tab=-1;k='door'}
 if(k==='folio'&&tab===7&&n>=0&&n<=life.chapter)bookmark=n
 if(k==='tab'&&n===7)bookmark=tab===10?leaf:null
 if(k==='door'&&tab===-1){
  prepareInterior()
  const [a,b]=centers[place];walkTo(a+2.25,b+2.68,{door:true,x:a+2.25,y:b+2.68})
 }
 if(tab===-1&&['left','right','closer','farther','resetview'].includes(k)){
   if(k==='resetview'){desired=0;zoom=1}
   else if(k==='left'||k==='right')desired+=(k==='left'?-1:1)*Math.PI/4
   else zoom=clamp(zoom+(k==='closer'?.18:-.18),.64,1.54)
   const status=ui.querySelector('.exposure small')
   if(status)status.textContent=Math.round(zoom*100)+'% · '+((Math.round(desired*180/Math.PI)%360+360)%360)+'°'
   return
 }
 if(k==='tab'||k==='back'||k==='exit'){furn=-1;insideVenue=false;catchAt=0;rolls=[];query='';preview=null}
 if(tab===9&&['thread','work','reel','bake','serve','soup','sellperfume'].includes(k))venueAction(k)
 if(k==='guest'&&tab===1&&homeVisitor()>=0&&life.stamps.guest!==day()){
  guest=homeVisitor()
  life.invitee=guest;life.stamps.invited=day();life.stamps.guest=day();m.dust+=2;flash('joy');msg=nameOf(guest)+' оставляет подарок · +2 ✧';memory(bonds[guest]>=4?visitsAtHome[guest]:msg)
 }
 if(k==='greet'&&meeting===npc&&life.greetings[npc]!==day()){
  life.greetings[npc]=day();h.affection[npc]=(h.affection[npc]||0)+(birthday(npc)?3:1)
  msg=birthday(npc)?'Именины · +3 дружбы':'Радость встречи · +1 дружбы';memory(at(6,npc).name+' · '+lives[npc][(h.friends[npc]||0)>=2?2:1]);flash('joy')
 }
 if(tab===7&&k==='kindle'&&!vigil.until&&vigil.harvest===day()&&vigil.started!==day()){
  vigil.started=day()
  vigil.until=now()+8*3600000
 }
 if(tab===7&&k==='unseal'&&vigil.until&&now()>=vigil.until){
  vigil.until=0
  vigil.panes=Math.min(voices.length,vigil.panes+1)
  m.dust+=2
  flash('joy')
 }
 if(k==='nearby'&&markers){
  const rail=ui.querySelector('.markers')
  rail.hidden=!rail.hidden
  ui.querySelector('[data-h=nearby]').setAttribute('aria-expanded',String(!rail.hidden))
  return
 }
 if(k==='atlasdial')tab=0
 if(k==='leaf'&&n>=0&&n<=life.chapter&&n<6){leaf=n;tab=10}
 if(tab===7&&k==='read'&&chapter()&&Living.progress(h)[life.chapter]){
  msg=chapter()[2];memory(msg)
  if(!life.chapter){
   if(life.trace)memory(traces[life.trace][1])
   Living.effect(life,'knock')
  }
  bookmark=null;life.chapter++;s.coins+=25
 }
 if(k==='favorite'&&pick){const i=life.favorites.indexOf(pick);if(i<0)life.favorites.push(pick);else life.favorites.splice(i,1)}
 if(k==='undo')reverseEdit(undone,redone,true)
 if(k==='redo')reverseEdit(redone,undone,false)
 if((tab===8||k==='snap')&&settings(k))return
 if(k==='income'){action('leave');nav.querySelector('[data-nav=quests]').click();return}
 if(k==='exit'||k==='farmroute'){
  action('leave')
  g.returnTo?.(k==='exit')
  return
 }
 if(k==='leave'){fromFarm=false;furn=bed=-1;preview=null;insideVenue=false;target=goal=null;route=[];Living.ambience(false);keys.clear();active=false;window.hollowMotion=null;document.body.classList.remove('roaming');ui.hidden=true;window.hollowFrame=null;g.invalidate();edit=pick=null;return}
 if(k==='tab'&&n!==8)fromFarm=false
 if(k==='back'&&tab===8&&fromFarm){action('leave');return}
 if(k==='back'&&tab===4&&(bed>=0||place===1&&cat===2)){action('tab2');return}
 if(k==='back'&&(tab===13||tab===12||tab===11||tab===10)){action('tab7');return}
 if(k==='back'){keys.clear();goal=target=edit=pick=null;meeting=-1;if(place<2)navigate(journey);else tab=-1}

 if(k==='meet'&&tab===-1)approach(n)
 if(k==='loot'&&tab===-1){const [x,y]=centers[place];walkTo(x+3.45,y-3.98,{find:true,x:x+3.45,y:y-3.15})}
 if(k==='tab'){if(n===4||n===5)filter=0;bed=-1;if(n===3)return;keys.clear();goal=target=edit=pick=null;meeting=-1;tab=n;if(n===1||n===2)navigate(n-1);if(n===6&&cat===6)cat=7}
 if(k==='go')navigate(n)
 if(k==='room'){furn=-1;room=n}
 if(k==='saveplan'){life.projects[room]=structuredClone(scene);msg='Композиция сохранена'}
 if(k==='applyplan'&&life.projects[room]){
  const wanted=life.projects[room],balances={...h.bag}
  for(const p of scene)balances[p.id]=(balances[p.id]||0)+1
  for(const p of wanted)balances[p.id]=(balances[p.id]||0)-1
  if(Object.values(balances).some(v=>v<0))msg='Освободите предметы из других комнат'
  else{historyEdit(structuredClone(scene),structuredClone(wanted));h.bag=balances;h.rooms[room]=structuredClone(wanted);furn=-1;msg='Композиция восстановлена'}
 }
 if(k==='expand'&&pay(h.rooms.length*100)){room=h.rooms.length;h.rooms.push([])}
 if(['floor','wall'].includes(k)&&pay(5))style()[k]=(style()[k]+1)%3
 if(k==='store'){
  const available=[1,0,4,5,7].find(j=>group(j).some(v=>count(v.id)))
  tab=4;filter=available==null?0:1;cat=available??0;query=''
  if(available==null)msg='Сумка пуста. Выберите мебель для зала.'
 }
 if(k==='show'&&n>=0&&n<4){filter=n;pick=null;query=''}
 if(k==='cat'){cat=n;pick=null;query='';rolls=[]}
 if(v.startsWith('item'))select(v.slice(4))
 if(k==='cancel')preview=edit=pick=null
 if(k==='buy'&&a&&pay(a.price)){award(a);msg=a.name+' · приобретено'}
 if(k==='place'||k==='move'){
 navigate(0);edit=k==='place'?{id:pick,rot:0,index:-1}:{...scene[n],index:n};pick=null;ensure(edit.id)
 }
 if(k==='onto')putOnTable(scene,n)
 if(k==='inspect')furn=n
 if(k==='clearitem')furn=-1
 if(k==='turn')angle+=90
 if(k==='barn')h.barn=((h.barn||0)+1)%Object.keys(h.built).length
 if(k==='spin')edit.rot=(edit.rot+90)%360
 if(k==='take'){
  furn=-1;const before=structuredClone(scene),p=scene.splice(n,1)[0];add(p.id)
  if(isTable(p))for(let j=scene.length-1;j>=0;j--)if(scene[j].support===tableKey(p))add(scene.splice(j,1)[0].id)
  historyEdit(before,structuredClone(scene))
 }
 if(k==='use'){let p=scene[n];gesture.name=['G17','G18','G19'].includes(p.id)?'sleep':'joy';gesture.end=now()+4200;px=p.x;py=p.y-1;g.react('joy');target=null;let v=lookup[p.id]
 if(v.k===0&&v.i<6||['G17','G18','G19'].includes(p.id)){g.adjust('energy',12);msg='Моль отдохнула · +12 энергии'}
 else if(['G20','G21','G22','G23','G24','G28','D11','D12'].includes(p.id)){p.on=!p.on;msg=p.on?'Тёплый свет':'Свет погас'}
 else if(p.id==='G14'){action('leave');g.openCloset();return}
 else {g.adjust('mood',3);msg='Моль любуется · '+v.name}}
 if(k==='find'){
 if(h.found[place]===day())msg='Здесь тихо до завтра'
 else{h.found[place]=day();let rare=Math.random()<.12;m.dust+=rare?3:1;s.coins+=8;msg=rare?'Звездопад · +3 ✧':'В щели мерцает пыль · +1 ✧';if(place===9)add(at(7,19).id)
 if(place>=10&&!h.lights[place]){
  Living.effect(life,'toll');memory(verses[place-10])
  h.lights[place]=true;msg=verses[place-10]
  if(Object.keys(h.lights).length===4){add('C05');s.coins+=15;msg='Четыре огня · Небесный компас и 15 ☽'}
 }}
 }
 if((k==='wish'||k==='ten')&&pay(k==='ten'?200:20)){
 rolls=[]
 for(let j=0;j<(k==='ten'?10:1);j++){
 let r=Math.random(),tier=h.pity>=9||r<.05?2:r<.3?1:0,pool=group(cat).filter(v=>v.tier===tier),v=pool[Math.floor(Math.random()*pool.length)]
 h.pity=tier===2?0:h.pity+1;h.history.unshift(v.id);h.history.length=Math.min(12,h.history.length)
 msg='✦ '+v.name
 if(h.seen[v.id]){m.dust+=2;msg+=' · повтор +2 ✧'}else award(v)
 rolls.push(v.id)
 }
 if(rolls.length>1)msg='Получено 10 · Чудесных '+rolls.filter(id=>lookup[id].tier===2).length
 select(rolls.at(-1))
 }


 if(k==='daily'&&meeting===npc&&tab===3){
  const q=g.dailyOrder?.(npc)
  if(q?.ready){q.deliver();msg='Заказ выполнен'}
 }
 if(['talk','gift','order'].includes(k)){
 let i=npc,f=h.friends[i]||0,id=at(2,i).id
 if(meeting!==i||tab!==3||place!==homes[i])msg='Сначала навестите жителя'
 else if(k==='gift'){if(count(id)){add(id,-1);m.dust++;h.affection[i]=(h.affection[i]||0)+1;h.friends[i]=Math.max(1,f);msg='Любимый подарок! +1 ✧'}else msg='Загляните в садовую лавку'}
 else if(!f){h.friends[i]=1;msg=lives[i][1]}
 else if(k==='talk')msg=lives[i][f>=2?2:1]
 else if(f<3){let resource=f===1?'stock':'tea',cost=3-f
 if(h[resource]>=cost){h[resource]-=cost;h.friends[i]++;s.coins+=12;msg='Спасибо! +12 ☽';if(f===2){add(at(7,i).id);msg+=' · '+at(7,i).name}}
 else msg='Не хватает припасов'}
 }
 if(k==='perfume'&&meeting===npc&&life.perfume){
  life.perfume--;h.affection[npc]=(h.affection[npc]||0)+3;flash('joy');msg='Аромат лунных роз · +3 дружбы'
 }
 if(k==='craft'){
 if(h.honey>=2&&h.tea){h.honey-=2;h.tea--;add('D11');msg='Подсвечник добавлен в сумку'}
 else msg='Нужны мёд и чай'
 }
 if(k==='build'){cat=3;tab=4;filter=0;query='';pick=null}
 if(k==='gather'){
  const ready=h.plots.flatMap((p,j)=>p&&p.until<=now()?[j]:[])
  ready.forEach(j=>action('plot'+j))
  msg='Собрано грядок · '+ready.length+(ready.length?' · Бдение в дневнике':'')
 }
 if(k==='irrigate'){
  h.plots.forEach((p,j)=>{if(p&&!p.wet&&p.until>now())action('plot'+j)})
  msg='Грядки политы'
 }
 if(k==='seedshop'&&tab===2){tab=4;cat=2;filter=0;pick=null;bed=-1;query=''}
 if(k==='plot'&&Number.isInteger(n)&&n>=0&&n<h.plots.length){
 let p=h.plots[n]
 if(!p){bed=n;tab=4;cat=2;filter=0;pick=null;query=''}
 else if(now()>=p.until){
 let i=lookup[p.id].i
 h.stock+=2+Number(i>=10)+Number(i<5&&built(5)||false)+Number(!!built(12))
 if(built(3))h.honey++;if(built(7)&&Math.random()<.35)h.stock++
 if(built(14)||i>=15||i===0)add(p.id)
 h.plots[n]=null;vigil.harvest=day();msg='Урожай собран · Бдение в дневнике'
 }else if(!p.wet){p.wet=true;p.until=now()+(p.until-now())*(built(1)||has(6)?.28:.55);msg='Полито · '+cropLabel(p)}
 else msg=cropLabel(p)
 }
 if(k==='sow'&&a?.k===2&&bed>=0&&h.plots[bed]===null&&!count(pick)&&pay(a.price)){award(a);k='plant'}
 if(k==='plant'&&a?.k===2&&count(pick)>0){seedId=pick;flash('play');
 let j=bed>=0&&h.plots[bed]===null?bed:h.plots.indexOf(null);bed=-1
 if(j<0)msg='Нет свободной земли'
 else{
 let wet=built(13)||weather()==='Дождь',duration=(150+a.i*9)*(h.feed?.55:1)*(wet?.6:1)*(built(0)||a.i%4===season()?.65:1)/(1+.18*h.level+.03*group(4).filter(t=>count(t.id)).length)
 if(h.feed)h.feed--
 add(pick,-1);h.plots[j]={id:pick,wet:!!wet,start:now(),until:now()+duration*1000};msg=a.name+' · посажено на грядке № '+(j+1);pick=null;navigate(1)
 }}
 if(k==='land'&&h.plots.length<12&&pay(30))h.plots.push(null)
 if(k==='upgrade'&&h.level<4&&pay(built(11)?25:50))h.level++
 const recipe={feed:['stock',1,'feed',built(4)?4:2],tea:['stock',built(8)?1:2,'tea',built(9)?2:1],sell:['stock',1,'coins',6+(built(6)?3:0)],trade:['tea',1,'coins',14+(built(2)?5:0)]}[k]
 if(recipe){
  const [key,cost,dest,num]=recipe
  if(h[key]>=cost){
   h[key]-=cost
   if(dest==='coins'){s.coins+=num;msg='Продано · +'+num+' ☽'}
   else{h[dest]+=num;msg=(dest==='tea'?'Чай':'Компост')+' · +'+num}
  }else msg=key==='tea'?'Сначала заварите чай':cost===1?'Нужен плод из Лунного сада':'Нужны два плода из Лунного сада'
 }
 if(k==='elixir'){if(h.tea&&h.honey){h.tea--;h.honey--;m.dust+=built(10)?5:3}else msg='Нужны чай и мёд'}
 save();render()
 }
 document.addEventListener?.('pointerdown',e=>{
  const camera=active&&ui.querySelector('.watch details[open]')
  if(camera&&!camera.contains(e.target))camera.open=false
 })
 ui.onclick=e=>{let b=e.target.closest('button');if(b)action(b.dataset.h)}
 function tableKey(p){return p.x+'@'+p.y}
 function isTable(p){return ['G07','G08','G09','G10','G11'].includes(p.id)}
 function onTable(id){return layer(id)===0&&[1,4,7].includes(lookup[id].k)&&!['D12','D20','D25'].includes(id)}
 function stands(scene,id,index){
  if(!onTable(id))return []
  return scene.flatMap((p,j)=>isTable(p)&&!scene.some((q,k)=>k!==index&&q.support===tableKey(p))?[j]:[])
 }
 function putOnTable(scene,n){
  if(!edit||!stands(scene,edit.id,edit.index).includes(n))return
  const p=scene[n],id=edit.id
  if(!bounds[id]||!bounds[p.id]){msg='Загружаем модель';return}
  const [a,b]=extent(p),[w,d]=extent(edit)
  if(w>a+.05||d>b+.05){msg='Предмет слишком велик для столешницы';return}
  const before=structuredClone(scene)
  const item={id,x:p.x,y:p.y,rot:edit.rot,up:p.up+bounds[p.id][1],support:tableKey(p)}
  if(edit.index<0){if(!count(id))return;scene.push(item);add(id,-1)}
  else scene[edit.index]=item
  historyEdit(before,structuredClone(scene));edit=preview=null;msg='На столе'
 }
 function extent(p){let [w,,d]=bounds[p.id];return p.rot%180?[d,w]:[w,d]}
 function layer(id){return ['D01','D02'].includes(id)?1:['D03','D04','D05'].includes(id)?2:0}
 function tap(e){
 if(!active)return
 e.preventDefault();e.stopImmediatePropagation()
 if(!W||pick)return
 if(tab===14){
  if(e.type==='pointerdown'){caseDrag=[e.pointerId,e.clientX,spinCase];canvas.setPointerCapture?.(e.pointerId)}
  if(e.type==='pointermove'&&caseDrag?.[0]===e.pointerId)spinCase=caseDrag[2]+(e.clientX-caseDrag[1])*.86
  if(e.type==='pointerup'||e.type==='pointercancel')caseDrag=null
  return
 }
 const outdoor=here()&&tab===-1&&!edit
 if(outdoor&&!steer(e))return
 if(edit&&e.type==='pointerdown'){canvas.setPointerCapture?.(e.pointerId)}
 if(edit?!['pointerdown','pointermove','pointerup'].includes(e.type):!outdoor&&e.type!=='pointerdown')return
 let r=canvas.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*2-1)*W,y=(1-(e.clientY-r.top)/r.height*2)*H/.72+1.3
 if(edit){
 let scene=h.rooms[room],id=edit.id,L=layer(id)
 if(!bounds[id]||scene.some(p=>!bounds[p.id]))return
 let [w,d]=extent(edit)
 if(L===2)y=4.5-d/2
 const carried=isTable(edit)?scene.find(p=>p.support===tableKey(edit)):null
 const blocked=Math.abs(x)+w/2>6.5||Math.abs(y)+d/2>5||scene.some((p,j)=>{let [a,b]=extent(p);return j!==edit.index&&p!==carried&&layer(p.id)===L&&Math.abs(p.x-x)<(a+w)/2&&Math.abs(p.y-y)<(b+d)/2})
 if(e.type!=='pointerup'){preview={x,y,up:L===2?1:L?0:.14,blocked};return}
 const before=structuredClone(scene)
 if(blocked)msg='Нет места · выберите другую точку'
 else{
 let p={id,x,y,rot:edit.rot,up:L===2?1:L?0:.14}
 if(carried){carried.support=tableKey(p);carried.x=x;carried.y=y;carried.rot=(carried.rot+edit.rot-scene[edit.index].rot+360)%360}
 if(edit.index<0){scene.push(p);add(id,-1)}else scene[edit.index]=p
 historyEdit(before,structuredClone(scene));edit=preview=null;msg='На месте';save()
 }
 }else{
 if(insideVenue&&tab===9){
  // Use the venue projection from midnight-loader, including its different centre.
  const halfH=Math.max(5.77,7.15*r.height/r.width),scale=r.height/(2*halfH)
  const near=(a,b,height,radius)=>Math.hypot(e.clientX-r.left-r.width/2-a*scale,
   e.clientY-r.top-r.height/2+((b-1.83)*.72+height*.694)*scale)<=Math.max(23,radius*scale)
  for(const [i,x,z] of lostObjects())if(!catchAt&&near(x,z,1.18,1.03)){
   action('collectcurio'+i);return
  }
  const clue=clueHere()
  if(clue>=0&&near(-3.18,-.78,2.3,1.18)){action('inspectfile'+clue);return}
  if(near(.72,-.38,2.48,1.32)){action(catchAt?'reel':'work');return}
  return
 }
 if(here()){
  if(tab!==-1){action('back');return}
  const ray=(y-1.3)*.72
  const depth=ray/Math.max(.05,.39-.085*ray)
  ;[x,y]=spin(x*(1+.085*depth),depth,-bearing);x+=cx;y+=cy
  const touch=marks.find(([key,a,b,h])=>{
   const [u,v]=spin(a-cx,b-cy)
   const level=key==='door'?.65:h*.55,scale=1+.085*v-.036*level
   const sx=(u/scale/W+1)*r.width*.5,sy=(1-(.39*v+.921*level)/scale/H)*r.height*.5
   const dy=sy-e.clientY+r.top
   const rise=key==='door'?r.height/H/scale:0
   return Math.hypot(sx-e.clientX+r.left,dy-Math.min(rise,Math.max(0,dy)))<Math.max(22,r.height*.065)
  })
  if(touch){action(touch[0]);return}
  msg='';walkTo(x,y)
 }
 else if(place===1&&tab===2){
  const j=h.plots.findIndex((p,j)=>Math.abs(x-(j%4*2.35-3.52))<1.12&&Math.abs(y-(1.6-Math.floor(j/4)*2.21))<1.12)
  if(j>=0){plantHere(j);return}
  if(Math.abs(Math.abs(x)-5.45)<1.02&&Math.abs(y+.6)<1.25){
   if(h.plots.some(p=>p&&!p.wet&&p.until>now()))action('irrigate')
   else{msg='Чернильники шепчут «Земля не просит воды»';render()}
   return
  }
 }
 else if(place===0&&tab===1){
  const scene=h.rooms[room]
  const j=scene.findLastIndex(p=>{
    if(!bounds[p.id])return false
    const [w,d]=extent(p)
    return Math.abs(x-p.x)<Math.max(.4,w/2)&&y>p.y-d/2+p.up*.96&&y<p.y+d/2+(p.up+bounds[p.id][1])*.96
  })
  if(j<0&&plinthX!==undefined&&found.length>1&&Math.hypot(x-plinthX,y-2.9)<1.07){action('turncase');return}
  if(j<0&&guest>=0&&life.stamps.guest!==day()&&Math.hypot(x+3.6,y+1.7)<1.12){action('guest');return}
  if(j<0&&room===0&&y>6&&y<8.4){
   const i=windowX.findIndex(a=>Math.abs(a-x)<.45)
   if(i>=0){windowGuest=i;tab=13;furn=-1;puzzle=false;msg='';render();return}
  }
  furn=j
  if(j<0&&Math.abs(x)<6&&Math.abs(y)<4.8)target=[x,y]
 }
 else if(Math.abs(x)<6&&Math.abs(y)<4.8){turn=Math.atan2(x-px,py-y)*180/Math.PI;target=[x,y]}
 }
 render()
 }
 // A tap may replace the scene before touchend. Suppress the synthetic click on the newly exposed button.
 canvas.addEventListener('touchend',e=>{if(active&&e.cancelable)e.preventDefault()},{passive:false})
 canvas.addEventListener('pointercancel',()=>{caseDrag=null})
 for(let type of ['pointerdown','pointermove','pointerup','click'])canvas.addEventListener(type,tap,true)
 setInterval(()=>{if(active){const time=ui.querySelector('time'),bar=ui.querySelector('.gauge i');if(time)time.textContent=clock();if(bar){let v=Math.round(g.values?.energy??100)+'%';bar.style.width=v;ui.querySelector('.vital span').textContent=v}const info=ui.querySelector('.locale small');if(info)info.textContent=clock()+' · '+weather()+' · '+Math.round(g.values?.energy??100)+'% сил'}},15000)
 setInterval(()=>{
  if(active&&tab===1&&!edit&&furn<0&&stars.won===3&&stars.stamp!==day())render()
  if(active&&tab===7&&ui.querySelector('#vigilAction')&&vigil.until){
   const el=ui.querySelector('#vigilAction')
   if(!el.querySelector('button')){
    const minutes=Math.ceil((vigil.until-now())/60000)
    if(minutes<=0)render()
    else if(el.textContent!==cooling(minutes))el.querySelector('p').textContent=cooling(minutes)
   }
  }
  if(active&&tab===12){
   const note=ui.querySelector('#harvest-note')
   if(note&&note.textContent!==harvestNote())note.textContent=harvestNote()
  }
  if(!active||tab!==2||edit)return
  if(gardenHelp&&ui.querySelector('.lesson p')?.textContent!==gardenStep()[1])render()
  h.plots.forEach((p,j)=>{
   const label=p&&ui.querySelector('[data-h="plot'+j+'"] span')
   if(label)label.textContent=cropLabel(p)
  })
  const gather=ui.querySelector('[data-h="gather"]'),water=ui.querySelector('[data-h="irrigate"]')
  if(gather)gather.disabled=!h.plots.some(p=>p&&now()>=p.until)
  if(water)water.disabled=!h.plots.some(p=>p&&!p.wet&&now()<p.until)
 },1000)
}
