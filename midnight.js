/* Midnight Hollow — original 3D engine integration. All purchases use earned game currency. */
window.Midnight={install(g){
 const {state:s,L,owned,values,save,adjust,react,stop,travel,startJob,furniture,pull,updateUI}=g;
 const $=id=>document.getElementById(id);
 const date=()=>new Date().toLocaleDateString('sv-SE');
 const fresh={version:1,dust:3,xp:0,seeds:{turnip:8,moon:3,shade:0},crops:{moon:0,shade:0},seed:'turnip',counts:{},daily:{},day:date(),claimed:{},dailyClaimed:{},discovered:['turnip'],decor:['original'],activeDecor:'original',eventAt:0,careAt:{},seen:false};
 const m=s.midnight??={};for(const [k,v] of Object.entries(fresh))m[k]??=v;
 const crops={turnip:{name:'Сумеречная репа',icon:'◉',time:18,price:3,sell:8},moon:{name:'Лунный цветок',icon:'✿',time:33,price:7,sell:15},shade:{name:'Тенегриб',icon:'♟',time:55,price:12,sell:26}};
 const furnitureStyles={original:{name:'Меланхолия',rot:-24,price:0},reading:{name:'Уголок для чтения',rot:15,price:20},window:{name:'Кресло к свету',rot:45,price:25}};
 m.furnitureStyles??=['original'];m.furnitureStyle??='original';
 const decor={original:{name:'Старый дом',icon:'☾',effect:''},violet:{name:'Сумеречная лампа',icon:'✧',price:35,effect:'inset 0 0 80px 10px #8768ad60'},amber:{name:'Тёплый фонарь',icon:'☼',price:45,effect:'inset 0 0 100px 15px #e6a75955'},silver:{name:'Лунное окно',icon:'❋',price:60,effect:'inset 0 0 90px 20px #c2cce35c'}};
 const clothingPrice={Common:14,Rare:32,Epic:65,Legendary:120};
 const names={pet:'Погладить',tickle:'Пощекотать',feed:'Покормить',sleep:'Уложить спать',wash:'Искупать',play:'Поиграть',dress:'Переодеть'};
 const story=[
  ['homecoming','Дом под луной','Посети дом','home',1,20,1,'В доме нашлась записка: «Не выключай фонарь. Он помнит дорогу».'],
  ['garden','Первые ростки','Посади 3 растения','plant',3,35,1,'Сад проснулся. Земля тихо светится в темноте.'],
  ['rain','Капля за каплей','Полей 2 грядки','water',2,25,1,'Старая лейка явно знает больше, чем показывает.'],
  ['harvest','Первый урожай','Собери 4 растения','harvest',4,45,2,'Из земли торчит носок. Моль торжественно делает вид, что так и задумано.'],
  ['friend','Доверие','Погладь Моль 3 раза','pet',3,30,1,'Моль впервые заснула рядом с тобой без тревоги.'],
  ['style','Ночная мода','Надень образ','dress',1,30,1,'Из шкафа выпала квитанция за хранение чужих носков.'],
  ['treasure','Фонарь зовёт','Открой 2 сундука','draw',2,50,2,'Внутри старой коробки карта. На ней — ещё не открытые улицы.'],
  ['merchant','Торговый путь','Продай 3 растения','sell',3,40,1,'На рынке принимают репу, но не философские аргументы.'],
  ['collector','Ночные сокровища','Собери 12 предметов одежды','collection',12,75,3,'Фонарь мерцает. Где-то за воротами кто-то стучит.']
 ];
 const daily=[
  ['dailycare','Забота','Выполни 3 действия ухода','care',3,20,1],
  ['dailyfarm','Ночной садовник','Собери 3 растения','harvest',3,25,1],
  ['dailylove','Пушистый друг','Поиграй или погладь 2 раза','social',2,20,0],
  ['dailytrade','Хорошая сделка','Продай 2 растения','sell',2,18,0]
 ];
 const secret=[['sock','Носочный заговор','Найди странный носок','sock',1,40,2,'Моль не признаётся, откуда носок.'],['expand','Поместье','Расширь сад на 3 участка','expand',3,35,1,'Лощина становится больше.'],['rich','Коллекционер','Открой 5 сундуков','draw',5,50,2,'Коробка внутри коробки. Классика.']];
 let panel='',toastTimer;
 const dialog=document.createElement('dialog');dialog.id='mh-panel';dialog.innerHTML='<div class="mh-head"><h2 id="mh-heading"></h2><button aria-label="Закрыть" id="mh-close">×</button></div><div id="mh-feedback" role="status"></div><div id="mh-content"></div>';document.body.append(dialog);
 $('mh-close').onclick=()=>dialog.close();
 const nav=document.createElement('nav');nav.id='mh-nav';nav.setAttribute('aria-label','Разделы игры');nav.innerHTML=[['home','⌂','Дом'],['yard','✿','Ферма'],['care','♡','Моль'],['shop','◇','Лавка'],['quests','☷','Задания'],['collection','✧','Альбом']].map(([id,icon,label])=>'<button data-nav="'+id+'"><span class="symbol">'+icon+'</span>'+label+'</button>').join('');$('app').append(nav);
 const wallet=document.createElement('div');wallet.id='mh-wallet';$('bag').before(wallet);
 const toast=document.createElement('div');toast.id='mh-toast';toast.setAttribute('role','status');$('stage').append(toast);
 const visit=document.createElement('div');visit.id='mh-visit';visit.innerHTML='<button data-go="care">♡ Уход</button><button data-go="farm">✿ Семена</button>';$('stage').append(visit);
 const atmosphere=document.createElement('div');atmosphere.id='mh-atmosphere';Object.assign(atmosphere.style,{position:'absolute',inset:'0',pointerEvents:'none'});$('stage').insertBefore(atmosphere,$('weather'));
 function say(t){$('mh-feedback').textContent=t;toast.textContent=t;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2800)}
 function dayReset(){if(m.day!==date()){m.day=date();m.daily={};m.dailyClaimed={};save()}}
 function xp(n){const before=Math.floor(m.xp/100);m.xp+=n;if(Math.floor(m.xp/100)>before){s.coins+=25;m.dust++;say('Новый уровень! +25 ☽ · +1 ✧')}}
 function event(k,n=1){dayReset();m.counts[k]=(m.counts[k]||0)+n;m.daily[k]=(m.daily[k]||0)+n;if(['pet','tickle','feed','sleep','wash','play','dress'].includes(k)){m.counts.care=(m.counts.care||0)+n;m.daily.care=(m.daily.care||0)+n;adjust('bond',1)}if(['pet','tickle','play'].includes(k)){m.daily.social=(m.daily.social||0)+n;m.counts.social=(m.counts.social||0)+n}xp(4*n);save();refresh()}
 window.midnightEvent=event;
 function refresh(){dayReset();wallet.innerHTML='<span>Ур. <b>'+(1+Math.floor(m.xp/100))+'</b></span><span>☽ <b>'+s.coins+'</b></span><span>✧ <b>'+m.dust+'</b></span>';atmosphere.style.boxShadow=g.where()?decor[m.activeDecor]?.effect||'':'';visit.querySelector('[data-go=farm]').hidden=g.where();nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.nav===(g.where()?'home':'yard')))}
 function cash(cost){if(s.coins<cost){say('Не хватает лунных монет');return false}s.coins-=cost;return true}
 const amount=k=>k==='turnip'?s.harvest:m.crops[k]||0;
 function addCrop(k,n){if(k==='turnip')s.harvest+=n;else m.crops[k]=(m.crops[k]||0)+n}
 window.midnightFarm=(act,p)=>{
  if(act==='expand'){if(!cash(12))return false;event('expand');say('Новая грядка · −12 ☽');return true}
  if(act==='plant'){const k=m.seed;if(!m.seeds[k]){say('Семена закончились. Загляни в лавку.');return false}m.seeds[k]--;p.crop=k;p.watered=false;p.until=Date.now()+crops[k].time*1000;event('plant');say('Посажено: '+crops[k].name);return true}
  if(act==='water'){if(p.watered){say('Грядка уже полита');return false}p.watered=true;p.until=Math.max(Date.now()+700,p.until-7000);event('water');say('Полив ускорил рост на 7 сек.');return true}
  if(act==='harvest'){const k=crops[p.crop]?p.crop:'turnip';addCrop(k,1);s.coins+=5;if(!m.discovered.includes(k))m.discovered.push(k);event('harvest');delete p.crop;delete p.watered;say(crops[k].name+' +1 · +5 ☽');return true}
 };
 function card(icon,title,desc,buttons='',img=''){return '<article class="mh-card">'+(img?'<img src="'+img+'" alt="">':'<div class="mh-icon">'+icon+'</div>')+'<b>'+title+'</b><small>'+desc+'</small>'+buttons+'</article>'}
 function btn(action,label,disabled=false){return '<button data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
 const grid=x=>'<div class="mh-grid">'+x.join('')+'</div>';
 const title=t=>'<div class="mh-section">'+t+'</div>';
 function quest(q,isDaily=false){const [id,label,desc,k,target,reward,dust,lore]=q,progress=k==='collection'?owned.length:(isDaily?m.daily:m.counts)[k]||0,claimed=(isDaily?m.dailyClaimed:m.claimed)[id];return '<article class="mh-card"><div class="mh-line"><b>'+label+'</b><span class="mh-chip">'+Math.min(progress,target)+' / '+target+'</span></div><small>'+desc+'</small><div class="mh-progress"><i style="width:'+Math.min(100,100*progress/target)+'%"></i></div><small>'+reward+' ☽ · '+dust+' ✧'+(claimed&&lore?' · '+lore:'')+'</small>'+btn('claim:'+id,claimed?'Получено':progress>=target?'Забрать награду':'В процессе',claimed||progress<target)+'</article>'}
 function view(name){panel=name;let body='',heading='';
  if(name==='care'){heading='Моль';body='<small>Доверие '+Math.round(values.bond)+'% · Уход и игры укрепляют связь. Для мебели Моль сама подойдёт к предмету.</small>'+grid(Object.entries(names).map(([k,v])=>card(({pet:'♡',tickle:'✦',feed:'◉',sleep:'☾',wash:'♒',play:'♢',dress:'♛'})[k],v,({pet:'+ настроение и доверие',tickle:'+ настроение · немного энергии',feed:'−1 репа · +35 сытость',sleep:'Восстановление энергии в доме',wash:'Гигиена в ванной',play:'Игра восстанавливает настроение',dress:'30 вещей и сохранённые образы'})[k],btn('care:'+k,v,k==='feed'&&!s.harvest))))}
  if(name==='farm'){heading='Сад сумерек';body='<small>Выбери культуру, затем коснись грядки и нажми «Посадить». Полив ускоряет рост один раз. В текущем 3D-прототипе культуры используют общую модель ростков.</small>'+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'Семена: '+m.seeds[k]+' · '+v.time+' сек. · урожай '+amount(k),btn('seed:'+k,m.seed===k?'Выбрано':'Выбрать',m.seed===k))))+btn('go:shop','Купить семена')}
  if(name==='shop'){heading='Ночная лавка';body='<small>☽ '+s.coins+' лунных монет · ✧ '+m.dust+' звёздной пыли. Только игровая валюта.</small>'+title('Семена и урожай')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'В запасе: '+m.seeds[k]+' · урожай: '+amount(k),btn('buy:'+k,'3 семени · '+v.price*3+' ☽',s.coins<v.price*3)+btn('sell:'+k,'Продать · +'+v.sell+' ☽',!amount(k)))))+title('Уход')+grid([card('◉','Корзина репы','3 порции еды',btn('food','Купить · 15 ☽',s.coins<15)),card('✧','Обмен пыли','1 пыль → 25 монет',btn('exchange','Обменять',m.dust<1))])+title('Обстановка дома')+grid(Object.entries(decor).map(([k,v])=>card(v.icon,v.name,'Атмосферное освещение комнаты',btn('decor:'+k,m.activeDecor===k?'Установлено':m.decor.includes(k)?'Установить':v.price+' ☽',m.activeDecor===k||(!m.decor.includes(k)&&s.coins<v.price)))))+title('Перестановка мебели')+grid(Object.entries(furnitureStyles).map(([k,v])=>card('♜',v.name,'Вариант разворота существующего 3D-кресла',btn('furniture:'+k,m.furnitureStyle===k?'Установлено':m.furnitureStyles.includes(k)?'Установить':v.price+' ☽',m.furnitureStyle===k||(!m.furnitureStyles.includes(k)&&s.coins<v.price)))))+title('Одежда на заказ')+grid(L.collection.filter(i=>!owned.includes(i.id)).slice(0,6).map(i=>card('♛',i.name,i.rarity,btn('clothes:'+i.id,'Купить · '+(clothingPrice[i.rarity]||30)+' ☽',s.coins<(clothingPrice[i.rarity]||30)),i.image)))+title('Сундук фонаря')+card('✦','Случайная одежда','10 ☽ · обычные 55%, редкие 30%, эпические 12%, легендарные 3%. Повтор возвращает 5 ☽.',btn('draw','Открыть сундук',s.coins<10))}
  if(name==='quests'){heading='Дневник лощины';body='<small>Новый уровень каждые 100 XP · '+m.xp%100+'/100 до следующего.</small><div class="mh-progress"><i style="width:'+m.xp%100+'%"></i></div>'+title('История фонаря')+story.map(q=>quest(q)).join('')+title('Ежедневные · '+m.day)+daily.map(q=>quest(q,true)).join('')+title('Тайны и достижения')+secret.map(q=>quest(q)).join('')}
  if(name==='collection'){heading='Альбом находок';body='<small>Одежда '+owned.length+'/30 · растения '+m.discovered.length+'/3</small>'+title('Растения')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,m.discovered.includes(k)?v.name:'Неизвестный вид',m.discovered.includes(k)?'Найдено · в запасе '+amount(k):'Вырасти и собери растение')))+title('Одежда')+grid(L.collection.map(i=>card('✧',i.name,i.rarity+' · '+(owned.includes(i.id)?'В коллекции':'Не открыто'),'',i.image)))+btn('care:dress','Открыть гардероб')}
  if(name==='night'){heading='Фонарь у ворот';body=card('☾','Ночные находки','Раз в две минуты фонарь приносит случайный подарок из лощины.',btn('event','Осмотреть фонарь',Date.now()-m.eventAt<120000))+title('Легенда')+'<p>На окраине забытого городка, где солнце почти никогда не восходит, Моль унаследовала старый дом и сад. Фонарь у ворот хранит память о тех, кто когда-то здесь жил. Восстанови сад, собери коллекцию и открой историю лощины.</p>'}
  $('mh-heading').textContent=heading;$('mh-content').innerHTML=body;
  if(!dialog.open){$('mh-feedback').textContent='';dialog.showModal();}
 }
 function care(k){if(g.busy()){say('Подожди, Моль занята переходом');return}
  if(['pet','tickle','play'].includes(k)){const now=Date.now();if(now-(m.careAt[k]||0)<6000){say('Моли нужна небольшая пауза');return}m.careAt[k]=now;stop();adjust('mood',k==='pet'?12:18);adjust('bond',k==='pet'?4:2);if(k!=='pet')adjust('energy',-5);react(k==='tickle'?'surprise':'joy');event(k);dialog.close();say(k==='tickle'?'Моль возмущённо фыркает!':'Моль довольна ♡');return}
  if(k==='feed'){if(!s.harvest){say('Нет репы');return}if(!g.where()){s.harvest--;adjust('food',35);stop();react('eat');event('feed');dialog.close();say('Моль перекусила');return}}
  if(!g.where()){dialog.close();travel();say('Моль идёт домой. Повтори действие в комнате.');return}
  dialog.close();const item=furniture().find(x=>x.id===({sleep:'bed',wash:'bath',feed:'table',dress:'wardrobe'})[k]);if(item)startJob(item);
 }
 function act(a){const [kind,k]=a.split(':');if(kind==='go'){view(k);return}if(kind==='care'){care(k);return}if(kind==='seed'){m.seed=k;dialog.close();say('Выбрано: '+crops[k].name)}if(kind==='buy'&&cash(crops[k].price*3)){m.seeds[k]+=3;say('Семена куплены')}if(kind==='sell'&&amount(k)>0){addCrop(k,-1);s.coins+=crops[k].sell;event('sell');say('Урожай продан')}
  if(kind==='food'&&cash(15)){s.harvest+=3;say('Репа +3')}if(kind==='exchange'&&m.dust>=1){m.dust--;s.coins+=25}
  if(kind==='decor'){if(!m.decor.includes(k)){if(!cash(decor[k].price))return;m.decor.push(k)}m.activeDecor=k;say('Освещение установлено')}
  if(kind==='furniture'){if(!m.furnitureStyles.includes(k)){if(!cash(furnitureStyles[k].price))return;m.furnitureStyles.push(k)}const chair=s.furniture.find(x=>x.id==='chair');if(chair){chair.rot=furnitureStyles[k].rot;m.furnitureStyle=k;g.invalidate?.();say('Кресло переставлено')}}
  if(kind==='clothes'){const item=L.collection.find(i=>i.id===k);if(item&&!owned.includes(k)&&cash(clothingPrice[item.rarity]||30)){owned.push(k);event('clothes');say(item.name+' добавлено в коллекцию')}}
  if(kind==='draw'){const r=pull();if(r){say(r.item.name+(r.duplicate?' · повтор, +5 ☽ возврат':' · новая вещь'))}}
  if(kind==='claim'){const q=[...story,...daily,...secret].find(q=>q[0]===k);if(!q)return;const d=daily.includes(q),claims=d?m.dailyClaimed:m.claimed,progress=q[3]==='collection'?owned.length:(d?m.daily:m.counts)[q[3]]||0;if(!claims[k]&&progress>=q[4]){claims[k]=true;s.coins+=q[5];m.dust+=q[6];xp(15);say('Награда получена!')}}
  if(kind==='event'&&Date.now()-m.eventAt>=120000){m.eventAt=Date.now();const r=Math.random();if(r<.33){m.seeds.moon+=3;say('Фонарь принёс три семени')}else if(r<.66){s.coins+=20;say('Найдено 20 монет')}else{m.dust++;event('sock');say('Найден подозрительный носок и пыль!')}}
  save();refresh();if(dialog.open)view(panel);
 }
 dialog.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(a)act(a)});
 nav.onclick=e=>{const k=e.target.closest('[data-nav]')?.dataset.nav;if(!k)return;if(k==='yard'||k==='home'){if(g.where()!==(k==='home'))travel();else if(k==='yard')view('farm');else view('care')}else view(k)};
 visit.onclick=e=>{const k=e.target.closest('[data-go]')?.dataset.go;if(k)view(k)};
 const night=document.createElement('button');night.textContent='☾ Фонарь';night.onclick=()=>view('night');visit.append(night);
 $('bag').onclick=()=>view('collection');
 const cover=document.createElement('dialog');cover.id='mh-cover';cover.innerHTML='<img class="cover-art" src="midnight-cover.jpg" alt="Моль у фонаря в Полуночной лощине"><div class="moon">☾</div><small>MOTH STUDIO</small><h2>MOTH</h2><h3>MIDNIGHT HOLLOW</h3><p>Маленькая моль в большом тёмном мире.</p><p>Дом, забытый сад и фонарь, который помнит дорогу. Вырасти свой ночной мир — и узнай, что скрывается за воротами.</p><button id="mh-start">'+(m.seen?'Продолжить':'Начать историю')+'</button><button id="mh-lore">О лощине</button>';document.body.append(cover);
 $('mh-start').onclick=()=>{m.seen=true;cover.close();save();g.focus();say('Добро пожаловать в Полуночную лощину')};$('mh-lore').onclick=()=>{cover.close();view('night')};
 if(!m.seen){g.focus();cover.showModal();}
 const coverButton=document.createElement('button');coverButton.textContent='☾';coverButton.setAttribute('aria-label','Главный экран');coverButton.onclick=()=>cover.showModal();$('bag').before(coverButton);
 // Give the native plot footer relevant crop information without changing its 3D geometry.
 setInterval(()=>{refresh();const id=g.selected(),p=id&&s.plots[id];if(!g.where()&&p){const k=crops[p.crop]?p.crop:'turnip';const small=$('detail').querySelector('small');if(small&&!g.busy()){if(p.state==='empty')small.textContent='Семена: '+crops[m.seed].name+' × '+m.seeds[m.seed];if(p.state==='locked')small.textContent='Новая грядка · 12 ☽';if(p.state==='growing'&&p.watered)$('action').disabled=true;if(p.state==='ready')small.textContent=crops[k].name+' · собрать урожай'}}},250);
 values.bond??=50;save();refresh();
 window.midnightTest={state:()=>JSON.parse(JSON.stringify(s)),open:view};
}};
