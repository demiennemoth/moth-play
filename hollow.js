window.Hollow=function(g,m,nav,dialog){
 const {items,groups,model}=Atelier,{state:s,canvas,save}=g
 const $=id=>document.getElementById(id),lookup=Object.fromEntries(items.map(a=>[a.id,a]))
 const group=k=>items.filter(a=>a.k===k),at=(k,i)=>group(k)[i]
 const h=m.hollow??={rooms:[[]],bag:{D01:1,D06:1,P01:3,P06:2},seen:{D01:1,D06:1,P01:1,P06:1},plots:[null,null,null,null],friends:{},built:{},found:{},level:0,feed:0,stock:0,tea:0,honey:0,wood:0,history:[],pity:0,style:{},visits:{}}
 h.affection??={}
 const functions=['Все сезоны','Ускоренный полив','Чай дороже на 8 ☽','Мёд при сборе','Двойной компост','Ещё один гриб','Урожай дороже на 5 ☽','35% на дополнительный урожай','Чай из одного плода','Двойная заварка','Эликсир даёт 5 ✧','Улучшения за полцены','Больше места для урожая · +1','Автополив','Возвращает семена']
 const jobs=['Разносит письма','Заводит часы','Ухаживает за могилами','Ткёт полотно','Звонит к вечерне','Оценивает монеты','Собирает травы','Рисует карту','Прививает яблони','Зажигает фонари']
 const places=['Восточное крыло','Ферма','Поселение','Ночной рынок','Часовня','Кладбище','Грибной лес','Оранжерея','Антикварная лавка','Сад за зеркалом']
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
 const homes=[2,2,5,3,4,8,6,3,7,9],landmarks=[[],[],[0,12,14],[10,8,10],[6,1,11],[13,2,7],[8,9,12],[11,4,5],[8,3,10],[6,14,4]]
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
 install(id,[{...p,pos,surface:id.startsWith("floor")?11:id.startsWith("wall")?12:1,color:[...color,1]}])
 }
 install('glow',model(1,10).filter(p=>p.surface===9))
 const finishes=[[.19,.095,.105],[.055,.15,.15],[.16,.11,.21]]
 finishes.forEach((c,j)=>{panel('floor'+j,13,.16,10,c);panel('wall'+j,13,3.8,.24,c)})
 panel('soil',2,.16,1.72,[.21,.11,.06]);panel('trim',.14,3.91,.34,[.54,.32,.13])
 const style=()=>h.style[room]??={wall:1,floor:0}
 const locals=()=>homes.map((v,i)=>i).filter(i=>homes[i]===place)
 const shift=()=>new Date().getHours()<12
 const path=(j,t)=>[(j?3:-3)+1.5*Math.sin(t/2400+j),-.7+Math.cos(t/2200+j)+(shift()?.46:0)]
 function frame(draw,actor,w,y,t,focus){
 W=w;H=y
 if(target){
 const [x,z]=target,d=Math.hypot(x-px,z-py),step=Math.min(.28,(t-previous)*.005)
 if(d<=step){px=x;py=z;target=null}
 else{px+=(x-px)*step/d;py+=(z-py)*step/d}
 }
 previous=t
 function show(id,x,z,up=0,r=0){if(!cache[id]){ensure(id);return}draw('hollow-'+id,x,z,up,r)}
 if(pick&&!edit){if(cache[pick]){focus(Math.max(...bounds[pick]),bounds[pick][1]);show(pick,0,0,0,angle+t/52)}else ensure(pick);return}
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
 }else{
 for(let j of [-1,1]){
 show('P20',j*5.7,-2);show('P16',j*5.9,1.3);show('A09',j*4.9,-3.6)
 for(let l=-1;l<=1;l++)show('A06',j*(4+l*1.94),-4.6)
 }
 landmarks[place].forEach((v,j)=>show(at(5,v).id,j*4-4,3))
 if(place===6||place===9)for(let j=0;j<7;j++)show(at(2,[15,2,0,19,3,17,4][j]).id,j*1.83-5.5,1.5)
 locals().forEach((i,j)=>{let [x,z]=path(j,t);show(at(6,i).id,x,z,.06+.09*Math.sin(t/222+i)+(i===4||i===9?.82:0),24*Math.sin(t/680))})
 }
 actor({x:px,y:py,z:target?.09*Math.abs(Math.sin(t/120)):0,rot:turn})
 }
 function open(){
 if(!g.gl){alert('Для Восточного крыла нужен WebGL 2');return}
 if(dialog.open)dialog.close()
 active=true;ui.hidden=false;document.body.classList.add('roaming');window.hollowFrame=frame;render()
 }
 gate.onclick=open
 const button=(a,n,d=false,on=false)=>'<button data-h="'+a+'" '+(d?'disabled':'')+' class="'+(on?'lit':'')+'">'+n+'</button>'
 const tabs=['Карта','Дом','Сад','Соседи','Лавка','Альбом','Оракул']
 const rarity=['Обычный','Редкий','Чудесный']
 function portrait(id){
 return '<canvas class="model-card" width="180" height="180" data-model="'+id+'" title="Потяните, чтобы повернуть" style="--still:url(icons/'+id+'.webp)"></canvas>'
 }
 function render(){
 let body='',b=button,a=lookup[pick],list=group(cat),scene=h.rooms[room]
 if(edit)body='Коснитесь пола для установки · '+lookup[edit.id].name+' '+b('spin','↻ '+edit.rot+'°')+b('cancel','Отмена')
 else if(tab===0)body=places.map((n,j)=>b('go'+j,n+(j>=7&&!h.visits[j]?' ✧ '+(j-6):''),false,j===place)).join('')+'<small>Коснитесь земли, чтобы идти. Находки обновляются каждый день.</small>'+b('find','Исследовать')
 else if(tab===1)body=h.rooms.map((_,j)=>b('room'+j,'Зал '+(j+1),false,j===room)).join('')+b('expand','Крыло · '+h.rooms.length*100+' ☽')+b('floor','Пол · 5 ☽')+b('wall','Обои · 5 ☽')+b('store','Из инвентаря')+'<small>Выберите предмет в зале</small>'+scene.map((p,j)=>lookup[p.id].name+b('move'+j,'Перенести')+b('take'+j,'Убрать')+b('use'+j,'Использовать')).join('<br>')
 else if(tab===2)body=farm(b)
 else if(tab===3){
 let i=npc,l=lives[i],f=h.friends[i]||0,gift=at(2,i),name=at(6,i).name
 body='<nav>'+lives.map((_,j)=>b('npc'+j,portrait(at(6,j).id)+at(6,j).name,false,i===j)).join('')+'</nav><b>'+name+' · '+l[0]+' ♡ '+(f+(h.affection[i]||0))+'</b> · '+places[homes[i]]+' · '+(shift()?jobs[i]:'Вечерняя прогулка')+'<br>«'+l[f>=2?2:1]+'»<br>'+b('visit','Навестить')+b('talk','Поговорить')+b('gift','Подарок · '+gift.name+' × '+count(gift.id))+b('order',f===0?'Познакомиться':f===1?'Заказ · урожай × 2':f===2?'Заказ · чай':'Дружба · '+at(7,i).name,f>=3)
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
 ui.innerHTML='<header><b>☾ '+places[place]+'</b><span>'+s.coins+' ☽ · '+m.dust+' ✧</span>'+b('exit','Вернуться')+'</header><output>'+msg+'</output><section><nav>'+tabs.map((n,j)=>b('tab'+j,n,false,j===tab)).join('')+'</nav>'+body+'</section>'
 window.ModelCards?.mount(ui,async id=>{await ensure(id);return cache[id]})
 if(ui.querySelector('.tray'))ui.querySelector('.tray').scrollLeft=scroll
 }
 function farm(b){
 return ['Весна','Лето','Осень','Зима'][season()]+' · '+weather()+' · Урожай '+h.stock+' · Чай '+h.tea+' · Мёд '+h.honey+' · Компост '+h.feed+'<br>'+h.plots.map((p,j)=>b('plot'+j,p?lookup[p.id].name+' · '+(now()>=p.until?'Собрать':(p.wet?'':'Полить · ')+Math.ceil((p.until-now())/1000)+' с'):'＋ Семена')).join('')+'<br>'+
 b('land','Грядка · 30 ☽',h.plots.length>=12)+b('upgrade','Инструменты '+h.level+' · '+(built(11)?25:50)+' ☽',h.level>=4)+b('feed','Компост · 1 урожай')+b('tea','Чай · 2 урожая')+b('elixir','Алхимия · чай + мёд')+b('sell','Урожай · +12 ☽')+b('trade','Чай · +32 ☽')+b('build','Постройки')+(Object.keys(h.built).length?b('barn','Осмотреть · '+lookup[Object.keys(h.built)[h.barn||0]].name):'')+b('craft','Свеча · 2 мёда + 1 чай')+'<small>Выберите грядку для полива или сбора. Компост вносится при посеве. Улей даёт мёд при сборе.</small>'
 }
 function navigate(j){
 if(j>=7&&!h.visits[j]){if(m.dust<j-6){msg='Нужно '+(j-6)+' ✧';return}m.dust-=j-6;h.visits[j]=1}
 target=null;place=j;px=0;py=-2;tab=j===0?1:j===1?2:j===3||j===8?4:0
 if(j===8)cat=7
 locals().forEach(i=>h.seen[at(6,i).id]=1)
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
 if(k==='exit'){active=false;document.body.classList.remove('roaming');ui.hidden=true;window.hollowFrame=null;g.invalidate();edit=pick=null;return}
 if(k==='tab'){edit=pick=null;tab=n;if(n===1||n===2)navigate(n-1);if(n===6&&cat===6)cat=7}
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
 else{h.found[place]=day();let rare=Math.random()<.12;m.dust+=rare?3:1;s.coins+=8;msg=rare?'Звездопад · +3 ✧':'В щели мерцает пыль · +1 ✧';if(place===9)add(at(7,19).id)}
 }
 if(k==='wish'&&pay(20)){
 let r=Math.random(),tier=h.pity>=9||r<.05?2:r<.3?1:0,pool=group(cat).filter(v=>v.tier===tier),v=pool[Math.floor(Math.random()*pool.length)]
 h.pity=tier===2?0:h.pity+1;h.history.unshift(v.id);h.history.length=Math.min(12,h.history.length)
 msg='✦ '+v.name
 if(h.seen[v.id]){m.dust+=2;msg+=' · повтор +2 ✧'}else award(v)
 select(v.id)
 }
 if(k==='npc')npc=n
 if(k==='visit'){navigate(homes[npc]);tab=3}
 if(['talk','gift','order'].includes(k)){
 let i=npc,f=h.friends[i]||0,id=at(2,i).id
 if(place!==homes[i])msg='Сначала навестите жителя'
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
 let j=locals().findIndex((i,j)=>{let [a,b]=path(j,performance.now());return Math.hypot(x-a,y-b-.7)<1.36})
 if(j>=0){npc=locals()[j];tab=3}
 else if(Math.abs(x)<6&&Math.abs(y)<4.8){turn=Math.atan2(x-px,py-y)*180/Math.PI;target=[x,y]}
 }
 render()
 }
 for(let type of ['pointerdown','pointermove','pointerup','click'])canvas.addEventListener(type,tap,true)
 setInterval(()=>{if(active&&tab===2&&!edit){let y=ui.querySelector('section').scrollTop;render();ui.querySelector('section').scrollTop=y}},1000)
}
