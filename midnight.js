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
 const neighbors=[['worm','Червяк Эдгар','Почтальон. Хранит письма тех, кто больше не вернётся.','turnip',3,45],['snail','Улитка Агата','Хранительница ночной оранжереи.','moon',2,55],['beetle','Жук Мортис','Антиквар, которому нужны грибы для чернил.','shade',2,80]];
 const layouts={reading:{name:'Читальный уголок',rot:15},window:{name:'Кресло к свету',rot:45},moon:{name:'Лунный салон',rot:0},shadow:{name:'Теневой салон',rot:-45}};
 e.layouts??=[];e.activeLayout??='';
 const interiors={velvet:{name:'Бархатная ночь',price:35,effect:'inset 0 0 100px 20px #57264b88'},moonstone:{name:'Лунный камень',price:55,effect:'inset 0 0 100px 15px #8ba9ce77'},amber:{name:'Янтарный вечер',price:45,effect:'inset 0 0 90px 15px #b87b3766'}};
 e.interiors??=[];e.interior??='';e.friendship??={};e.tools??=[];
 e.models??=[];const models=window.EstateModels;for(const id of e.models)if(models.catalog.some(v=>v[0]===id))g.addMesh(id,models.mesh(id));
 const clothingPrice={Common:14,Rare:32,Epic:65,Legendary:120};
 const names={pet:'Погладить',tickle:'Пощекотать',feed:'Покормить',sleep:'Уложить спать',wash:'Искупать',play:'Поиграть',dress:'Переодеть'};
 const story=[
  ['homecoming','Дом под луной','Посети дом','home',1,20,1,'В доме нашлась записка: «Не выключай фонарь. Он помнит дорогу».'],
  ['garden','Первые ростки','Посади 3 растения на ферме','plant',3,35,1,'Сад проснулся. Земля тихо светится в темноте.'],
  ['rain','Капля за каплей','Полей 2 грядки на ферме','water',2,25,1,'В воде на миг отразилось лицо девочки.'],
  ['harvest','Первый урожай','Собери 4 растения на ферме','harvest',4,45,2,'Под корнями лежала молочная кость фарфора. На ней ещё виднелись нарисованные веснушки.'],
  ['friend','Доверие','Погладь Моль 3 раза','pet',3,30,1,'Моль впервые заснула рядом с тобой без тревоги.'],
  ['style','Ночная мода','Надень образ','dress',1,30,1,'В кармане пальто осталась записка детской рукой. «Я скоро вырасту. Оставь припуск».'],
  ['treasure','Фонарь зовёт','Открой 2 сундука','draw',2,50,2,'Внутри старой коробки карта. На ней — ещё не открытые улицы.'],
  ['merchant','Торговый путь','Продай 3 растения','sell',3,40,1,'На сдачу мне дали медяк с её профилем. Такие перестали чеканить в год пожара.'],
  ['collector','Ночные сокровища','Собери 12 предметов одежды','collection',12,75,3,'Фонарь мерцает. Где-то за воротами кто-то стучит.']
 ];
 const daily=[
  ['dailycare','Забота','Выполни 3 действия ухода','care',3,20,1],
  ['dailyfarm','Ночной садовник','Собери 3 растения','harvest',3,25,1],
  ['dailylove','Пушистый друг','Поиграй или погладь 2 раза','social',2,20,0],
  ['dailytrade','Хорошая сделка','Продай 2 растения','sell',2,18,0]
 ];
 const secret=[['sock','Потерянная пара','Найди странный носок','sock',1,40,2,'Детский носок бережно заштопан. Второй так и не нашёлся.'],['expand','Поместье','Расширь сад на 3 участка','expand',3,35,1,'Лощина становится больше.'],['rich','Коллекционер','Открой 5 сундуков','draw',5,50,2,'На дне самого маленького ларца лежит молочный зуб.']];
 const icon=window.Intaglio||(()=> '')
 const glyph={ chest:'case', '♡':'pet','✦':'star','◉':'feed','☾':'sleep','♒':'wash','♢':'play','♛':'dress','✿':'bloom','♟':'mushroom','♜':'home','✧':'star','☼':'lamp','❋':'star' };
 let panel='',toastTimer,pendingCare=null,activeTutorial=false,lastTarget=null;

 const dialog=document.createElement('dialog');dialog.id='mh-panel';dialog.innerHTML='<div class="mh-head"><h2 id="mh-heading"></h2><button aria-label="Закрыть" id="mh-close">×</button></div><div id="mh-feedback" role="status"></div><div id="mh-content"></div>';document.body.append(dialog);
 $('mh-close').onclick=()=>dialog.close();
 const nav=document.createElement('nav');nav.id='mh-nav';nav.setAttribute('aria-label','Разделы игры');nav.innerHTML=[['home','⌂','Дом'],['yard','✿','Ферма'],['care','♡','Моль'],['shop','◇','Лавка'],['quests','☷','Задания'],['collection','✧','Находки']].map(([id,_,label])=>'<button data-nav="'+id+'">'+'<img alt="" src="engraving/'+({home:'home',yard:'garden',care:'moth',shop:'shop',quests:'journal',collection:'album'})[id]+'.png"><span>'+label+'</span></button>').join('');$('app').append(nav);
 const wallet=document.createElement('div');wallet.id='mh-wallet';$('bag').before(wallet);
 const toast=document.createElement('div');toast.id='mh-toast';toast.setAttribute('role','status');$('stage').append(toast);
 const visit=document.createElement('div');visit.id='mh-visit';visit.innerHTML='<button data-go="farm">'+icon('seeds')+'<span>Семена</span></button>';$('stage').append(visit);
 const atmosphere=document.createElement('div');atmosphere.id='mh-atmosphere';Object.assign(atmosphere.style,{position:'absolute',inset:'0',pointerEvents:'none'});$('stage').insertBefore(atmosphere,$('weather'));
 const quick=document.createElement('div');quick.id='gi-quick';quick.setAttribute('aria-label','Быстрые действия'); $('stage').append(quick);
 const guide=document.createElement('aside');guide.id='gi-guide';guide.hidden=true;guide.setAttribute('aria-label','Обучение');$('stage').append(guide);
 const helpButton=document.createElement('button');helpButton.id='gi-help';helpButton.innerHTML=icon('help');helpButton.setAttribute('aria-label','Повторить обучение');$('bag').before(helpButton);
 const steps=[
  {event:'pet',title:'Привет, Моль!',hint:'Нажми «Погладить» — это поднимет настроение и доверие.',target:'[data-quick="pet"]'},
  {event:'yard',title:'На ферму',hint:'Открой «Ферма» внизу экрана.',target:'[data-nav="yard"]'},
  {event:'plant',title:'Посади растение',hint:'Нажми «Грядка», дождись Моли и нажми «Посадить». За сбор дают 5 монет. Урожай можно продать в лавке.',target:'[data-quick="plot"]'},
  {event:'water',title:'Полей ростки',hint:'Выбери растущую грядку, нажми «Полить». Один полив ускоряет рост.',target:'#action'},
  {event:'harvest',title:'Собери урожай',hint:'Дождись созревания, выбери грядку и нажми «Собрать».',target:'#action'},
  {event:'feed',title:'Время перекуса',hint:'Нажми «Кормить». Репа из урожая восстановит сытость.',target:'[data-quick="feed"]'},
  {event:'shop',title:'Ночная лавка',hint:'Открой «Лавка», чтобы увидеть семена, мебель и одежду.',target:'[data-nav="shop"]'},
  {event:'draw',title:'Первое сокровище',hint:'Открой сундук за 10 монет. Одежда появится в разделе «Находки».',target:'[data-quick="draw"]'}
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
 function choosePlot(){if(g.where()){travel();return}if(g.busy())return;const t=activeTutorial?steps[tutorial.step]?.event:null;const preference=t==='plant'?['empty','locked']:t==='water'?['growing','empty']:t==='harvest'?['ready','growing']:['ready','empty','growing','locked'];const entry=preference.map(type=>Object.entries(s.plots).find(([,p])=>p.state===type&&!(t==='water'&&p.watered))).find(Boolean);if(entry&&entry[1].state==='locked')view('build');else if(entry)g.selectPlot?.(entry[0]);else say('Нет подходящей грядки')};
 // Only the renderer sees the draft. Navigation, export and autosave see committed coordinates.
 function extent(p){
  const a=p.rot*Math.PI/180,c=Math.abs(Math.cos(a)),d=Math.abs(Math.sin(a))
  return [(c*p.size[0]+d*p.size[1])/2,(d*p.size[0]+c*p.size[1])/2]
 }
 function roomFits(p){
  const [w,h]=extent(p),{x,y}=p,{bounds:[l,r,b,t],exit}=L.home
  const actor=window.farmTest?.moth()
  if(actor&&Math.abs(x-actor.x)<w+.52&&Math.abs(y-actor.y)<h+.52)return false
  if(x<l||x>r||y<b||y>t||Math.abs(x)+w>5.23||Math.abs(y)+h>5.1)return false
  if(Math.abs(x-exit.x)<w+.6&&Math.abs(y-exit.y)<h+.6)return false
  return !furniture().some(q=>{
   const [u,v]=extent(q)
   return p.id!==q.id&&Math.abs(x-q.x)<w+u&&Math.abs(y-q.y)<h+v
  })
 }
 function roomTools(p=null){
  window.homeDraft=p
  const valid=p&&roomFits(p)
  window.homeHint=p?(valid?'Коснитесь пола или сохраните':'Место занято · выберите другое'):'Коснитесь мебели для переноса'
  const tool=(key,img,label,off=false)=>'<button data-room="'+key+'" '+(off?'disabled':'')+'>'+icon(img)+'<span>'+label+'</span></button>'
  quick.innerHTML=p?tool('turn','gear','Поворот')+tool('save','home','Поставить',!valid)+tool('cancel','wing','Отмена'):
   tool('buy','case','Мебель')+tool('more','gear','Интерьер')+tool('done','wing','Готово')
  g.invalidate();updateUI()
 }
 function toggleRoom(){
  if(window.homeEdit){
   window.homeEdit=false;window.homeDraft=null
   quickLocation=null;quickRefresh();g.invalidate();updateUI()
  }else if(!g.busy()){
   stop();window.homeEdit=true;night.innerHTML=icon('wing')+'<span>Выйти</span>';roomTools()
  }
 }
 window.moveHome=(x,y)=>{
  const p=window.homeDraft
  if(p)return roomTools({...p,x:Math.round(x*4)/4,y:Math.round(y*4)/4})
  const hit=furniture().filter(q=>{
   const [w,h]=extent(q)
   return Math.abs(x-q.x)<=w+.12&&y>=q.y-h&&y<=q.y+h+.85
  }).sort((a,b)=>a.y-b.y)[0]
  if(hit)roomTools({...hit})
 }
 quick.addEventListener('click',e=>{
  const k=e.target.closest('[data-room]')?.dataset.room,p=window.homeDraft
  if(!k||!window.homeEdit)return
  if(k==='buy'||k==='more'){toggleRoom();return view(k==='buy'?'furnitureshop':'estate')}
  if(k==='done')return toggleRoom()
  if(k==='turn'&&p)return roomTools({...p,rot:(p.rot+45)%360})
  if(k==='save'&&p&&roomFits(p)){
   const {id,x,y,rot}=p
   Object.assign(s.furniture.find(q=>q.id===id),{x,y,rot})
   save();say('На месте · '+p.name)
  }
  roomTools()
 })
 let quickLocation=null;
 function quickRefresh(){if(window.buildMode||window.homeEdit)return;const home=g.where();if(quickLocation!==home){night.innerHTML=home?icon('home')+'<span>Интерьер</span>':icon('gear')+'<span>Стройка</span>';quickLocation=home;const buttons=home?[['pet','pet','Погладить'],['feed','feed','Кормить'],['sleep','sleep','Спать'],['dress','dress','Одежда']]:[['plot','plot','Грядка'],['pet','pet','Погладить'],['feed','feed','Кормить'],['draw','case','Сундук']];quick.innerHTML=buttons.map(([k,i,label])=>'<button data-quick="'+k+'">'+icon(i)+'<span>'+label+'</span></button>').join('')}
  const p=quick.querySelector('[data-quick="feed"]');if(p){p.title=s.harvest?'Репа: '+s.harvest:'Нужна репа с фермы';p.setAttribute('aria-label',p.title+' · кормить')};
 }
 quick.onclick=e=>{const k=e.target.closest('[data-quick]')?.dataset.quick;if(!k)return;if(window.buildMode)endBuild();if(k==='dress'&&g.where()&&!g.busy()){stop();g.openCloset();return}if(k==='plot')choosePlot();else if(k==='draw')view('chest');else if(k==='feed'&&!s.harvest){view('shop');say('Репу можно купить здесь или вырастить на ферме')}else care(k)};
 function reward(t){toast.classList.remove('gi-reward');void toast.offsetWidth;toast.classList.add('gi-reward');}
 function say(t){$('mh-feedback').textContent=t;toast.textContent=t;toast.classList.add('show');if(/награда|новый уровень|новая вещь|\+\d|обучение завершено/i.test(t))reward(t);clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2800)}
 function dayReset(){if(m.day!==date()){m.day=date();m.daily={};m.dailyClaimed={};save()}}
 function xp(n){const before=Math.floor(m.xp/100);m.xp+=n;if(Math.floor(m.xp/100)>before){s.coins+=25;m.dust++;say('Новый уровень! +25 ☽ · +1 ✧')}}
 function event(k,n=1){if(m.hollow?.life?.sound&&['water','harvest','plant','draw'].includes(k))Living.play(m.hollow.life,k);dayReset();m.counts[k]=(m.counts[k]||0)+n;m.daily[k]=(m.daily[k]||0)+n;if(['pet','tickle','feed','sleep','wash','play','dress'].includes(k)){m.counts.care=(m.counts.care||0)+n;m.daily.care=(m.daily.care||0)+n;adjust('bond',1)}if(['pet','tickle','play'].includes(k)){m.daily.social=(m.daily.social||0)+n;m.counts.social=(m.counts.social||0)+n}xp(4*n);save();refresh();advance(k)}
 window.midnightEvent=event;
 let walletStamp='';
 function refresh(){dayReset();quickRefresh();const stamp=[m.xp,s.coins,m.dust].join(':');if(stamp!==walletStamp){walletStamp=stamp;wallet.innerHTML='<span>Ур. <b>'+(1+Math.floor(m.xp/100))+'</b></span><span>'+icon('coin')+'<b>'+s.coins+'</b></span><span>'+icon('dust')+'<b>'+m.dust+'</b></span>';}atmosphere.style.boxShadow=g.where()?[decor[m.activeDecor]?.effect,interiors[e.interior]?.effect].filter(Boolean).join(','):'';visit.querySelector('[data-go=farm]').hidden=g.where();nav.querySelectorAll('button').forEach(b=>{const active=b.dataset.nav===(g.where()?'home':'yard');b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute?.('aria-current')})}
 function cash(cost){if(s.coins<cost){say('Не хватает лунных монет');return false}s.coins-=cost;return true}
 const amount=k=>k==='turnip'?s.harvest:m.crops[k]||0;
 function addCrop(k,n){if(k==='turnip')s.harvest+=n;else m.crops[k]=(m.crops[k]||0)+n}
 window.midnightFarm=(act,p)=>{
  if(act==='expand'){if(m.storedBeds>0){m.storedBeds--;say('Грядка со склада');return true}if(!cash(12))return false;event('expand');say('Новая грядка · −12 ☽');return true}
  if(act==='plant'){const k=m.seed;if(!m.seeds[k]){say('Семена закончились. Загляни в лавку.');return false}m.seeds[k]--;p.crop=k;p.watered=false;p.until=Date.now()+crops[k].time*1000;if(e.compost>0){e.compost--;p.until-=Math.min(10000,crops[k].time*500)}event('plant');say('Посажено: '+crops[k].name);return true}
  if(act==='water'){if(p.watered){say('Грядка уже полита');return false}p.watered=true;p.until=Math.max(Date.now()+700,p.until-(e.tools.includes('can')?11000:7000));event('water');say('Полив ускорил рост на '+(e.tools.includes('can')?11:7)+' сек.');return true}
  if(act==='harvest'){const k=crops[p.crop]?p.crop:'turnip';addCrop(k,1);s.coins+=5;if(!m.discovered.includes(k))m.discovered.push(k);event('harvest');delete p.crop;delete p.watered;say(crops[k].name+' +1 · +5 ☽');return true}
 };
 const glyphIcon=k=>icon(glyph[k]||'star');
 function card(icon,title,desc,buttons='',img=''){return '<article class="mh-card">'+(img?'<img src="'+img+'" alt="">':'<div class="mh-icon">'+glyphIcon(icon)+'</div>')+'<b>'+title+'</b><small>'+desc+'</small>'+buttons+'</article>'}
 function btn(action,label,disabled=false){
  const [kind,payload]=action.split(':')
  const cut=({wing:'key',bed:'plot',offering:'journal',seed:'seeds',buy:'coin',sell:'bag',draw:'case',model:'home',order:'journal',craft:'gear',equip:'dress',plant:'plot',night:'lamp',titlepage:'book'})[kind]||
   (kind==='care'?payload:kind==='go'?({farm:'seeds',shop:'shop',workshop:'gear',chest:'case',estate:'home',neighbors:'map',care:'pet',night:'lamp'})[payload]:null)
  return '<button data-act="'+action+'" '+(disabled?'disabled':'')+'>'+(cut?icon(cut):'')+label+'</button>'}
 const grid=x=>'<div class="mh-grid">'+x.join('')+'</div>';
 const title=t=>'<div class="mh-section">'+t+'</div>';
 function quest(q,isDaily=false){const [id,label,desc,k,target,reward,dust,lore]=q,progress=k==='collection'?owned.length:(isDaily?m.daily:m.counts)[k]||0,claimed=(isDaily?m.dailyClaimed:m.claimed)[id];return '<article class="mh-card"><div class="mh-line"><b>'+label+'</b><span class="mh-chip">'+Math.min(progress,target)+' / '+target+'</span></div><small>'+desc+'</small><div class="mh-progress"><i style="width:'+Math.min(100,100*progress/target)+'%"></i></div><small>'+reward+' ☽ · '+dust+' ✧'+(claimed&&lore?' · '+lore:'')+'</small>'+btn('claim:'+id,claimed?'Получено':progress>=target?'Забрать награду':'В процессе',claimed||progress<target)+'</article>'}
 const offerings=[
  ['Вторая чашка','turnip',1,12,'Эдгар просит репу для похлёбки. Каждый вечер он ставит у окна две миски. К утру одна покрывается тонким льдом.'],
  ['Белая петлица','moon',1,22,'Агата зашьёт цветок в подкладку детского пальто. Девочка боялась проснуться в темноте.'],
  ['Чернила для имени','shade',1,34,'Из шляпки тенегриба Эдгар сварит чернила. Надпись можно будет прочесть в свете четырёх огней.']
 ]
 function offeringCard(){
  const index=m.offering||0,task=offerings[index]
  if(!task)return title('У окна · три дара переданы')+(m.hollow?.life?.chapter>=4?'<p>В свете четырёх огней на дне миски проступили пять букв. «Софья».</p>':'<p>Подо льдом видно пять букв. Чтобы прочесть их, Моли нужно зажечь четыре южных огня и открыть четвёртую главу.</p>')
  const [name,crop,count,pay,text]=task
  return title('У окна · '+(index+1)+' / 3')+card(crops[crop].icon,name,text+' '+crops[crop].name+' · '+amount(crop)+' / '+count,btn('offering:'+index,'Передать · +'+pay+' ☽',amount(crop)<count)+btn('sow:'+crop,'К грядке'))
 }
 let prize=null,deck=[],turned=[],matched=[],miss=false
 const seals=['key','moth','gear','oracle','home','garden']
 const namesOfSeals=['Ключ','Моль','Механизм','Око','Дом','Сад']
 const grades={Common:'Обычная',Rare:'Редкая',Epic:'Эпическая',Legendary:'Легендарная'}
 function vigilCards(){
  if(m.pairsDay===date())return '<p>Все имена вернулись в книгу. Следующая смена завтра.</p>'+btn('go:chest','К сундуку')
  if(!deck.length){
   deck=[0,1,2,3,4,5,0,1,2,3,4,5];matched=[];turned=[];miss=false
   for(let j=11;j>0;j--){const i=Math.floor(Math.random()*(j+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  }
  return '<p>У погибших остались только печати. Найдите шесть пар, чтобы вернуть им имена.</p><small>'+matched.length/2+' / 6 · награда 10 ☽ раз в день</small><div class="seals">'+deck.map((id,i)=>{
   const done=matched.includes(i),open=done||turned.includes(i)
   return '<button data-act="seal:'+i+'" '+(done?'disabled':'')+' aria-label="'+(open?namesOfSeals[id]:'Печать '+(i+1))+'"><img alt="" src="engraving/'+(open?seals[id]:'album')+'.png"></button>'
  }).join('')+'</div><small>'+(miss?'Не совпали. Откройте следующую печать.':turned.length?'Найдите такую же печать.':'Коснитесь закрытой книги.')+'</small>'
 }
 function treasure(){
  const item=prize?.item
  return '<div class="treasure '+(item?item.rarity:'')+'"><img src="'+(item?item.image:'engraving/shop.png')+'" alt="">'+(item?'<strong>'+item.name+'</strong><small>'+grades[item.rarity]+' · '+(prize.duplicate?'Повтор · возвращено 5 ☽':'Новая вещь')+'</small>':'')+'</div><small>Коллекция '+owned.length+'/30 · у вас '+s.coins+' ☽</small>'+
   btn('draw','Открыть сундук · 10 ☽',s.coins<10)+(item?btn('care:dress','В гардероб'):'')+
   (m.pairsDay===date()?'':btn('go:pairs','Ночная смена · заработать 10 ☽'))+
   '<details><summary>Шансы и повторы</summary>Обычные 55%, редкие 30%, эпические 12%, легендарные 3%. За повтор возвращается 5 ☽.</details>'
 }
 function view(name){if(window.homeEdit)toggleRoom();if(panel!==name)$('mh-feedback').textContent='';panel=name;let body='',heading='';
  if(name==='build'){dialog.close();return tools('new')}
  if(window.buildMode)endBuild()
  if(name==='care'){heading='Моль';body='<small>Доверие '+Math.round(values.bond)+'% · Уход и игры укрепляют связь. Для мебели Моль сама подойдёт к предмету.</small>'+grid(Object.entries(names).map(([k,v])=>card(({pet:'♡',tickle:'✦',feed:'◉',sleep:'☾',wash:'♒',play:'♢',dress:'♛'})[k],v,({pet:'+ настроение и доверие',tickle:'+ настроение · немного энергии',feed:'−1 репа · +35 сытость',sleep:'Восстановление энергии в доме',wash:'Гигиена в ванной',play:'Игра восстанавливает настроение',dress:'30 вещей и сохранённые образы'})[k],btn('care:'+k,v,k==='feed'&&!s.harvest))))}
  if(name==='estate'){heading='Дом Моли';body=btn('go:furnitureshop','Мебель для дома')+(g.openWing?btn('wing','Залы приюта · расставить редкости'):'')+title('Расстановка мебели')+grid(furniture().map(item=>card('♜',item.name,'Поворот: '+Math.round(item.rot)+'°',btn('rotate:'+item.id,'↶ Повернуть')+btn('move:'+item.id+',-1,0','←')+btn('move:'+item.id+',1,0','→')+btn('move:'+item.id+',0,1','↑')+btn('move:'+item.id+',0,-1','↓')+btn('resetitem:'+item.id,'Вернуть исходное положение'))))+title('Атмосфера комнаты')+grid(Object.entries(interiors).map(([id,v])=>card('☾',v.name,'Цветное освещение комнаты',btn('interior:'+id,e.interior===id?'Установлено':e.interiors.includes(id)?'Установить':'Купить · '+v.price+' ☽',e.interior===id||(!e.interiors.includes(id)&&s.coins<v.price)))))+title('Интерьерные планы')+'<small>Коллекция вариантов расстановки существующего кресла. Купленные предметы находятся в каталоге.</small>'+grid(Object.entries(layouts).map(([id,v])=>card('♜',v.name,e.layouts.includes(id)?'Открыто':'Не открыто',btn('layout:'+id,e.activeLayout===id?'Установлено':'Установить',!e.layouts.includes(id)||e.activeLayout===id))))+card('chest','Сундук интерьерных планов','20 ☽ · случайный ещё не открытый план. Без повторов.',btn('layoutdraw','Открыть · 20 ☽',s.coins<20||e.layouts.length>=Object.keys(layouts).length))}
  if(name==='furnitureshop'){heading='Мебельная лавка';body=card('chest','Антикварный сундук','80 ☽ · случайная некупленная мебель. Без повторов.',btn('modeldraw','Открыть сундук',s.coins<80||models.catalog.every(v=>e.models.includes(v[0]))))+grid(models.catalog.map(([id,n,slot,price])=>card('♜','<canvas class="model-card" width="180" height="180" data-model="'+id+'" title="Потяните, чтобы повернуть"></canvas>'+n,'Заменяет предмет в комнате · '+price+' ☽',btn('model:'+id,s.furniture.find(x=>x.id===slot)?.asset===id?'Установлено':e.models.includes(id)?'Установить':'Купить · '+price+' ☽',s.furniture.find(x=>x.id===slot)?.asset===id||(!e.models.includes(id)&&s.coins<price)))))+btn('go:estate','Вернуться к дому')}
  if(name==='neighbors'){if(g.gl){document.getElementById('portal7').click();return}
   heading='Соседи лощины';body='Для прогулок нужен WebGL 2.'}
  if(name==='workshop'){heading='Садовая мастерская';body=grid([card('✧','Серебряная лейка','Ускоряет рост при поливе ещё на 4 секунды.',btn('tool:can',e.tools.includes('can')?'Куплено':'Купить · 60 ☽',e.tools.includes('can')||s.coins<60)),card('✿','Компост','Из двух реп: удобрение для следующего посева. Запас: '+e.compost,btn('compost','Изготовить',amount('turnip')<2)),card('☾','Лунный чай','Один лунный цветок и одна репа. Восстанавливает 25 энергии. Запас: '+e.tea,btn('brew','Заварить',amount('moon')<1||amount('turnip')<1)+btn('drink','Угостить Моль',!e.tea)),card('✧','Соседи','Обмен урожая на монеты',btn('go:neighbors','Выйти на тропы'))])}
  if(name==='farm'){heading='Ферма Моли';body='<small>Выбери культуру, затем коснись грядки и нажми «Посадить». Теплица открывает семена. Колодец справа поливает первую сухую грядку, пока она растёт. У северной ограды — лавка.</small>'+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'Семена: '+m.seeds[k]+' · '+v.time+' сек. · урожай '+amount(k),btn('seed:'+k,m.seed===k?'Выбрано':'Выбрать',m.seed===k))))+btn('go:shop','Купить семена')+btn('go:workshop','Мастерская')+btn('go:neighbors','Соседи')}
  if(name==='farm')body+=btn('go:night','Фонарь у ворот')
  if(name==='chest'){heading='Сундук фонаря';body=treasure()}
  if(name==='pairs'){heading='Книга без имён';body=vigilCards()}
  if(name==='shop'){advance('shop');heading='Ночная лавка';body=btn('go:estate','Обустройство дома')+btn('go:workshop','Садовая мастерская')+btn('go:chest','✦ Сундук фонаря · 10 ☽')+'<small>☽ '+s.coins+' лунных монет · ✧ '+m.dust+' звёздной пыли. Только игровая валюта.</small>'+title('Семена и урожай')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,v.name,'В запасе: '+m.seeds[k]+' · урожай: '+amount(k),btn('buy:'+k,'3 семени · '+v.price*3+' ☽',s.coins<v.price*3)+btn('sell:'+k,'Продать · +'+v.sell+' ☽',!amount(k)))))+title('Уход')+grid([card('◉','Корзина репы','3 порции еды',btn('food','Купить · 15 ☽',s.coins<15)),card('✧','Обмен пыли','1 пыль → 25 монет',btn('exchange','Обменять',m.dust<1))])+title('Обстановка дома')+grid(Object.entries(decor).map(([k,v])=>card(v.icon,v.name,'Атмосферное освещение комнаты',btn('decor:'+k,m.activeDecor===k?'Установлено':m.decor.includes(k)?'Установить':v.price+' ☽',m.activeDecor===k||(!m.decor.includes(k)&&s.coins<v.price)))))+title('Перестановка мебели')+grid(Object.entries(furnitureStyles).map(([k,v])=>card('♜',v.name,'Вариант разворота существующего 3D-кресла',btn('furniture:'+k,m.furnitureStyle===k?'Установлено':m.furnitureStyles.includes(k)?'Установить':v.price+' ☽',m.furnitureStyle===k||(!m.furnitureStyles.includes(k)&&s.coins<v.price)))))+title('Одежда на заказ')+grid(L.collection.filter(i=>!owned.includes(i.id)).slice(0,6).map(i=>card('♛',i.name,i.rarity,btn('clothes:'+i.id,'Купить · '+(clothingPrice[i.rarity]||30)+' ☽',s.coins<(clothingPrice[i.rarity]||30)),i.image)))+title('Сундук фонаря')+card('chest','Случайная одежда','10 ☽ · обычные 55%, редкие 30%, эпические 12%, легендарные 3%. Повтор возвращает 5 ☽.',btn('draw','Открыть сундук',s.coins<10))}
  if(name==='quests'){heading='Поручения и награды';body=btn('go:pairs',m.pairsDay===date()?'Смена завершена':'Книга без имён · +10 ☽')+offeringCard()+btn('go:shop','Лавка · продать урожай')+btn('go:neighbors','Выйти к соседям')+'<small>Новый уровень каждые 100 XP · '+m.xp%100+'/100 до следующего.</small><div class="mh-progress"><i style="width:'+m.xp%100+'%"></i></div>'+title('История фонаря')+story.map(q=>quest(q)).join('')+title('Ежедневные · '+m.day)+daily.map(q=>quest(q,true)).join('')+title('Тайны и достижения')+secret.map(q=>quest(q)).join('')}
  if(name==='collection'){heading='Находки Моли';body=title('Мебель · '+e.models.length+'/'+models.catalog.length)+grid(models.catalog.map(([id,n])=>card('♜',e.models.includes(id)?n:'Неизвестный предмет',e.models.includes(id)?'В коллекции':'Не открыто')))+'<small>Одежда '+owned.length+'/30 · растения '+m.discovered.length+'/3</small>'+title('Растения')+grid(Object.entries(crops).map(([k,v])=>card(v.icon,m.discovered.includes(k)?v.name:'Неизвестный вид',m.discovered.includes(k)?'Найдено · в запасе '+amount(k):'Вырасти и собери растение')))+title('Одежда')+grid(L.collection.map(i=>card('✧',i.name,i.rarity+' · '+(owned.includes(i.id)?'В коллекции':'Не открыто'),'',i.image)))+btn('care:dress','Открыть гардероб')}
  if(name==='demienne'){heading='Moth Demienne';body=Demienne.page(0)+btn('titlepage','К началу')}
  if(name==='night'){heading='Фонарь у ворот';body=card('☾','Ночные находки','Раз в две минуты фонарь приносит случайный подарок из лощины.',btn('event','Осмотреть фонарь',Date.now()-m.eventAt<120000))+title('Легенда')+'<p>В ночь пожара во дворе приюта пересчитали детей. Одной девочки не хватало. С тех пор Моль оставляет у окна горячий чай. На почте её ждёт письмо, датированное завтрашним числом.</p>'}
  if(name!=='chest')prize=null
  dialog.setAttribute('data-book',name);$('mh-heading').textContent=heading;$('mh-content').innerHTML=body;
  window.ModelCards?.mount(dialog);if(!dialog.open){$('mh-feedback').textContent='';dialog.showModal();}markGuide();
 }
 function care(k){if(g.busy()){say('Подожди, Моль занята переходом');return}
  if(['pet','tickle','play'].includes(k)){const now=Date.now();if(now-(m.careAt[k]||0)<6000){say('Моли нужна небольшая пауза');return}m.careAt[k]=now;stop();adjust('mood',k==='pet'?12:18);adjust('bond',k==='pet'?4:2);if(k!=='pet')adjust('energy',-5);react(k==='tickle'?'surprise':'joy');event(k);dialog.close();say(k==='tickle'?'Моль возмущённо фыркает!':'Моль довольна ♡');return}
  if(k==='feed'){if(!s.harvest){say('Нет репы');return}if(!g.where()){s.harvest--;adjust('food',35);stop();react('eat');event('feed');dialog.close();say('Моль перекусила');return}}
  if(!g.where()){dialog.close();pendingCare=k;travel();say('Моль идёт домой для действия');return}
  dialog.close();const item=furniture().find(x=>x.id===({sleep:'bed',wash:'bath',feed:'table',dress:'wardrobe'})[k]);if(item)startJob(item);
 }
 let source=null
 const hint={new:'Выберите место для грядки',move:'Какую грядку перенести?',place:'Выберите новое место',store:'Выберите пустую грядку',all:'Убрать все пустые грядки?'}
 function tools(mode){
  if(g.where())return
  if(mode!=='place')source=null
  window.bedPreview=null
  window.buildMode=quick.dataset.build=mode
  night.innerHTML=icon('gear')+'<span>Готово</span>'
  paintTools()
 }
 function paintTools(){
  const mode=window.buildMode,spare=m.storedBeds||0
  const cost=spare?'Склад · '+spare:'12 ☽'
  const action=(key,img,label)=>'<button data-tool="'+key+'" aria-pressed="'+(key===mode)+'">'+icon(img)+'<span>'+label+'</span></button>'
  const selected=window.bedPreview
  window.bedHint=selected?(mode==='store'?'Убрать на склад':source?'Перенести сюда':'Поставить здесь')+' · '+selected:hint[mode]
  quick.innerHTML=selected||mode==='all'?
   action('confirm','plot',mode==='store'||mode==='all'?'Убрать':source?'Перенести':spare?'Поставить':'Купить · 12 ☽')+action('cancel','wing','Отмена'):
   (mode==='store'?action('all','plot','Все пустые'):action('new','plot',spare?cost:'Грядка · '+cost))+action('move','gear',source?'Отмена':'Перенос')+action('store','case','На склад')+
   action('done','wing','Готово')
  g.updateUI()
 }
 function endBuild(){
  window.buildMode=window.bedPreview=source=null
  delete quick.dataset.build
  quickLocation=null;quickRefresh();g.updateUI()
 }
 window.bedEdit=id=>{
  const plot=s.plots[id],mode=window.buildMode
  if(!mode||g.where()||mode==='all')return
  window.bedPreview=null
  paintTools()
  if(!plot)return say('Коснитесь ячейки в саду')
  if(mode==='move'){
   if(plot.state==='locked')return say('Сначала коснитесь грядки')
   source=id;return tools('place')
  }
  if(mode==='store'){
   if(plot.state!=='empty')return say('На склад можно убрать только пустую грядку')
  }else if(plot.state!=='locked')return say('Здесь уже есть грядка')
  window.bedPreview=id;paintTools()
 }
 quick.addEventListener('click',e=>{
  const key=e.target.closest('[data-tool]')?.dataset.tool,mode=window.buildMode
  if(!key||!mode||g.where())return
  if(key==='done')return endBuild()
  if(key==='cancel')return tools(mode==='all'?'store':mode==='place'?'move':mode)
  if(key!=='confirm')return tools(key)
  const id=window.bedPreview,plot=s.plots[id]
  if(mode==='all'||mode==='store'){
   for(const p of mode==='all'?Object.values(s.plots):[plot])if(p?.state==='empty'){
    p.state='locked';m.storedBeds=(m.storedBeds||0)+1
   }
   say('На складе · '+(m.storedBeds||0))
  }else if(plot?.state==='locked'){
   if(source){
    s.plots[id]=s.plots[source];s.plots[source]=plot;say('Грядка перенесена')
   }else if(window.midnightFarm('expand',plot))plot.state='empty'
   else return
  }else return
  save();tools(source?'move':mode==='all'?'store':mode);refresh()
 })
 function act(a){const [kind,k]=a.split(':');
  if(kind==='wing'){g.openWing?.();return}
  if(kind==='offering'){
   const task=offerings[k]
   if(!task||Number(k)!==(m.offering||0))return
   const [,crop,count,pay]=task
   if(amount(crop)<count)return
   addCrop(crop,-count);s.coins+=pay;m.offering=Number(k)+1
   save();refresh();view('quests');say('Письмо доставлено · +'+pay+' ☽');return
  }
  if(kind==='sow'&&crops[k]){
   if(!m.seeds[k]){view('shop');say('Купите семена · '+crops[k].name);return}
   m.seed=k;save();dialog.close();choosePlot();say('Выбрано · '+crops[k].name);return
  }
  if(kind==='titlepage'){dialog.close();showCover();return}if(kind==='go'){view(k);return}if(kind==='care'){care(k);return}if(kind==='seed'){m.seed=k;dialog.close();say('Выбрано: '+crops[k].name)}if(kind==='buy'&&cash(crops[k].price*3)){m.seeds[k]+=3;say('Семена куплены')}if(kind==='sell'&&amount(k)>0){addCrop(k,-1);s.coins+=crops[k].sell;event('sell');say('Урожай продан')}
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
  if(kind==='seal'&&panel==='pairs'&&m.pairsDay!==date()){
   const i=Number(k)
   if(!Number.isInteger(i)||deck[i]==null||matched.includes(i))return
   if(miss){turned=[];miss=false}
   if(turned.includes(i))return
   turned.push(i)
   if(turned.length===2){
    if(deck[turned[0]]===deck[i]){matched.push(...turned);turned=[]}
    else miss=true
   }
   if(matched.length===12){m.pairsDay=date();s.coins+=10;deck=[];save();say('Имена восстановлены · +10 ☽')}
   if(m.hollow?.life?.sound)Living.play(m.hollow.life,turned.length?'leaf':'spark')
  }
  if(kind==='draw'){const r=pull();if(r){prize=r;if(m.hollow?.life?.sound)Living.play(m.hollow.life,'draw');advance('draw');say(r.item.name+(r.duplicate?' · повтор, +5 ☽ возврат':' · новая вещь'))}}
  if(kind==='claim'){const q=[...story,...daily,...secret].find(q=>q[0]===k);if(!q)return;const d=daily.includes(q),claims=d?m.dailyClaimed:m.claimed,progress=q[3]==='collection'?owned.length:(d?m.daily:m.counts)[q[3]]||0;if(!claims[k]&&progress>=q[4]){claims[k]=true;s.coins+=q[5];m.dust+=q[6];xp(15);say('Награда получена!')}}
  if(kind==='event'&&Date.now()-m.eventAt>=120000){m.eventAt=Date.now();const r=Math.random();if(r<.33){m.seeds.moon+=3;say('Фонарь принёс три семени')}else if(r<.66){s.coins+=20;say('Найдено 20 монет')}else{m.dust++;event('sock');say('Найден подозрительный носок и пыль!')}}
  save();refresh();if(dialog.open)view(panel);
 }
 dialog.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(a)act(a)});
 nav.onclick=e=>{if(window.homeEdit)toggleRoom();const k=e.target.closest('[data-nav]')?.dataset.nav;if(!k)return;if(window.buildMode)endBuild();if(k==='yard'||k==='home'){if(g.where()!==(k==='home'))travel();else if(k==='yard'){if(activeTutorial&&steps[tutorial.step]?.event==='yard')advance('yard');else view('farm')}else view('estate')}else view(k)};
 visit.onclick=e=>{const k=e.target.closest('[data-go]')?.dataset.go;if(k)view(k)};
 const night=document.createElement('button');night.innerHTML=icon('gear')+'<span>Стройка</span>';night.onclick=()=>window.buildMode?endBuild():g.where()?toggleRoom():view('build');visit.append(night);
 $('bag').innerHTML=icon('bag');$('bag').setAttribute('aria-label','Коллекция');$('bag').onclick=()=>view('collection');
 const cover=document.createElement('dialog');cover.id='mh-cover';cover.innerHTML='<div class="playbill"><small>✦　 MOTH STUDIO　 ✦</small><h2 aria-label="Midnight Hollow · Moth Demienne">Midnight Hollow</h2><div class="cameo"><svg viewBox="60 155 360 480" role="img" aria-label="Moth Demienne"><defs><clipPath id="silhouette"><path d="M194 280Q205 266 220 260Q193 211 175 184Q204 204 224 259Q243 251 262 260Q307 208 333 193Q281 237 266 261Q305 277 296 341Q348 396 370 493Q386 575 310 493Q292 529 271 544L277 599H252L268 588L263 546Q236 557 209 546L212 597H187L202 584V540Q144 487 161 405L120 485L107 481L117 470L139 422L176 368L184 332Q155 296 194 280Z"/></clipPath></defs><image href="midnight-cover.jpg" width="540" height="720" clip-path="url(#silhouette)"/></svg></div><p>ПОЛУНОЧНЫЙ ПРИЮТ</p><div id="mh-profile"></div><button id="living-start">В мир</button><button id="mh-start">'+(g.where()?'Дом Моли':'Ферма Моли')+'</button><button id="mh-new" hidden>Новая игра</button><button id="mh-lore">Записки Моли</button><label class="sound-choice"><input id="mh-sound" type="checkbox">Звуки Лощины</label></div><div class="engraving" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';document.body.append(cover);
 $('mh-sound').onchange=()=>{
  const life=m.hollow?.life
  if(!life)return
  life.sound=$('mh-sound').checked
  if(life.sound)Living.play(life,'spark')
  else Living.ambience(false)
  save()
 }
 function showCover(){
  $('mh-sound').checked=!!m.hollow?.life?.sound
  const continuing=m.seen||s.importedFarm||s.harvest>0||m.hollow?.guided
  $('mh-start').textContent=g.where()?'Дом Моли':'Ферма Моли'
  const play=m.hollow?.life?.ordeal
  $('living-start').textContent=play>0&&play<7?'Вернуться на сцену':m.hollow?.life?.letter&&!m.hollow.life.chapter?'Вернуться к письму':continuing?'Продолжить · Поселение':'Начать историю'
  $('mh-new').hidden=!continuing
  $('mh-profile').textContent=continuing?
   (s.importedFarm&&!m.seen?'Перенесена старая ферма':'Автосохранение в этом браузере')+' · '+s.coins+' ☽ · Главы '+(m.hollow?.life?.chapter||0)+'/5':
   'Пришло письмо из сгоревшего приюта. На штемпеле — завтрашнее число.'
  cover.showModal()
 }
 $('mh-new').onclick=()=>{
  const backup='moth-before-new'
  try{
   const warning=localStorage.getItem(backup)?' Прежняя копия «До новой игры» будет заменена.':''
   if(!confirm('Начать заново? Текущий прогресс останется в настройках под именем «До новой игры». Три ручных слота сохранятся.'+warning))return
   if(!window.canReplaceSave())return
   localStorage.setItem(backup,JSON.stringify(s))
   localStorage.setItem('moth-midnight-v1',JSON.stringify(g.fresh()))
   window.restoringHollow=true
   location.reload()
  }catch{alert('Не удалось начать заново. Проверьте свободное место в браузере.')}
 }
 const begin=$('living-start')
 if(begin)begin.onclick=()=>{if(m.hollow?.life?.sound)Living.play(m.hollow.life,'read');cover.close();m.seen=true;m.livingIntro=true;save();if(g.resumeLetter&&m.hollow?.life?.letter&&!m.hollow.life.chapter)g.resumeLetter();else $('portal7').click()}
 $('mh-start').onclick=()=>{m.seen=true;m.livingIntro=true;cover.close();save();g.focus();say('Добро пожаловать в Полуночную лощину');if(!tutorial.done)startTutorial()};$('mh-lore').onclick=()=>{cover.close();view('demienne')};
 showCover();
 const coverButton=document.createElement('button');coverButton.id='gi-cover-button';coverButton.innerHTML=icon('sleep');coverButton.setAttribute('aria-label','Главный экран');coverButton.onclick=()=>showCover();$('bag').before(coverButton);
 // Give the native plot footer relevant crop information without changing its 3D geometry.
 setInterval(()=>{refresh();if(pendingCare&&g.where()&&!g.busy()){const k=pendingCare;pendingCare=null;care(k)}markGuide();const id=g.selected(),p=id&&s.plots[id];if(!g.where()&&p){const k=crops[p.crop]?p.crop:'turnip';const small=$('detail').querySelector('small');if(small&&!g.busy()){if(p.state==='empty')small.textContent='Семена: '+crops[m.seed].name+' × '+m.seeds[m.seed];if(p.state==='locked')small.textContent='Новая грядка · 12 ☽';if(p.state==='growing'&&p.watered)$('action').disabled=true;if(p.state==='ready')small.textContent=crops[k].name+' · собрать урожай'}}},250);
 g.dailyOrder=i=>{
  const q=neighbors[i];if(!q)return
  const [id,,,k,count,pay]=q
  return {label:e.orders[id]===date()?'Заказ выполнен':crops[k].name+' × '+count+' · '+pay+' ☽',
    ready:e.orders[id]!==date()&&amount(k)>=count,friendship:e.friendship[id]||0,
    deliver:()=>act('order:'+id)}
 }
 g.cancelBuild=()=>{if(window.homeEdit)toggleRoom();if(window.buildMode)endBuild()}
 g.notice=say
 window.Hollow?.(g,m,nav,dialog);
 values.bond??=50;save();refresh();if(m.seen&&!tutorial.done)startTutorial();
 window.midnightTest={state:()=>JSON.parse(JSON.stringify(s)),open:view};
}};
