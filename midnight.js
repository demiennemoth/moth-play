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
 m.expansion??={compost:0,tea:0,orders:{},furnitureChest:0};
 const e=m.expansion;
 const neighbors=[['worm','Червяк Эдгар','Сосед, коллекционер земли и подозрительных носков.','turnip',3,45],['snail','Улитка Агата','Хранительница ночной оранжереи.','moon',2,55],['beetle','Жук Мортис','Антиквар, которому нужны грибы для чернил.','shade',2,80]];
 const layouts={reading:{name:'Читальный уголок',rot:15},window:{name:'Кресло к свету',rot:45},moon:{name:'Лунный салон',rot:0},shadow:{name:'Теневой салон',rot:-45}};
 e.layouts??=[];e.activeLayout??='';
 const interiors={velvet:{name:'Бархатная ночь',price:35,effect:'inset 0 0 100px 20px #57264b88'},moonstone:{name:'Лунный камень',price:55,effect:'inset 0 0 100px 15px #8ba9ce77'},amber:{name:'Янтарный вечер',price:45,effect:'inset 0 0 90px 15px #b87b3766'}};
 e.interiors??=[];e.interior??='';e.friendship??={};e.tools??=[];
 e.models??=[];const models=window.EstateModels;for(const id of e.models)if(models.catalog.some(v=>v[0]===id))g.addMesh(id,models.mesh(id));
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
 const paths={
 home:'M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7',
 yard:'M12 22V10M12 14C4 15 2 10 3 5c6 0 9 3 9 9Zm0-4c0-6 4-8 9-8 0 6-4 9-9 8ZM5 22h14',
 care:'M12 21 3.5 12.5C-2 6 6 1 12 8c6-7 14-2 8.5 4.5Z',
 shop:'M4 8h16l1 13H3L4 8ZM8 9V6a4 4 0 0 1 8 0v3',
 quests:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
 collection:'M3 5h8l1 2 1-2h8v15h-8l-1 1-1-1H3zM12 7v14',
 pet:'M12 21 3.5 12.5C-2 6 6 1 12 8c6-7 14-2 8.5 4.5Z',
 feed:'M6 3v7m-3-7v5a3 3 0 0 0 6 0V3M6 11v10M17 3c-3 3-4 7-4 11h5m0-11v18',
 sleep:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 wash:'M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13Z',
 play:'M7 8h10c3 0 5 3 5 7 0 3-3 4-5 1l-1-1H8l-1 1c-2 3-5 2-5-1 0-4 2-7 5-7Zm0 3v5m-2-2h4m8-1h.1m3 2h.1',
 dress:'M8 3 3 6l3 5 3-2v12h6V9l3 2 3-5-5-3c-2 3-6 3-8 0Z',
 tickle:'M12 2 14 9l8 3-8 3-2 7-2-7-8-3 8-3Z',
 seeds:'M4 20c0-8 6-13 16-16 0 10-5 16-13 16M4 20l10-10',
 lamp:'M9 3h6l2 4H7l2-4ZM6 7h12l2 14H4L6 7Zm6 4v6',
 plot:'M3 4h18v16H3zM3 12h18M12 4v16',
 bag:'M6 7h12l3 14H3L6 7ZM9 7 7 3h10l-2 4',
 help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 4h.1',
 focus:'M12 8v8m-4-4h8M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 top:'M3 7l9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4',
 star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'
 };
 const icon=k=>'<svg class="gi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.star)+'"/></svg>';
 const glyph={ '♡':'pet','✦':'star','◉':'feed','☾':'sleep','♒':'wash','♢':'play','♛':'dress','✿':'yard','♟':'seeds','♜':'home','✧':'star','☼':'lamp','❋':'star' };
 let panel='',toastTimer,pendingCare=null,activeTutorial=false,lastTarget=null;

 const dialog=document.createElement('dialog');dialog.id='mh-panel';dialog.innerHTML='<div class="mh-head"><h2 id="mh-heading"></h2><button aria-label="Закрыть" id="mh-close">×</button></div><div id="mh-feedback" role="status"></div><div id="mh-content"></div>';document.body.append(dialog);
 $('mh-close').onclick=()=>dialog.close();
 const nav=document.createElement('nav');nav.id='mh-nav';nav.setAttribute('aria-label','Разделы игры');nav.innerHTML=[['home','⌂','Дом'],['yard','✿','Ферма'],['care','♡','Моль'],['shop','◇','Лавка'],['quests','☷','Задания'],['collection','✧','Альбом']].map(([id,_,label])=>'<button data-nav="'+id+'">'+'<img alt="" src="engraving/'+({home:'home',yard:'garden',care:'moth',shop:'shop',quests:'journal',collection:'album'})[id]+'.png"><span>'+label+'</span></button>').join('');$('app').append(nav);
 const wallet=document.createElement('div');wallet.id='mh-wallet';$('bag').before(wallet);
 const toast=document.createElement('div');toast.id='mh-toast';toast.setAttribute('role','status');$('stage').append(toast);
 const visit=document.createElement('div');visit.id='mh-visit';visit.innerHTML='<button data-go="farm">'+icon('seeds')+'<span>Семена</span></button>';$('stage').append(visit);
 const atmosphere=document.createElement('div');atmosphere.id='mh-atmosphere';Object.assign(atmosphere.style,{position:'absolute',inset:'0',pointerEvents:'none'});$('stage').insertBefore(atmosphere,$('weather'));
 const quick=document.createElement('div');quick.id='gi-quick';quick.setAttribute('aria-label','Быстрые действия'); $('stage').append(quick);
 const guide=document.createElement('aside');guide.id='gi-guide';guide.hidden=true;guide.setAttribute('aria-label','Обучение');$('stage').append(guide);
 const helpButton=document.createElement('button');helpButton.id='gi-help';helpButton.innerHTML=icon('help');helpButton.setAttribute('aria-label','Повторить обучение');$('bag').before(helpButton);
 const steps=[
  {event:'pet',title:'Привет, Моль!',hint:'Нажми «Погладить» — это поднимет настроение и доверие.',target:'[data-quick="pet"]'},
  {event:'yard',title:'В ночной сад',hint:'Открой «Ферма» внизу экрана.',target:'[data-nav="yard"]'},
  {event:'plant',title:'Посади растение',hint:'Нажми «Грядка», дождись Моли и нажми «Посадить».',target:'[data-quick="plot"]'},
  {event:'water',title:'Полей ростки',hint:'Выбери растущую грядку, нажми «Полить». Один полив ускоряет рост.',target:'#action'},
  {event:'harvest',title:'Собери урожай',hint:'Дождись созревания, выбери грядку и нажми «Собрать».',target:'#action'},
  {event:'feed',title:'Время перекуса',hint:'Нажми «Кормить». Репа из урожая восстановит сытость.',target:'[data-quick="feed"]'},
  {event:'shop',title:'Ночная лавка',hint:'Открой «Лавка», чтобы увидеть семена, мебель и одежду.',target:'[data-nav="shop"]'},
  {event:'draw',title:'Первое сокровище',hint:'Открой сундук за 10 монет. Полученная вещь окажется в альбоме.',target:'[data-quick="draw"]'}
 ];
 m.tutorial??={step:0,done:false,rewarded:false};
 const tutorial=m.tutorial;
 function showGuide(){if(!activeTutorial||!guide)return;const t=steps[tutorial.step];if(!t){activeTutorial=false;guide.hidden=true;lastTarget?.classList.remove('gi-target');lastTarget=null;tutorial.done=true;if(!tutorial.rewarded&&!tutorial.skipped){tutorial.rewarded=true;s.coins+=20;say('Обучение завершено! +20 ☽')}else say('Обучение завершено');save();refresh();return}guide.hidden=false;
  guide.innerHTML='<div class="gi-guide-head"><span>Обучение · '+(tutorial.step+1)+'/'+steps.length+'</span><button data-guide="skip" aria-label="Закрыть обучение">×</button></div><b>'+t.title+'</b><p>'+t.hint+'</p><div class="gi-guide-bottom"><div class="gi-steps">'+steps.map((_,i)=>'<i class="'+(i<=tutorial.step?'lit':'')+'"></i>').join('')+'</div><button data-guide="next">Пропустить шаг</button></div>';
  markGuide();
 }
 function markGuide(){if(!activeTutorial)return;const t=steps[tutorial.step];if(!t)return;let target=t.target;
  if(['plant','water','harvest'].includes(t.event)){if(g.where())target='[data-nav="yard"]';else{const p=s.plots[g.selected()];const valid=p&&(t.event==='plant'?p.state==='empty':t.event==='water'?p.state==='growing'&&!p.watered:p.state==='ready');target=valid?'#action':'[data-quick="plot"]'}}
  if(t.event==='draw'&&dialog.open)target=panel==='chest'?'[data-act="draw"]':panel==='shop'?'[data-act="go:chest"]':'#mh-close';
  if(t.event==='draw'&&!dialog.open&&g.where())target='[data-nav="shop"]';
  const next=document.querySelector?.(target);if(next!==lastTarget){lastTarget?.classList.remove('gi-target');next?.classList.add('gi-target');lastTarget=next;}
  if(t.event==='yard'&&!g.where()&&tutorial.step===1)advance('yard');
 }
 function advance(k){if(!activeTutorial||steps[tutorial.step]?.event!==k)return;tutorial.step++;save();showGuide()}
 function startTutorial(restart=false){if(restart){tutorial.step=0;tutorial.done=false;tutorial.skipped=false;}activeTutorial=true;save();showGuide()}
 guide.onclick=e=>{const a=e.target.closest('[data-guide]')?.dataset.guide;if(a==='skip'){activeTutorial=false;tutorial.done=true;guide.hidden=true;lastTarget?.classList.remove('gi-target');lastTarget=null;save()}else if(a==='next'){tutorial.skipped=true;tutorial.step++;save();showGuide()}};
 helpButton.onclick=()=>{if(dialog.open)dialog.close();startTutorial(true)};
 function choosePlot(){if(g.where()){travel();return}if(g.busy())return;const t=activeTutorial?steps[tutorial.step]?.event:null;const preference=t==='plant'?['empty','locked']:t==='water'?['growing','empty']:t==='harvest'?['ready','growing']:['ready','empty','growing','locked'];const entry=preference.map(type=>Object.entries(s.plots).find(([,p])=>p.state===type&&!(t==='water'&&p.watered))).find(Boolean);if(entry)g.selectPlot?.(entry[0]);else say('Нет подходящей грядки')};
 let quickLocation=null;
 function quickRefresh(){const home=g.where();if(quickLocation!==home){quickLocation=home;const buttons=home?[['pet','pet','Погладить'],['feed','feed','Кормить'],['sleep','sleep','Спать'],['dress','dress','Одежда']]:[['plot','plot','Грядка'],['pet','pet','Погладить'],['feed','feed','Кормить'],['draw','star','Сундук']];quick.innerHTML=buttons.map(([k,i,label])=>'<button data-quick="'+k+'">'+icon(i)+'<span>'+label+'</span></button>').join('')}
  const p=quick.querySelector('[data-quick="feed"]');if(p){p.title=s.harvest?'Репа: '+s.harvest:'Нужна репа из сада';p.setAttribute('aria-label',p.title+' · кормить')};
 }
 quick.onclick=e=>{const k=e.target.closest('[data-quick]')?.dataset.quick;if(!k)return;if(k==='plot')choosePlot();else if(k==='draw')view('chest');else if(k==='feed'&&!s.harvest){view('farm');say('Собери репу в саду или купи её в лавке')}else care(k)};
 function reward(t){toast.classList.remove('gi-reward');void toast.offsetWidth;toast.classList.add('gi-reward');}
 function say(t){$('mh-feedback').textContent=t;toast.textContent=t;toast.classList.add('show');if(/награда|новый уровень|новая вещь|\+\d|обучение завершено/i.test(t))reward(t);clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2800)}
 function dayReset(){if(m.day!==date()){m.day=date();m.daily={};m.dailyClaimed={};save()}}
 function xp(n){const before=Math.floor(m.xp/100);m.xp+=n;if(Math.floor(m.xp/100)>before){s.coins+=25;m.dust++;say('Новый уровень! +25 ☽ · +1 ✧')}}
 function event(k,n=1){dayReset();m.counts[k]=(m.counts[k]||0)+n;m.daily[k]=(m.daily[k]||0)+n;if(['pet','tickle','feed','sleep','wash','play','dress'].includes(k)){m.counts.care=(m.counts.care||0)+n;m.daily.care=(m.daily.care||0)+n;adjust('bond',1)}if(['pet','tickle','play'].includes(k)){m.daily.social=(m.daily.social||0)+n;m.counts.social=(m.counts.social||0)+n}xp(4*n);save();refresh();advance(k)}
 window.midnightEvent=event;
 let walletStamp='';
 function refresh(){dayReset();quickRefresh();const stamp=[m.xp,s.coins,m.dust].join(':');if(stamp!==walletStamp){walletStamp=stamp;wallet.innerHTML='<span>Ур. <b>'+(1+Math.floor(m.xp/100))+'</b></span><span>☽ <b>'+s.coins+'</b></span><span>✧ <b>'+m.dust+'</b></span>';}atmosphere.style.boxShadow=g.where()?[decor[m.activeDecor]?.effect,interiors[e.interior]?.effect].filter(Boolean).join(','):'';visit.querySelector('[data-go=farm]').hidden=g.where();nav.querySelectorAll('button').forEach(b=>{const active=b.dataset.nav===(g.where()?'home':'yard');b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute?.('aria-current')})}
 function cash(cost){if(s.coins<cost){say('Не хватает лунных монет');return false}s.coins-=cost;return true}
 const amount=k=>k==='turnip'?s.harvest:m.crops[k]||0;
 function addCrop(k,n){if(k==='turnip')s.harvest+=n;else m.crops[k]=(m.crops[k]||0)+n}
 window.midnightFarm=(act,p)=>{
  if(act==='expand'){if(!cash(12))return false;event('expand');say('Новая грядка · −12 ☽');return true}
  if(act==='plant'){const k=m.seed;if(!m.seeds[k]){say('Семена закончились. Загляни в лавку.');return false}m.seeds[k]--;p.crop=k;p.watered=false;p.until=Date.now()+crops[k].time*1000;if(e.compost>0){e.compost--;p.until-=Math.min(10000,crops[k].time*500)}event('plant');say('Посажено: '+crops[k].name);return true}
  if(act==='water'){if(p.watered){say('Грядка уже полита');return false}p.watered=true;p.until=Math.max(Date.now()+700,p.until-(e.tools.includes('can')?11000:7000));event('water');say('Полив ускорил рост на '+(e.tools.includes('can')?11:7)+' сек.');return true}
  if(act==='harvest'){const k=crops[p.crop]?p.crop:'turnip';addCrop(k,1);s.coins+=5;if(!m.discovered.includes(k))m.discovered.push(k);event('harvest');delete p.crop;delete p.watered;say(crops[k].name+' +1 · +5 ☽');return true}
 };
 const glyphIcon=k=>icon(glyph[k]||'star');
 function card(icon,title,desc,buttons='',img=''){return '<article class="mh-card">'+(img?'<img src="'+img+'" alt="">':'<div class="mh-icon">'+glyphIcon(icon)+'</div>')+'<b>'+title+'</b><small>'+desc+'</small>'+buttons+'</article>'}
 function btn(action,label,disabled=false){return '<button data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
 const grid=x=>'<div class="mh-grid">'+x.join('')+'</div>';
 const title=t=>'<div class="mh-section">'+t+'</div>';
 function quest(q,isDaily=false){const [id,label,desc,k,target,reward,dust,lore]=q,progress=k==='collection'?owned.length:(isDaily?m.daily:m.counts)[k]||0,claimed=(isDaily?m.dailyClaimed:m.claimed)[id];return '<article class="mh-card"><div class="mh-line"><b>'+label+'</b><span class="mh-chip">'+Math.min(progress,target)+' / '+target+'</span></div><small>'+desc+'</small><div class="mh-progress"><i style="width:'+Math.min(100,100*progress/target)+'%"></i></div><small>'+reward+' ☽ · '+dust+' ✧'+(claimed&&lore?' · '+lore:'')+'</small>'+btn('claim:'+id,claimed?'Получено':progress>=target?'Забрать награду':'В процессе',claimed||progress<target)+'</article>'}
 function view(name){panel=name;let body='',heading='';
  if(name==='care'){heading='Моль';body='<small>Доверие '+Math.round(values.bond)+'% · Уход и игры укрепляют связь. Для мебели Моль сама подойдёт к предмету.</small>'+grid(Object.entries(names).map(([k,v])=>card(({pet:'♡',tickle:'✦',feed:'◉',sleep:'☾',wash:'♒',play:'♢',dress:'♛'})[k],v,({pet:'+ настроение и доверие',tickle:'+ настроение · немного энергии',feed:'−1 репа · +35 сытость',sleep:'Восстановление энергии в доме',wash:'Гигиена в ванной',play:'Игра восстанавливает настроение',dress:'30 вещей и сохранённые образы'})[k],btn('care:'+k,v,k==='feed'&&!s.harvest))))}
  if(name==='estate'){heading='Обустройство дома';body=btn('go:furnitureshop','Каталог 3D-мебели')+title('Расстановка мебели')+grid(furniture().map(item=>card('♜',item.name,'Поворот: '+Math.round(item.rot)+'°',btn('rotate:'+item.id,'↶ Повернуть')+btn('move:'+item.id+',-1,0','←')+btn('move:'+item.id+',1,0','→')+btn('move:'+item.id+',0,1','↑')+btn('move:'+item.id+',0,-1','↓')+btn('resetitem:'+item.id,'Вернуть исходное положение'))))+title('Атмосфера комнаты')+grid(Object.entries(interiors).map(([id,v])=>card('☾',v.name,'Цветное освещение комнаты',btn('interior:'+id,e.interior===id?'Установлено':e.interiors.includes(id)?'Установить':'Купить · '+v.price+' ☽',e.interior===id||(!e.interiors.includes(id)&&s.coins<v.price)))))+title('Интерьерные планы')+'<small>Коллекция вариантов расстановки существующего кресла. Новые модели мебели пока не включены.</small>'+grid(Object.entries(layouts).map(([id,v])=>card('♜',v.name,e.layouts.includes(id)?'Открыто':'Не открыто',btn('layout:'+id,e.activeLayout===id?'Установлено':'Установить',!e.layouts.includes(id)||e.activeLayout===id))))+card('✧','Сундук интерьерных планов','20 ☽ · случайный ещё не открытый план. Без повторов.',btn('layoutdraw','Открыть · 20 ☽',s.coins<20||e.layouts.length>=Object.keys(layouts).length))}
  if(name==='furnitureshop'){heading='Мебельная лавка';body=card('✧','Антикварный сундук','80 ☽ · случайная некупленная мебель. Без повторов.',btn('modeldraw','Открыть сундук',s.coins<80||models.catalog.every(v=>e.models.includes(v[0]))))+grid(models.catalog.map(([id,n,slot,price])=>card('♜','<canvas class="model-card" width="180" height="180" data-model="'+id+'" title="Потяните, чтобы повернуть"></canvas>'+n,'Заменяет предмет в комнате · '+price+' ☽',btn('model:'+id,s.furniture.find(x=>x.id===slot)?.asset===id?'Установлено':e.models.includes(id)?'Установить':'Купить · '+price+' ☽',s.furniture.find(x=>x.id===slot)?.asset===id||(!e.models.includes(id)&&s.coins<price)))))+btn('go:estate','Вернуться к дому')}
  if(name==='neighbors'){if(g.gl){document.getElementById('portal7').click();return}
   heading='Соседи лощины';body='Для прогулок нужен WebGL 2.'}
  if(name==='workshop'){heading='Садовая мастерская';body=grid([card('✧','Серебряная лейка','Ускоряет рост при поливе ещё на 4 секунды.',btn('tool:can',e.tools.includes('can')?'Куплено':'Купить · 60 ☽',e.tools.includes('can')||s.coins<60)),card('✿','Компост','Из двух реп: удобрение для следующего посева. Запас: '+e.compost,btn('compost','Изготовить',amount('turnip')<2)),card('☾','Лунный чай','Один лунный цветок и одна репа. Восстанавливает 25 энергии. Запас: '+e.tea,btn('brew','Заварить',amount('moon')<1||amount('turnip')<1)+btn('drink','Угостить Моль',!e.tea)),card('✧','Соседи','Обмен урожая на монеты',btn('go:neighbors','Выйти на тропы'))])}
  if(name==='farm'){heading='Сад сумерек';body='<small>Выбери культуру, затем коснись грядки и нажми «Посадить». Полив ускоряет рост один раз. Заказы можно передать соседям при встрече.</small>'+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'Семена: '+m.seeds[k]+' · '+v.time+' сек. · урожай '+amount(k),btn('seed:'+k,m.seed===k?'Выбрано':'Выбрать',m.seed===k))))+btn('go:shop','Купить семена')+btn('go:workshop','Мастерская')+btn('go:neighbors','Соседи')}
  if(name==='chest'){heading='Сундук фонаря';body=card('✦','Случайная одежда','10 ☽ · обычные 55%, редкие 30%, эпические 12%, легендарные 3%. Повтор возвращает 5 ☽.',btn('draw','Открыть сундук · 10 ☽',s.coins<10))}
  if(name==='shop'){advance('shop');heading='Ночная лавка';body=btn('go:estate','Обустройство дома')+btn('go:workshop','Садовая мастерская')+btn('go:chest','✦ Сундук фонаря · 10 ☽')+'<small>☽ '+s.coins+' лунных монет · ✧ '+m.dust+' звёздной пыли. Только игровая валюта.</small>'+title('Семена и урожай')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'В запасе: '+m.seeds[k]+' · урожай: '+amount(k),btn('buy:'+k,'3 семени · '+v.price*3+' ☽',s.coins<v.price*3)+btn('sell:'+k,'Продать · +'+v.sell+' ☽',!amount(k)))))+title('Уход')+grid([card('◉','Корзина репы','3 порции еды',btn('food','Купить · 15 ☽',s.coins<15)),card('✧','Обмен пыли','1 пыль → 25 монет',btn('exchange','Обменять',m.dust<1))])+title('Обстановка дома')+grid(Object.entries(decor).map(([k,v])=>card(v.icon,v.name,'Атмосферное освещение комнаты',btn('decor:'+k,m.activeDecor===k?'Установлено':m.decor.includes(k)?'Установить':v.price+' ☽',m.activeDecor===k||(!m.decor.includes(k)&&s.coins<v.price)))))+title('Перестановка мебели')+grid(Object.entries(furnitureStyles).map(([k,v])=>card('♜',v.name,'Вариант разворота существующего 3D-кресла',btn('furniture:'+k,m.furnitureStyle===k?'Установлено':m.furnitureStyles.includes(k)?'Установить':v.price+' ☽',m.furnitureStyle===k||(!m.furnitureStyles.includes(k)&&s.coins<v.price)))))+title('Одежда на заказ')+grid(L.collection.filter(i=>!owned.includes(i.id)).slice(0,6).map(i=>card('♛',i.name,i.rarity,btn('clothes:'+i.id,'Купить · '+(clothingPrice[i.rarity]||30)+' ☽',s.coins<(clothingPrice[i.rarity]||30)),i.image)))+title('Сундук фонаря')+card('✦','Случайная одежда','10 ☽ · обычные 55%, редкие 30%, эпические 12%, легендарные 3%. Повтор возвращает 5 ☽.',btn('draw','Открыть сундук',s.coins<10))}
  if(name==='quests'){heading='Дневник лощины';body=btn('go:neighbors','Выйти к соседям')+'<small>Новый уровень каждые 100 XP · '+m.xp%100+'/100 до следующего.</small><div class="mh-progress"><i style="width:'+m.xp%100+'%"></i></div>'+title('История фонаря')+story.map(q=>quest(q)).join('')+title('Ежедневные · '+m.day)+daily.map(q=>quest(q,true)).join('')+title('Тайны и достижения')+secret.map(q=>quest(q)).join('')}
  if(name==='collection'){heading='Альбом находок';body=title('Мебель · '+e.models.length+'/'+models.catalog.length)+grid(models.catalog.map(([id,n])=>card('♜',e.models.includes(id)?n:'Неизвестный предмет',e.models.includes(id)?'В коллекции':'Не открыто')))+'<small>Одежда '+owned.length+'/30 · растения '+m.discovered.length+'/3</small>'+title('Растения')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,m.discovered.includes(k)?v.name:'Неизвестный вид',m.discovered.includes(k)?'Найдено · в запасе '+amount(k):'Вырасти и собери растение')))+title('Одежда')+grid(L.collection.map(i=>card('✧',i.name,i.rarity+' · '+(owned.includes(i.id)?'В коллекции':'Не открыто'),'',i.image)))+btn('care:dress','Открыть гардероб')}
  if(name==='demienne'){heading='Moth Demienne';body=Demienne.page(0)+btn('titlepage','К началу')}
  if(name==='night'){heading='Фонарь у ворот';body=card('☾','Ночные находки','Раз в две минуты фонарь приносит случайный подарок из лощины.',btn('event','Осмотреть фонарь',Date.now()-m.eventAt<120000))+title('Легенда')+'<p>На окраине забытого городка, где солнце почти никогда не восходит, Моль унаследовала старый дом и сад. Фонарь у ворот хранит память о тех, кто когда-то здесь жил. Восстанови сад, собери коллекцию и открой историю лощины.</p>'}
  dialog.setAttribute('data-book',name);$('mh-heading').textContent=heading;$('mh-content').innerHTML=body;
  window.ModelCards?.mount(dialog);if(!dialog.open){$('mh-feedback').textContent='';dialog.showModal();}markGuide();
 }
 function care(k){if(g.busy()){say('Подожди, Моль занята переходом');return}
  if(['pet','tickle','play'].includes(k)){const now=Date.now();if(now-(m.careAt[k]||0)<6000){say('Моли нужна небольшая пауза');return}m.careAt[k]=now;stop();adjust('mood',k==='pet'?12:18);adjust('bond',k==='pet'?4:2);if(k!=='pet')adjust('energy',-5);react(k==='tickle'?'surprise':'joy');event(k);dialog.close();say(k==='tickle'?'Моль возмущённо фыркает!':'Моль довольна ♡');return}
  if(k==='feed'){if(!s.harvest){say('Нет репы');return}if(!g.where()){s.harvest--;adjust('food',35);stop();react('eat');event('feed');dialog.close();say('Моль перекусила');return}}
  if(!g.where()){dialog.close();pendingCare=k;travel();say('Моль идёт домой для действия');return}
  dialog.close();const item=furniture().find(x=>x.id===({sleep:'bed',wash:'bath',feed:'table',dress:'wardrobe'})[k]);if(item)startJob(item);
 }
 function act(a){const [kind,k]=a.split(':');if(kind==='titlepage'){dialog.close();cover.showModal();return}if(kind==='go'){view(k);return}if(kind==='care'){care(k);return}if(kind==='seed'){m.seed=k;dialog.close();say('Выбрано: '+crops[k].name)}if(kind==='buy'&&cash(crops[k].price*3)){m.seeds[k]+=3;say('Семена куплены')}if(kind==='sell'&&amount(k)>0){addCrop(k,-1);s.coins+=crops[k].sell;event('sell');say('Урожай продан')}
  if(kind==='move'&&!g.busy()){const [id,dx,dy]=k.split(','),item=s.furniture.find(x=>x.id===id),shape=furniture().find(x=>x.id===id);if(item&&shape){const x=item.x+Number(dx)*.25,y=item.y+Number(dy)*.25;const [left,right,bottom,top]=L.home.bounds;const extent=p=>{const a=p.rot*Math.PI/180;return [Math.abs(Math.cos(a))*p.size[0]/2+Math.abs(Math.sin(a))*p.size[1]/2,Math.abs(Math.sin(a))*p.size[0]/2+Math.abs(Math.cos(a))*p.size[1]/2]};const [w,h]=extent(shape);const overlaps=furniture().some(p=>{if(p.id===id)return false;const [pw,ph]=extent(p);return Math.abs(x-p.x)<w+pw&&Math.abs(y-p.y)<h+ph});const exit=L.home.exit;if(x>=left&&x<=right&&y>=bottom&&y<=top&&!overlaps&&(Math.abs(x-exit.x)>w+.6||Math.abs(y-exit.y)>h+.6)){item.x=x;item.y=y;g.invalidate?.();say('Мебель перемещена')}else say('Здесь недостаточно места')}} 
  if(kind==='modeldraw'){const pool=models.catalog.filter(v=>!e.models.includes(v[0]));if(pool.length&&cash(80)){const v=pool[Math.floor(Math.random()*pool.length)];e.models.push(v[0]);g.addMesh(v[0],models.mesh(v[0]));say('Новая мебель: '+v[1])}}
  if(kind==='model'&&!g.busy()){const v=models.catalog.find(x=>x[0]===k);if(v){const [id,n,slot,price,w,d]=v,item=s.furniture.find(x=>x.id===slot);if(item){if(!e.models.includes(id)){if(!cash(price))return;e.models.push(id)}g.addMesh(id,models.mesh(id));Object.assign(item,{asset:id,size:[w,d],name:n});g.invalidate?.();say('Мебель установлена')}}}
  if(kind==='rotate'&&!g.busy()){const item=s.furniture.find(x=>x.id===k);if(item){item.rot=((item.rot||0)+15)%360;g.invalidate?.();say('Мебель повёрнута')}}
  if(kind==='resetitem'&&!g.busy()){const original=L.home.furniture.find(x=>x.id===k),item=s.furniture.find(x=>x.id===k);if(original&&item){Object.assign(item,{x:original.x,y:original.y,rot:original.rot,asset:original.asset,size:original.size,name:original.name});g.invalidate?.();say('Исходное положение восстановлено')}}
  if(kind==='interior'&&interiors[k]){if(!e.interiors.includes(k)){if(!cash(interiors[k].price))return;e.interiors.push(k)}e.interior=k;say('Атмосфера установлена')}
  if(kind==='layoutdraw'){const pool=Object.keys(layouts).filter(id=>!e.layouts.includes(id));if(pool.length&&cash(20)){const id=pool[Math.floor(Math.random()*pool.length)];e.layouts.push(id);say('Новый план: '+layouts[id].name)}}
  if(kind==='layout'&&e.layouts.includes(k)&&layouts[k]&&!g.busy()){const chair=s.furniture.find(x=>x.id==='chair');if(chair){chair.rot=layouts[k].rot;e.activeLayout=k;g.invalidate?.();say('План установлен')}}
  if(kind==='order'){const q=neighbors.find(x=>x[0]===k);if(q&&e.orders[k]!==date()&&amount(q[3])>=q[4]){addCrop(q[3],-q[4]);e.orders[k]=date();e.friendship[k]=(e.friendship[k]||0)+1;s.coins+=q[5]+Math.min(20,(e.friendship[k]-1)*2);event('neighbor');say('Заказ выполнен! +'+q[5]+' ☽')}}
  if(kind==='tool'&&k==='can'&&!e.tools.includes(k)&&cash(60)){e.tools.push(k);say('Серебряная лейка куплена')}
  if(kind==='compost'&&amount('turnip')>=2){addCrop('turnip',-2);e.compost++;say('Компост +1')}
  if(kind==='brew'&&amount('moon')>=1&&amount('turnip')>=1){addCrop('moon',-1);addCrop('turnip',-1);e.tea++;say('Лунный чай +1')}
  if(kind==='drink'&&e.tea>0){e.tea--;adjust('energy',25);say('Моль выпила чай')}
  if(kind==='food'&&cash(15)){s.harvest+=3;say('Репа +3')}if(kind==='exchange'&&m.dust>=1){m.dust--;s.coins+=25}
  if(kind==='decor'){if(!m.decor.includes(k)){if(!cash(decor[k].price))return;m.decor.push(k)}m.activeDecor=k;say('Освещение установлено')}
  if(kind==='furniture'){if(!m.furnitureStyles.includes(k)){if(!cash(furnitureStyles[k].price))return;m.furnitureStyles.push(k)}const chair=s.furniture.find(x=>x.id==='chair');if(chair){chair.rot=furnitureStyles[k].rot;m.furnitureStyle=k;g.invalidate?.();say('Кресло переставлено')}}
  if(kind==='clothes'){const item=L.collection.find(i=>i.id===k);if(item&&!owned.includes(k)&&cash(clothingPrice[item.rarity]||30)){owned.push(k);event('clothes');say(item.name+' добавлено в коллекцию')}}
  if(kind==='draw'){const r=pull();if(r){advance('draw');say(r.item.name+(r.duplicate?' · повтор, +5 ☽ возврат':' · новая вещь'))}}
  if(kind==='claim'){const q=[...story,...daily,...secret].find(q=>q[0]===k);if(!q)return;const d=daily.includes(q),claims=d?m.dailyClaimed:m.claimed,progress=q[3]==='collection'?owned.length:(d?m.daily:m.counts)[q[3]]||0;if(!claims[k]&&progress>=q[4]){claims[k]=true;s.coins+=q[5];m.dust+=q[6];xp(15);say('Награда получена!')}}
  if(kind==='event'&&Date.now()-m.eventAt>=120000){m.eventAt=Date.now();const r=Math.random();if(r<.33){m.seeds.moon+=3;say('Фонарь принёс три семени')}else if(r<.66){s.coins+=20;say('Найдено 20 монет')}else{m.dust++;event('sock');say('Найден подозрительный носок и пыль!')}}
  save();refresh();if(dialog.open)view(panel);
 }
 dialog.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(a)act(a)});
 nav.onclick=e=>{const k=e.target.closest('[data-nav]')?.dataset.nav;if(!k)return;if(k==='yard'||k==='home'){if(g.where()!==(k==='home'))travel();else if(k==='yard'){if(activeTutorial&&steps[tutorial.step]?.event==='yard')advance('yard');else view('farm')}else view('estate')}else view(k)};
 visit.onclick=e=>{const k=e.target.closest('[data-go]')?.dataset.go;if(k)view(k)};
 const night=document.createElement('button');night.innerHTML=icon('lamp')+'<span>Фонарь</span>';night.onclick=()=>view('night');visit.append(night);
 $('bag').innerHTML=icon('bag');$('bag').setAttribute('aria-label','Коллекция');$('bag').onclick=()=>view('collection');
 const cover=document.createElement('dialog');cover.id='mh-cover';cover.innerHTML='<div class="playbill"><small>✦　 MOTH STUDIO　 ✦</small><h2 aria-label="Midnight Hollow · Moth Demienne">Midnight Hollow</h2><div class="cameo"><svg viewBox="60 155 360 480" role="img" aria-label="Moth Demienne"><defs><clipPath id="silhouette"><path d="M194 280Q205 266 220 260Q193 211 175 184Q204 204 224 259Q243 251 262 260Q307 208 333 193Q281 237 266 261Q305 277 296 341Q348 396 370 493Q386 575 310 493Q292 529 271 544L277 599H252L268 588L263 546Q236 557 209 546L212 597H187L202 584V540Q144 487 161 405L120 485L107 481L117 470L139 422L176 368L184 332Q155 296 194 280Z"/></clipPath></defs><image href="midnight-cover.jpg" width="540" height="720" clip-path="url(#silhouette)"/></svg></div><p>ПОЛУНОЧНЫЙ ПРИЮТ</p><button id="living-start">Войти в Чернолесье</button><button id="mh-start">'+(m.seen?'Продолжить':'Начать историю')+'</button><button id="mh-lore">Записки Моли</button></div><div class="engraving" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';document.body.append(cover);
 const begin=$('living-start')
 if(begin)begin.onclick=()=>{cover.close();m.seen=true;m.livingIntro=true;save();$('portal7').click()}
 $('mh-start').onclick=()=>{m.seen=true;m.livingIntro=true;cover.close();save();g.focus();say('Добро пожаловать в Полуночную лощину');if(!tutorial.done)startTutorial()};$('mh-lore').onclick=()=>{cover.close();view('demienne')};
 if(!m.seen||(!m.livingIntro&&g.gl)){g.focus();cover.showModal();}
 const coverButton=document.createElement('button');coverButton.id='gi-cover-button';coverButton.innerHTML=icon('sleep');coverButton.setAttribute('aria-label','Главный экран');coverButton.onclick=()=>cover.showModal();$('bag').before(coverButton);
 // Give the native plot footer relevant crop information without changing its 3D geometry.
 setInterval(()=>{refresh();if(pendingCare&&g.where()&&!g.busy()){const k=pendingCare;pendingCare=null;care(k)}markGuide();const id=g.selected(),p=id&&s.plots[id];if(!g.where()&&p){const k=crops[p.crop]?p.crop:'turnip';const small=$('detail').querySelector('small');if(small&&!g.busy()){if(p.state==='empty')small.textContent='Семена: '+crops[m.seed].name+' × '+m.seeds[m.seed];if(p.state==='locked')small.textContent='Новая грядка · 12 ☽';if(p.state==='growing'&&p.watered)$('action').disabled=true;if(p.state==='ready')small.textContent=crops[k].name+' · собрать урожай'}}},250);
 g.dailyOrder=i=>{
  const q=neighbors[i];if(!q)return
  const [id,,,k,count,pay]=q
  return {label:e.orders[id]===date()?'Заказ выполнен':crops[k].name+' × '+count+' · '+pay+' ☽',
    ready:e.orders[id]!==date()&&amount(k)>=count,friendship:e.friendship[id]||0,
    deliver:()=>act('order:'+id)}
 }
 window.Hollow?.(g,m,nav,dialog);
 values.bond??=50;save();refresh();if(m.seen&&!tutorial.done)startTutorial();
 window.midnightTest={state:()=>JSON.parse(JSON.stringify(s)),open:view};
}};
