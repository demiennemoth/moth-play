window.Hollow=function(g,m,nav,dialog){
 const {items,groups,model}=Atelier,{state:s,canvas,save}=g
 const $=id=>document.getElementById(id),lookup=Object.fromEntries(items.map(a=>[a.id,a]))
 const group=k=>items.filter(a=>a.k===k),at=(k,i)=>group(k)[i]
 const h=m.hollow??={rooms:[[]],bag:{D01:1,D06:1,P01:3,P06:2},seen:{D01:1,D06:1,P01:1,P06:1},plots:[null,null,null,null],friends:{},built:{},found:{},level:0,feed:0,stock:0,tea:0,honey:0,wood:0,history:[],pity:0,style:{},visits:{}}
 h.affection??={}
 h.lights??={}
 const functions=['Все сезоны','Ускоренный полив','Чай дороже на 8 ☽','Мёд при сборе','Двойной компост','Ещё один гриб','Урожай дороже на 5 ☽','35% на дополнительный урожай','Чай из одного плода','Двойная заварка','Эликсир даёт 5 ✧','Улучшения за полцены','Больше места для урожая · +1','Автополив','Возвращает семена']
 const jobs=['Разносит письма','Заводит часы','Ухаживает за могилами','Ткёт полотно','Звонит к вечерне','Оценивает монеты','Собирает травы','Рисует карту','Прививает яблони','Зажигает фонари']
 const places=['Восточное крыло','Ферма','Поселение','Ночной рынок','Часовня','Кладбище','Грибной лес','Оранжерея','Антикварная лавка','Сад за зеркалом','Мельничный ручей','Колодец желаний','Площадь затмения','Северная застава']
 const lives=[
 ['червяк-почтальон','Сортирую письма по запаху. Одно пахнет домом, которого нет.','Конверт пророс! Теперь у меня есть адрес.'],
 ['улитка-часовщица','Чиню часы по ночам. Днём они слишком торопятся.','Слышишь? Вернулась пропавшая минута.'],
 ['жук-могильщик','Копаю только в перчатках. Здесь спит моя первая скрипка.','Корни подхватили мелодию.'],
 ['паучиха-ткачиха','Мой станок ловит сны. Вчера попался кошмар в горошек.','Из него вышла славная скатерть.'],
 ['летучая мышь, звонарь','Когда звонит колокол, я вижу мамино лицо.','Сегодня она улыбнулась.'],
 ['ворон-антиквар','Я помню цену всего, кроме собственного имени.','На обороте написано «Корвин». Это я!'],
 ['жаба-травница','Варю отвар от икоты. Пока икает только котёл.','Тишина! Какое странное лекарство.'],
 ['мышь-картограф','На карте дыра. Клянусь, это работа моли помельче.','Проведи пальцем. Здесь есть тропа.'],
 ['гусеница-садовница','Мне снится полёт. Я боюсь высоты даже на лестнице.','Начну с нижней ветки.'],
 ['мотылёк-смотритель','Я зажигаю погасшие звёзды. Последняя боится темноты.','Теперь ей есть с кем светить.']]
 const homes=[2,2,5,3,4,8,6,3,7,9]
 const cache={},pending={},bounds={}
 let target=null,previous=0,active=false,place=0,room=0,tab=0,cat=0,pick=null,edit=null,angle=0,msg='',W,H,px=0,py=-2,turn=0,filter=0,npc=0
 const ui=document.createElement('div');ui.id='hollow';ui.hidden=true;document.body.append(ui)
 const gate=document.createElement('button');gate.id='portal7';gate.innerHTML='♜<br>Мир';nav.append(gate)
 const now=()=>Date.now(),day=()=>Math.floor(now()/86400000),season=()=>Math.floor(day()/7)%4,weather=()=>['Туман','Дождь','Ясно','Ветер'][day()%4]
 const count=id=>h.bag[id]||0,add=(id,n=1)=>{h.bag[id]=count(id)+n;if(n>0)h.seen[id]=1}
 const pay=n=>{if(s.coins<n){msg='Нужно ещё '+(n-s.coins)+' ☽';return false}s.coins-=n;return true}
 const built=i=>h.built[at(3,i).id],has=i=>count(at(4,i).id)
 function install(id,parts){
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
 for(let p of parts)for(let j=0;j<p.pos.length;j++){let v=p.pos[j],l=j%3;lo[l]=Math.min(lo[l],v);hi[l]=Math.max(hi[l],v)}
 let size=hi.map((v,j)=>v-lo[j]),scale=id.startsWith('G')?Math.min(1,3.8/Math.max(...size)):1
 for(let p of parts)p.pos=p.pos.map((v,j)=>(v-(j%3===1?lo[1]:(hi[j%3]+lo[j%3])/2))*scale)
 bounds[id]=size.map(v=>v*scale);g.addMesh('hollow-'+id,parts);cache[id]=parts
 }
 async function ensure(id){
 if(cache[id])return
 if(pending[id])return pending[id]
 const a=lookup[id]
 if(a.k)return install(id,model(a.k,a.i))
 pending[id]=fetch('gothic/'+id+'.glb').then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}).then(b=>install(id,g.loadGLB(new Uint8Array(b)))).catch(()=>{msg='Ошибка загрузки '+id;delete pending[id];if(active&&pick===id){pick=null;render()}})
 return pending[id]
 }
 // Reuse a single mesh for each finish.
 function panel(id,w,height,d,color){
 if(cache[id])return
 let p=EstateModels.mesh('E03')[0],pos=p.pos.map((v,j)=>[w,height,d][j%3]*Math.sign(v-(Math.max(...p.pos.filter((_,l)=>l%3===j%3))+Math.min(...p.pos.filter((_,l)=>l%3===j%3)))/2)/2)
 install(id,[{...p,pos,surface:id==="ground"?13:id.startsWith("floor")?11:id.startsWith("wall")?12:1,color:[...color,1]}])
 }
 install('glow',model(1,10).filter(p=>p.surface===9))
 const finishes=[[.19,.095,.105],[.055,.15,.15],[.16,.11,.21]]
 finishes.forEach((c,j)=>{panel('floor'+j,13,.16,10,c);panel('wall'+j,13,3.8,.24,c)})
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
 const paths=[],obstacles=[]
 let seed=3789
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function prop(id,x,y,rotation=0,radius=0){
  paths.push([id,x,y,rotation])
  if(radius)obstacles.push([x,y,radius])
 }
 const silhouettes={
  2:['Дом','A01','Дом'],3:['A11','A05','A11'],4:['A07','A02','A12'],5:['A14','A03','A08'],
  6:['Тис','P04','Терновник'],7:['P15','B01','P17'],8:['A04','Дом','A13'],9:['A15','G25','A15'],
  10:['P18','B03','A10'],11:['A06','B02','A06'],12:['A08','A05','A08'],13:['A04','A12','A04']
 }
 for(const id of districts){
  let [x,y]=centers[id]
  silhouettes[id].forEach((v,j)=>prop(v,x+[-4.5,2.25,5.65][j],y+4.8,0,v==='Дом'?1.9:1.04))
  for(let s of [-1,1]){
   prop('Светильник',x+s*4.6,y+1.6,0,.4)
   if(s===1)prop('Алтарь',x+3.45,y-3.15,0,.55)
   for(let j=0;j<5;j++){
    const species=id===5?1:id===9?2:id===10?3:Math.floor(random()*4)
    prop(names[species],x+s*(6.35+random()*1.98),y+(j<2?3+j*2.7:-2.7-(j-2)*2.1),random()*360,.53)
   }
   for(let j=0;j<9;j++){
    const a=x+s*(1.9+random()*5.4),b=y-(2+random()*5.2)
    if(Math.hypot(a-x-3.45,b-y+3.15)>1)prop(id===6?'P0'+(1+j%5):j%3?'Вереск':id===5?'A14':'P08',a,b,random()*100)
   }
   for(let j=0;j<2;j++)prop(id===5?'A07':'A06',x+s*(2.5+2*j),y-6.7)
  }
 }
 const keys=new Set()
 let pause=null,cx=0,cy=0,meeting=-1,goal=null,marks=[],zoom=1,markers,journey=2
 const clamp=(v,l,r)=>Math.max(l,Math.min(r,v))
 const here=()=>place>=2&&!pick&&!edit
 function resident(i,t){
  if(pause?.i===i&&(goal?.i===i||meeting===i))return pause.position
  const [x,y]=centers[homes[i]],side=[1,7].includes(i)?1:-1
  const phase=t/7600+i*1.17
  return [x+side*(2.25+.84*Math.cos(phase)),y+.16+1.08*Math.sin(phase*1.24),.12+(i===4||i===9?.82:0)+.07*Math.sin(t/205+i)]
 }
 function walkTo(x,y,intent=null){
  target=[clamp(x,-26,44),clamp(y,-23,23)]
  goal=intent
  turn=Math.atan2(target[0]-px,py-target[1])*180/Math.PI
 }
 function approach(i){
  if(homes[i]!==place||locked(place))return
  const position=resident(i,performance.now()),[x,y]=position
  pause={i,position}
  walkTo(x+(x<px?1.42:-1.42),y-.44,{i})
  msg='Идём к '+['Эдгару','Агате','Мортису','Арахне','Весперу','Корвину','Флоре','Пипу','Ирис','Люмену'][i]
 }
 function explore(t,dt){
  const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  const dy=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  if(dx||dy)walkTo(px+dx,py+dy)

  if(!target)return
  let [x,y]=target,d=Math.hypot(x-px,y-py),step=Math.min(.76,dt*.0068)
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
   target=null
   if(goal?.i!=null){
    const i=goal.i,[x,y]=resident(i,t)
    if(Math.hypot(px-x,py-y)<1.9){
     npc=meeting=i;tab=3;keys.clear();h.seen[at(6,i).id]=1
     if(!h.friends[i])h.friends[i]=1
     msg='';save();render()
    }else{msg='Обойдите препятствие';render()}
   }else if(goal?.find&&Math.hypot(px-goal.x,py-goal.y)<1.5)action('find')
   goal=null
  }
 }
 function street(show,actor,t,focus,w,y,backdrop){
  W=Math.max(5.1,6.1*w/y)/zoom;H=W*y/w
  cx=px;cy=py+1.15
  focus(W,H,cx,cy,true)
  marks=[]
  const inView=(x,z)=>Math.abs(x-cx)<W+2.6&&Math.abs(z-cy)<H/.72+6
  backdrop(['paths',cx,cy,W,H,!!cache.G25].join('/'),()=>{
  show('ground',cx,cy,-.18)
  for(const [id,x,z,r] of paths){
   if(!inView(x,z))continue
   if((names.slice(0,4).includes(id)||id==='Дом'||id==='A04')&&Math.abs(x-px)<1.86&&z<py&&z>py-5)continue
   show(id,x,z,0,r)
  }
  })
  for(const id of districts){
   const [x,z]=centers[id]
   if(!inView(x,z))continue
   if(h.lights[id])show('glow',x+3.45,z-3.15,2.16)
   if(h.found[id]!==day()){
    show('Искра',x+3.45,z-3.15,2.24+.16*Math.sin(t/350))
    if(place===id)marks.push(['loot',x+3.45,z-3.15,2.72,id>=10&&!h.lights[id]?'✧ Зажечь':'✧ Находка'])
   }
   for(let j=0;j<8;j++)show('Искра',x+5*Math.sin(j*13+t/6700),z+3*Math.cos(j*11+t/8100),.74+.61*Math.sin(j+t/800))
  }
  for(let i=0;i<homes.length;i++){
   let [x,z,up]=resident(i,t)
   if(!inView(x,z)||locked(homes[i]))continue
   show('Тень',x,z,.014)
   show(at(6,i).id,x,z,up,18*Math.sin(t/770+i))
   if(homes[i]===place)marks.push(['meet'+i,x,z,up+2.32,at(6,i).name+' · '+(h.friends[i]?'♡':'!')])
  }
  show('Тень',px,py,.012)
  actor({x:px,y:py,z:target?.09*Math.abs(Math.sin(t/120)):0,rot:turn})
  if(tab!==-1||!markers)return
  const rect=canvas.getBoundingClientRect()
  for(let j=0;j<3;j++){
   let el=markers.children[j],p=marks[j]
   if(!el)continue
   if(!p){el.hidden=true;continue}
   let [key,x,z,h,label]=p,left=(.5+(x-cx)/(2*W))*rect.width,top=(.5-((z-cy)*.72+h*.694)/(2*H))*rect.height
   el.hidden=left<20||left>rect.width-20||top<52||top>rect.height-18
   if(el.dataset.h!==key){el.dataset.h=key;el.textContent=label}
   el.style.transform='translate('+left+'px,'+top+'px) translate(-50%,-50%)'
  }
 }

 panel('ground',110,.16,110,[.05,.05,.08])
 names.forEach((id,i)=>install(id,model(8,i)))
 if(typeof window.addEventListener==='function'){
  window.addEventListener('keydown',e=>{
   if(!active)return
   if(e.key==='Escape'){action(tab===-1?'exit':'back');return}
   if(tab!==-1||!here())return
   if(/^(Key[WASD]|Arrow(Up|Left|Right|Down))$/.test(e.code)){keys.add(e.code);e.preventDefault()}
   if(e.code==='KeyE'&&!e.repeat){
    let nearby=marks.map(([key,x,y])=>[key,Math.hypot(px-x,py-y)]).sort((a,b)=>a[1]-b[1])[0]
    if(nearby)action(nearby[0])
   }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>keys.clear())
 }
 function frame(draw,actor,w,y,t,focus,backdrop=(_,paint)=>paint()){
 W=w;H=y
 if(here()&&tab===-1)explore(t,t-previous)
 else if(target&&!here()){
 const [x,z]=target,d=Math.hypot(x-px,z-py),step=Math.min(.28,(t-previous)*.005)
 if(d<=step){px=x;py=z;target=null}
 else{px+=(x-px)*step/d;py+=(z-py)*step/d}
 }
 previous=t
 function show(id,x,z,up=0,r=0){if(!cache[id]){ensure(id);return}draw('hollow-'+id,x,z,up,r)}
 if(pick&&!edit){if(cache[pick]){focus(Math.max(...bounds[pick]),bounds[pick][1]);show(pick,0,0,0,angle+t/52)}else ensure(pick);return}
 if(here()){street(show,actor,t,focus,w,y,backdrop);return}
 show('floor'+(place?1:style().floor),0,0,-.17)
 if(!place){
 show('wall'+style().wall,0,5)
 for(let j=-6;j<=6;j+=2)show('trim',j,4.81)
 for(let a of h.rooms[room]){
 show(a.id,a.x,a.y,a.up,a.rot)
 if(a.on&&bounds[a.id])show('glow',a.x,a.y,a.up+bounds[a.id][1])
 }
 }else if(place===1){
 h.plots.forEach((p,j)=>{let x=j%4*2.35-3.52,z=1.6-Math.floor(j/4)*2.21;show('soil',x,z);if(p)show(p.id,x,z,p.until<=now()?.18:0)})
 let buildings=Object.keys(h.built)
 if(buildings.length)show(buildings[h.barn||0]||buildings[0],0,4)
 if(buildings.length>1)show(buildings[((h.barn||0)+1)%buildings.length],4,4)
 if(buildings.length>2)show(buildings[((h.barn||0)+2)%buildings.length],-4,4)
 }
 actor({x:px,y:py,z:target?.09*Math.abs(Math.sin(t/120)):0,rot:turn})
 }
 function open(){
 if(!g.gl){alert('Для Восточного крыла нужен WebGL 2');return}
 if(dialog.open)dialog.close()
 navigate(journey);msg=h.guided?'':'Коснитесь жителя для встречи · Нажмите на тропу, чтобы идти';h.guided=true;active=true;ui.hidden=false;document.body.classList.add('roaming');window.hollowFrame=frame;render()
 }
 gate.onclick=open
 const button=(a,n,d=false,on=false)=>'<button data-h="'+a+'" '+(d?'disabled':'')+' class="'+(on?'lit':'')+'">'+n+'</button>'
 const tabs=['Карта','Дом','Сад','Тропы','Лавка','Альбом','Оракул']
 const rarity=['Обычный','Редкий','Чудесный']
 function portrait(id){
 return '<canvas class="model-card" width="180" height="180" data-model="'+id+'" title="Потяните, чтобы повернуть" style="--still:url(icons/'+id+'.webp)"></canvas>'
 }
 function render(){
 let body='',b=button,a=lookup[pick],list=group(cat),scene=h.rooms[room]
 if(tab===-1)body=''
 else if(edit)body='Коснитесь пола для установки · '+lookup[edit.id].name+' '+b('spin','↻ '+edit.rot+'°')+b('cancel','Отмена')
 else if(tab===0)body='<div class="atlas">'+districts.map(j=>b('go'+j,places[j]+(locked(j)?' · '+(j-6)+' ✧':h.found[j]===day()?' ✓':'')+'<small>'+(j>=10?(h.lights[j]?'✦ Горит':'◇ Алтарь'):'' )+homes.map((v,i)=>v===j?at(6,i).name:'').filter(Boolean).join(' · ')+'</small>',false,j===place)).join('')+'</div><small>Зажгите четыре южных алтаря · '+Object.keys(h.lights).length+'/4 · Награда — Небесный компас. <br>Касание или WASD — идти · Нажмите на жителя для встречи.</small>'
 else if(tab===1)body=h.rooms.map((_,j)=>b('room'+j,'Зал '+(j+1),false,j===room)).join('')+b('expand','Крыло · '+h.rooms.length*100+' ☽')+b('floor','Пол · 5 ☽')+b('wall','Обои · 5 ☽')+b('store','Из инвентаря')+'<small>Выберите предмет в зале</small>'+scene.map((p,j)=>lookup[p.id].name+b('move'+j,'Перенести')+b('take'+j,'Убрать')+b('use'+j,'Использовать')).join('<br>')
 else if(tab===2)body=farm(b)
 else if(tab===3){
 let i=npc,daily=g.dailyOrder?.(i),l=lives[i],f=h.friends[i]||0,gift=at(2,i),name=at(6,i).name
 body='<div class="conversation"><b>'+name+' · '+l[0]+' ♡ '+(f+(h.affection[i]||0)+(daily?.friendship||0))+'</b><small>'+jobs[i]+'</small>«'+l[f>=2?2:1]+'»<div>'+b('gift','Подарить · '+gift.name+' × '+count(gift.id),!count(gift.id))+b('order',f===1?'Передать урожай · '+h.stock+'/2':f===2?'Передать чай · '+h.tea+'/1':'Награда · '+at(7,i).name,f>=3)+(daily?b('daily',daily.label,!daily.ready):'')+b('back','До встречи')+'</div></div>'
 }else{
 const draw=tab===6
 body='<nav>'+groups.map((n,j)=>b('cat'+j,n,draw&&j===6,j===cat)).join('')+'</nav>'
 if(draw)body+=b('wish','✧ Вызвать · 20 ☽')+' 70% / 25% / 5% · чудесный на 10-й · повтор +2 ✧ · '+h.pity+'/10<small>'+h.history.map(id=>lookup[id].name).join(' · ')+'</small>'
 if(tab===5)body+=b('filter',['Все','В сумке','Не найдено'][filter])+' '+items.filter(v=>h.seen[v.id]).length+' / 150 '
 if(a){
 let can=[0,1,4,5,7].includes(a.k)
 body+='<b>'+a.name+'</b> · '+rarity[a.tier]+' · '+(bounds[pick]?.map(x=>x.toFixed(1)).join(' × ')||'…')+' · '+count(pick)+' шт. '
 body+=b('turn','↻')
 if(a.k===3)body+=functions[a.i]+' '
 if(a.k===2)body+='Сезон · '+['весна','лето','осень','зима'][a.i%4]+' · '+(32+a.i*5)+' с '
 if(a.k===4)body+='Ускоряет рост на 3% · '
 if(a.k===6)body+=lives[a.i][0]
 if(a.k!==6)body+=b('buy',a.k===3&&built(a.i)?'Построено':a.price+' ☽',a.k===3&&built(a.i))
 if(can&&count(pick))body+=b('place','В зал')
 if(a.k===2&&count(pick))body+=b('plant','Посадить')
 body+=b('cancel','Закрыть')
 }
 body+='<div class="tray">'+list.filter(v=>tab!==5||!filter||(filter===1?count(v.id):!h.seen[v.id])).map(v=>b('item'+v.id,portrait(v.id)+v.id+' '+['◇','✦','♛'][v.tier]+'<br>'+v.name+'<br>'+(v.k===6?places[homes[v.i]]:v.price+' ☽ · ×'+count(v.id)),false,v===a)).join('')+'</div>'
 }
 const scroll=ui.querySelector('.tray')?.scrollLeft||0
 const roaming=tab===-1
 const icons=['✥','⌂','❧','♧','♜','◇','✦']
 const toolbar=tabs.map((n,j)=>j===3?'':b('tab'+j,'<i>'+icons[j]+'</i>'+n,false,j===tab)).join('')
 ui.className=roaming?'walking':tab===3?'speaking':tab===0?'mapping':''
 ui.innerHTML='<header><b>☾ '+places[place]+'</b><span>'+s.coins+' ☽ · '+m.dust+' ✧</span>'+b('exit','К приюту')+'</header><output>'+msg+'</output>'+
 (roaming?'<div class="markers"><button hidden></button><button hidden></button><button hidden></button></div><aside>'+b('closer','＋')+b('farther','−')+'</aside>':'')+
 '<section>'+(tab===3?'':'<nav>'+(!roaming?b('back','‹ Тропы'):'')+toolbar+'</nav>')+body+'</section>'
 markers=roaming?ui.querySelector('.markers'):null
 window.ModelCards?.mount(ui,async id=>{await ensure(id);return cache[id]})
 if(ui.querySelector('.tray'))ui.querySelector('.tray').scrollLeft=scroll
 }
 function farm(b){
 return ['Весна','Лето','Осень','Зима'][season()]+' · '+weather()+' · Урожай '+h.stock+' · Чай '+h.tea+' · Мёд '+h.honey+' · Компост '+h.feed+'<br>'+h.plots.map((p,j)=>b('plot'+j,p?lookup[p.id].name+' · '+(now()>=p.until?'Собрать':(p.wet?'':'Полить · ')+Math.ceil((p.until-now())/1000)+' с'):'＋ Семена')).join('')+'<br>'+
 b('land','Грядка · 30 ☽',h.plots.length>=12)+b('upgrade','Инструменты '+h.level+' · '+(built(11)?25:50)+' ☽',h.level>=4)+b('feed','Компост · 1 урожай')+b('tea','Чай · 2 урожая')+b('elixir','Алхимия · чай + мёд')+b('sell','Урожай · +12 ☽')+b('trade','Чай · +32 ☽')+b('build','Постройки')+(Object.keys(h.built).length?b('barn','Осмотреть · '+lookup[Object.keys(h.built)[h.barn||0]].name):'')+b('craft','Свеча · 2 мёда + 1 чай')+'<small>Выберите грядку для полива или сбора. Компост вносится при посеве. Улей даёт мёд при сборе.</small>'
 }
 function navigate(j){
 if(locked(j)){if(m.dust<j-6){msg='Нужно '+(j-6)+' ✧';return}m.dust-=j-6;h.visits[j]=1}
 keys.clear();goal=target=null;meeting=-1;place=j;px=0;py=-2;tab=j===0?1:j===1?2:-1
 if(j>=2){journey=j;[px,py]=centers[j];py-=2}
 }
 function award(a){
 if(a.k===3){h.built[a.id]=true;h.seen[a.id]=1}
 else add(a.id)
 }
 function select(id){
 pick=id;ensure(id).then(()=>{if(active&&pick===id)render()})
 }
 function action(v){
 let n=Number(v.match(/\d+$/)?.[0]),k=v.replace(/\d+$/,''),a=lookup[pick],scene=h.rooms[room]
 msg=''
 if(k==='exit'){keys.clear();active=false;document.body.classList.remove('roaming');ui.hidden=true;window.hollowFrame=null;g.invalidate();edit=pick=null;return}
 if(k==='back'){keys.clear();goal=target=edit=pick=null;meeting=-1;if(place<2)navigate(journey);else tab=-1}
 if(k==='closer'||k==='farther')zoom=clamp(zoom+(k==='closer'?.18:-.18),.64,1.54)
 if(k==='meet'&&tab===-1)approach(n)
 if(k==='loot'&&tab===-1){const [x,y]=centers[place];walkTo(x+3.45,y-3.98,{find:true,x:x+3.45,y:y-3.15})}
 if(k==='tab'){if(n===3)return;keys.clear();goal=target=edit=pick=null;meeting=-1;tab=n;if(n===1||n===2)navigate(n-1);if(n===6&&cat===6)cat=7}
 if(k==='go')navigate(n)
 if(k==='room')room=n
 if(k==='expand'&&pay(h.rooms.length*100)){room=h.rooms.length;h.rooms.push([])}
 if(['floor','wall'].includes(k)&&pay(5))style()[k]=(style()[k]+1)%3
 if(k==='store'){tab=5;filter=1;cat=1}
 if(k==='filter')filter=(filter+1)%3
 if(k==='cat'){cat=n;pick=null}
 if(v.startsWith('item'))select(v.slice(4))
 if(k==='cancel')edit=pick=null
 if(k==='buy'&&pay(a.price)){award(a);msg=a.name+' · приобретено'}
 if(k==='place'||k==='move'){
 navigate(0);edit=k==='place'?{id:pick,rot:0,index:-1}:{...scene[n],index:n};pick=null;ensure(edit.id)
 }
 if(k==='turn')angle+=90
 if(k==='barn')h.barn=((h.barn||0)+1)%Object.keys(h.built).length
 if(k==='spin')edit.rot=(edit.rot+90)%360
 if(k==='take')add(scene.splice(n,1)[0].id)
 if(k==='use'){let p=scene[n];px=p.x;py=p.y-1;g.react('joy');target=null;let v=lookup[p.id]
 if(v.k===0&&v.i<6||['G17','G18','G19'].includes(p.id)){g.adjust('energy',12);msg='Моль отдохнула · +12 энергии'}
 else if(['G20','G21','G22','G23','G24','G28','D11','D12'].includes(p.id)){p.on=!p.on;msg=p.on?'Тёплый свет':'Свет погас'}
 else if(p.id==='G14'){action('exit');g.openCloset();return}
 else {g.adjust('mood',3);msg='Моль любуется · '+v.name}}
 if(k==='find'){
 if(h.found[place]===day())msg='Здесь тихо до завтра'
 else{h.found[place]=day();let rare=Math.random()<.12;m.dust+=rare?3:1;s.coins+=8;msg=rare?'Звездопад · +3 ✧':'В щели мерцает пыль · +1 ✧';if(place===9)add(at(7,19).id)
 if(place>=10&&!h.lights[place]){
  h.lights[place]=true;msg=verses[place-10]
  if(Object.keys(h.lights).length===4){add('C05');s.coins+=60;msg='Четыре огня · Небесный компас и 60 ☽'}
 }}
 }
 if(k==='wish'&&pay(20)){
 let r=Math.random(),tier=h.pity>=9||r<.05?2:r<.3?1:0,pool=group(cat).filter(v=>v.tier===tier),v=pool[Math.floor(Math.random()*pool.length)]
 h.pity=tier===2?0:h.pity+1;h.history.unshift(v.id);h.history.length=Math.min(12,h.history.length)
 msg='✦ '+v.name
 if(h.seen[v.id]){m.dust+=2;msg+=' · повтор +2 ✧'}else award(v)
 select(v.id)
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
 if(h[resource]>=cost){h[resource]-=cost;h.friends[i]++;s.coins+=40;msg='Спасибо! +40 ☽';if(f===2){add(at(7,i).id);msg+=' · '+at(7,i).name}}
 else msg='Не хватает припасов'}
 }
 if(k==='craft'){
 if(h.honey>=2&&h.tea){h.honey-=2;h.tea--;add('D11');msg='Подсвечник добавлен в сумку'}
 else msg='Нужны мёд и чай'
 }
 if(k==='build'){cat=3;tab=4}
 if(k==='plot'){
 let p=h.plots[n]
 if(!p){tab=4;cat=2}
 else if(now()>=p.until){
 let i=lookup[p.id].i
 h.stock+=2+Number(i>=10)+Number(i<5&&built(5)||false)+Number(!!built(12))
 if(built(3))h.honey++;if(built(7)&&Math.random()<.35)h.stock++
 if(built(14)||i>=15)add(p.id)
 h.plots[n]=null;msg='Урожай в кладовой'
 }else if(!p.wet){p.wet=true;p.until=now()+(p.until-now())*(built(1)||has(6)?.28:.55)}
 }
 if(k==='plant'){
 let j=h.plots.indexOf(null)
 if(j<0)msg='Нет свободной земли'
 else{
 let wet=built(13)||weather()==='Дождь',duration=(32+a.i*5)*(h.feed?.55:1)*(wet?.6:1)*(built(0)||a.i%4===season()?.65:1)/(1+.18*h.level+.03*group(4).filter(t=>count(t.id)).length)
 if(h.feed)h.feed--
 add(pick,-1);h.plots[j]={id:pick,wet:!!wet,until:now()+duration*1000};pick=null;navigate(1)
 }}
 if(k==='land'&&h.plots.length<12&&pay(30))h.plots.push(null)
 if(k==='upgrade'&&h.level<4&&pay(built(11)?25:50))h.level++
 const recipe={feed:['stock',1,'feed',built(4)?4:2],tea:['stock',built(8)?1:2,'tea',built(9)?2:1],sell:['stock',1,'coins',12+(built(6)?5:0)],trade:['tea',1,'coins',32+(built(2)?8:0)]}[k]
 if(recipe){let [key,cost,dest,num]=recipe;if(h[key]>=cost){h[key]-=cost;(dest==='coins'?s:h)[dest]+=num}else msg='Не хватает припасов'}
 if(k==='elixir'){if(h.tea&&h.honey){h.tea--;h.honey--;m.dust+=built(10)?5:3}else msg='Нужны чай и мёд'}
 save();render()
 }
 ui.onclick=e=>{let b=e.target.closest('button');if(b)action(b.dataset.h)}
 function extent(p){let [w,,d]=bounds[p.id];return p.rot%180?[d,w]:[w,d]}
 function layer(id){return ['D01','D02'].includes(id)?1:['D03','D04','D05'].includes(id)?2:0}
 function tap(e){
 if(!active)return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.type!=='pointerdown'||!W||pick)return
 let r=canvas.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*2-1)*W,y=(1-(e.clientY-r.top)/r.height*2)*H/.72+1.3
 if(edit){
 let scene=h.rooms[room],id=edit.id,L=layer(id)
 if(!bounds[id]||scene.some(p=>!bounds[p.id]))return
 let [w,d]=extent(edit)
 if(L===2)y=4.5-d/2
 if(Math.abs(x)+w/2>6.5||Math.abs(y)+d/2>5||scene.some((p,j)=>{let [a,b]=extent(p);return j!==edit.index&&layer(p.id)===L&&Math.abs(p.x-x)<(a+w)/2&&Math.abs(p.y-y)<(b+d)/2}))msg='Нет места · выберите другую точку'
 else{
 let p={id,x,y,rot:edit.rot,up:L===2?1:L?0:.14}
 if(edit.index<0){scene.push(p);add(id,-1)}else scene[edit.index]=p
 edit=null;msg='На месте';save()
 }
 }else{
 if(here()){
  if(tab!==-1){action('back');return}
  x+=cx;y+=cy-1.3
  const touch=marks.find(([key,a,b,h])=>Math.hypot(x-a,y-b-(h-1.36)*.964)<1.43)
  if(touch){action(touch[0]);return}
  msg='';walkTo(x,y)
 }
 else if(Math.abs(x)<6&&Math.abs(y)<4.8){turn=Math.atan2(x-px,py-y)*180/Math.PI;target=[x,y]}
 }
 render()
 }
 for(let type of ['pointerdown','pointermove','pointerup','click'])canvas.addEventListener(type,tap,true)
 setInterval(()=>{if(active&&tab===2&&!edit){let y=ui.querySelector('section').scrollTop;render();ui.querySelector('section').scrollTop=y}},1000)
}
