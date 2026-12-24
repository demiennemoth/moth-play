// Keeps the original embedded 3D assets and engine intact; extends a pinned compatible build.
(async()=>{
 try{
  const response=await fetch('index.html');
  if(!response.ok)throw Error('Не удалось загрузить исходную сцену');
  let html=await response.text();
  function replace(from,to){if(!html.includes(from))throw Error('Несовместимая версия основы: '+from.slice(0,55));html=html.replace(from,()=>to)}
  replace('<title>MOTH STUDIO · Жизнь Моли · 0.4</title>','<title>MOTH: Midnight Hollow</title>');
  replace('</head>','<link rel="stylesheet" href="midnight.css"><link rel="stylesheet" href="gothic.css?v=0.6"><script src="midnight.js?v=0.6"><\/script></head>');
  replace("const key='moth-farm-v2'","const key='moth-midnight-v1'");
  replace('JSON.parse(localStorage.getItem(key))||fresh()','JSON.parse(localStorage.getItem(key)||localStorage.getItem("moth-farm-v2"))||fresh()');
  replace("mood:'Настроение'};","mood:'Настроение',bond:'Доверие'};");
  replace('mood:3};','mood:3,bond:0};');
  replace("$('title').textContent=inside?'Дом Моли':'Сад сумерек';","$('title').textContent='MIDNIGHT HOLLOW';");
  replace("$('place').textContent=inside?'Комната · 0.4':'Задний двор · 0.4';","$('place').textContent=inside?'Дом Моли':'Сад сумерек';");
  replace("if(state.harvest){state.harvest--;adjust('food',35)}","if(state.harvest){state.harvest--;adjust('food',35);window.midnightEvent?.('feed')}");
  replace("if(mode==='wake'&&t>1.2)stop();","if(mode==='wake'&&t>1.2){stop();window.midnightEvent?.('sleep')}");
  replace("if(t>=6){stop();react('joy')}","if(t>=6){const completed=mode;stop();react('joy');window.midnightEvent?.(completed==='wash'?'wash':'play')}");
  replace("state.worn={...trial};closeCloset()","state.worn={...trial};closeCloset();window.midnightEvent?.('dress')");
  replace("state.coins-=duplicate?5:10;save();","state.coins-=duplicate?5:10;save();window.midnightEvent?.('draw');");
  replace("inside=!inside;loadPlace();","inside=!inside;loadPlace();window.midnightEvent?.(inside?'home':'yard');");
  replace("if(p.state==='locked')p.state='empty';else if(p.state==='empty'){p.state='growing';p.until=Date.now()+L.grow_seconds*1000}else if(p.state==='ready'){p.state='empty';state.harvest++;state.coins+=5;react('joy')}","if(p.state==='locked'){if(!window.midnightFarm('expand',p))return;p.state='empty'}else if(p.state==='empty'){if(!window.midnightFarm('plant',p))return;p.state='growing'}else if(p.state==='ready'){window.midnightFarm('harvest',p);p.state='empty';react('joy')}");
  replace("p.state==='growing'||moth.moving","moth.moving||portal");
  replace("if(p.state==='locked'){if(!window.midnightFarm", "if(p.state==='growing'){window.midnightFarm('water',p)}else if(p.state==='locked'){if(!window.midnightFarm");
  replace("'Растёт'],ready:","'Полить'],ready:");
  replace("updateUI();requestAnimationFrame(frame);\n})();","window.Midnight.install({state,L,owned,values,save,adjust,react,stop,travel,startJob,furniture,openCloset,pull,updateUI,focus:()=>$('focus').click(),where:()=>inside,selected:()=>selected,selectPlot:id=>{if(inside||portal||fade||fitting)return false;const p=L.plots.find(p=>p.id===id);if(!p)return false;selected=id;stop();walk(clamp(p.x,-19,19),clamp(p.y-1.64,-24,24));center={x:p.x,y:p.y};zoom=2.2;follow=false;return true},busy:()=>portal||!!fade||fitting,job:()=>job,invalidate:()=>{layerKey=''}});\nupdateUI();requestAnimationFrame(frame);\n})();");
  // Experimental Quaternius mesh: use the native renderer, not a second canvas.
  try {
    const assetResponse=await fetch('assets/quaternius/gothic_roof_test.gltf');
    if(!assetResponse.ok)throw Error('Roof asset unavailable');
    const asset=await assetResponse.json();
    if(asset.asset?.version!=='2.0'||asset.buffers.length!==1||!asset.buffers[0].uri.startsWith('data:'))throw Error('Unsupported roof asset');
    const raw=Uint8Array.from(atob(asset.buffers[0].uri.split(',')[1]),c=>c.charCodeAt(0));
    const json=new TextEncoder().encode(JSON.stringify({...asset,buffers:[{byteLength:raw.length}]}));
    const jn=(json.length+3)&~3,bn=(raw.length+3)&~3;
    const bytes=new Uint8Array(28+jn+bn),view=new DataView(bytes.buffer);
    [0x46546c67,2,bytes.length,jn,0x4e4f534a].forEach((v,i)=>view.setUint32(i*4,v,true));
    bytes.fill(32,20,20+jn);bytes.set(json,20);
    view.setUint32(20+jn,bn,true);view.setUint32(24+jn,0x004e4942,true);bytes.set(raw,28+jn);
    let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const modelAnchor='const models=Object.fromEntries(Object.entries(DATA)';
    const sceneAnchor='scene=L.placements.slice(1).map(p=>({...p}));';
    if(!html.includes(modelAnchor)||!html.includes(sceneAnchor))throw Error('Incompatible scene');
    replace(modelAnchor,'DATA.Q_RoofTest='+JSON.stringify(btoa(binary))+';\n'+modelAnchor);
    replace(sceneAnchor,sceneAnchor+'scene.push({asset:"Q_RoofTest",x:-17,y:-23,z:.39,rot:0});');
  } catch(e) { console.warn('Optional Gothic Village asset skipped:',e); }
  document.open();document.write(html);document.close();
 }catch(e){document.body.textContent='Ошибка запуска: '+e.message;}
})();
