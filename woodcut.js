window.Woodcut = (() => {
 const image = (name,alt='') => `<img class="cut-${name}" src="engraving/${name}.png" alt="${alt}" draggable="false">`
 const names=['map','home','garden','','shop','album','oracle','journal']
 const nav=(tabs,b,tab)=>tabs.map((n,j)=>j===3?'':b('tab'+j,image(names[j])+'<span>'+n+'</span>',false,j===tab)).join('')
 function walk(b,toolbar,area,time,weather,energy,coins,dust,msg,sky,zoom,angle){
 return `<div class="stonework" aria-hidden="true">${['west','east','title','spire','gargoyle','chain','pendant','web','vanitas','sw','se'].map(n=>image(n)).join('')}</div>
 <div class="watch">${b('atlasdial',image('moth','Атлас'))}<details><summary aria-label="Камера" title="Камера">${image('phases','Камера')}</summary>
 <div class="exposure">${b('left','Влево')+b('right','Вправо')+b('closer','Ближе')+b('farther','Дальше')+b('snap','Снимок')+b('resetview','Сброс')}<small aria-live="polite">${Math.round(zoom*100)}% · ${(Math.round(angle*180/Math.PI)%360+360)%360}°</small></div></details></div>
 <div class="placeName" title="${weather}">${area}　·　<time>${time}</time></div>
 <div class="money">${image('coin','Монеты')}${coins}${image('dust','Пыль')}${dust}</div>
 <nav class="plates">${toolbar}</nav>
 <div class="weather sky${sky}"></div><div class="markers">${'<button hidden></button>'.repeat(4)}</div>
 <div class="vital">Силы <span>${energy}%</span><div class="gauge"><i style="width:${energy}%"></i></div></div>
 <output role="status">${msg}</output><div class="returns">${b('exit',image('key')+'Приют')+b('tab8',image('gear')+'Настройки')}</div>`
 }
 return {nav,walk}
})()
