window.Woodcut = (() => {
 const image = (name,alt='') => `<img class="cut-${name}" src="engraving/${name}.png" alt="${alt}" draggable="false">`
 const names=['map','home','garden','','shop','album','oracle','journal']
 const nav=(tabs,b,tab)=>tabs.map((n,j)=>[3,5,6].includes(j)?'':j===1&&tab===-1?b('exit',image('home')+'<span>Дом</span>'):b('tab'+j,image(j===1?'key':names[j])+'<span>'+n+'</span>',false,j===tab)).join('')
 function walk(b,toolbar,area,time,weather,energy,coins,dust,msg,sky,zoom,angle,route,next){
 return `<div class="stonework" aria-hidden="true">${['west','east','title','spire','gargoyle','chain','pendant','web','vanitas','sw','se'].map(n=>image(n)).join('')}</div>
 <div class="watch">${b('atlasdial',image('moth','Атлас'))}<details><summary aria-label="Камера" title="Камера">${image('phases','Камера')}</summary>
 <div class="exposure">${b('left','Влево')+b('right','Вправо')+b('closer','Ближе')+b('farther','Дальше')+b('snap','Снимок')+b('resetview','Сброс')}<small aria-live="polite">${Math.round(zoom*100)}% · ${(Math.round(angle*180/Math.PI)%360+360)%360}°</small></div></details></div>
 <div class="placeName" title="${weather}">${area}　·　<time>${time}</time></div>
 <div class="money">${image('coin','Монеты')}${coins}${image('dust','Пыль')}${dust}</div>
 <nav class="plates">${toolbar}</nav>
 <div class="weather sky${sky}"></div><div class="markers">${'<button hidden></button>'.repeat(4)}</div>
 <div class="vital">Силы <span>${energy}%</span><div class="gauge"><i style="width:${energy}%"></i></div></div>
 ${msg&&next?'<div class="dispatch" role="status">'+msg+'</div>':''}<output role="status">${next?b('lead',image('journal')+next+' ›'):msg ? msg : route==='mail' ? b('deliver',image('journal')+'К Эдгару за письмом') : route==='journal' ? b('journalroute',image('album')+'Прочесть письмо') : route==='income' ? b('income',image('journal')+'Поручения и награды') : ''}</output><div class="returns">${b('tab1',image('key')+'Залы')+b('farmroute',image('garden')+'Ферма')+b('tab8',image('gear','Настройки'))}</div>`
 }
 function journal(b,h,life,place,index,tracked=false){
  const current=life.chapter, task=Living.chapters[current]
  const [title,text]=Demienne.pages[index]
  const plates=['Моль, ножницы и катушка','Конверт с сургучной печатью','Разбитая маска','Медальон с жуком','Фонарь','Часовая башня']
  const action=!task?'':Living.progress(h)[current]?b('read','Прочитать главу · +25 ☽'):
   current===0?place===2?b('postroute','Идти на почту'):b('tab0','Открыть карту'):''
  return `<div class="codex">
   <div class="signature"><img src="engraving/leaf-${index}.webp" alt="${plates[index]}" width="512" height="512">
   <div role="group" aria-label="Страницы дневника">${['I','II','III','IV','V','VI'].map((r,i)=>b('folio'+i,r,i>current,i===index)).join('')}</div></div>
   <div class="entry"><small>Записки Moth Demienne　·　${index+1} / 6</small>
   <h2>${title}</h2><p>${text}</p>${b('leaf'+index,'Читать целиком')}
   <div class="errand" ${tracked?"hidden":""}>${tracked?"":task?`<strong>${task[0]}</strong><p>${task[1]}</p>${action}`:'Тринадцатый час · Все главы прочитаны'}</div></div>
  </div><small>Знакомства ${Object.keys(h.friends).length}/10 · Экспонаты ${life.exhibits.length}/9 · Огни ${Object.keys(h.lights).length}/4</small>
  <div class="memories">${life.memories.map(t=>'<small>❧ '+t+'</small>').join('')}</div>`
 }
 return {nav,walk,journal}
})()
