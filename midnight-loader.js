// Keeps the original embedded 3D assets and engine intact; extends a pinned compatible build.
(async()=>{
 try{
  // scripts/pack-scenes.py preserves the original GLBs without Base64 strings.
  async function unpack(path){
   const response=await fetch(path)
   if(!response.ok)throw Error(path)
   const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
   const raw=await new Response(stream).arrayBuffer()
   const n=new DataView(raw).getUint32(0,true)
   const [template,lengths]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n)))
   const meshes=Object.create(null)
   let offset=4+n
   for(const [id,length] of Object.entries(lengths)){
    const header=new DataView(raw,offset,length)
    if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==length)throw Error(id)
    // loadGLB expects each file to begin at byte zero.
    meshes[id]=new Uint8Array(raw.slice(offset,offset+length))
    offset+=length
   }
   if(offset!==raw.byteLength)throw Error(path)
   return {template,meshes}
  }
  let bundle,html
  if(typeof DecompressionStream==='function'&&typeof WebGL2RenderingContext!=='undefined'&&!new URLSearchParams(location.search).has('cpu')){
   try{bundle=await unpack('core.bin')}catch(e){console.warn('Loading original scene',e)}
  }
  if(bundle)html=bundle.template
  else{
   const response=await fetch('index.html')
   if(!response.ok)throw Error('Не удалось загрузить исходную сцену')
   html=await response.text()
  }
  function replace(from,to){if(!html.includes(from))throw Error('Несовместимая версия основы: '+from.slice(0,55));html=html.replace(from,()=>to)}
  replace("state:p.initial,until:p.initial==='growing'?Date.now()+8000:0","state:p.id==='P03'?'empty':'locked',until:0")
  replace("function updateUI(){let open=",`function updateUI(){
   if(window.homeEdit){
    $('action').disabled=true;$('action').textContent='Интерьер'
    $('detail').textContent=(window.homeDraft?.name||'Расстановка')+' · '+window.homeHint
    return
   }
   if(window.buildMode){
    $('action').disabled=true;$('action').textContent='Стройка'
    $('detail').innerHTML='<b>'+window.bedHint+'</b><small>Проведите по саду, чтобы сдвинуть камеру.</small>'
    return
   }
   let open=`)
  replace("selected=p?.id||null;", "if(p&&state.plots[p.id].state==='locked'){selected=null;walk(x,y);return}selected=p?.id||null;")
  replace("Выбери участок</b><small>Моль готова к работе.","Ферма Моли</b><small>Грядка — посев и сбор. Стройка — покупка и перенос.")
  replace("Создай новую грядку","Построить за 12 монет или взять со склада")
  replace('<title>MOTH STUDIO · Жизнь Моли · 0.4</title>','<title>MIDNIGHT HOLLOW · MOTH DEMIENNE</title>');
  replace('</head>','<link rel="icon" href="engraving/oracle.png"><link rel="stylesheet" href="midnight.css"><link rel="stylesheet" href="gothic.css?v=116"><link rel="stylesheet" href="renaissance.css?v=116"><link rel="stylesheet" href="hollow.css?v=116"><script src="reliquary.js?v=116"><\/script><script src="atelier.js?v=116"><\/script><script src="model-cards.js?v=116"><\/script><link rel="stylesheet" href="living.css?v=116"><link rel="manifest" href="midnight.webmanifest"><script src="intaglio.js?v=116"><\/script><script src="living.js?v=116"><\/script><link rel="stylesheet" href="grimoire.css?v=116"><link rel="stylesheet" href="theatre.css?v=116"><link rel="stylesheet" href="ossuary.css?v=116"><link rel="stylesheet" href="woodcut.css?v=116"><script src="orchard.js?v=116"><\/script><script src="village.js?v=116"><\/script><script src="woodcut.js?v=116"><\/script><script src="demienne.js?v=116"><\/script><script src="hollow.js?v=116"><\/script><script src="estate-models.js?v=116"><\/script><script src="midnight.js?v=116"><\/script></head>');
  replace("const key='moth-farm-v2'","const key='moth-midnight-v1'");
  // Runs inside the embedded engine, with access to key, fresh and state.
  function protectedStorage(){
   let baseline, damaged=false, warned=false
   function load(){
    try{
     baseline=localStorage.getItem(key)
     const raw=baseline??localStorage.getItem('moth-farm-v2')
     if(raw===null)return fresh()
     const data=JSON.parse(raw)
     if(!L.plots.every(p=>typeof data?.plots?.[p.id]?.state==='string'))throw Error('Invalid farm')
     if(baseline===null)data.importedFarm=true
     return data
    }catch{
     damaged=baseline!=null
     return fresh()
    }
   }
   function warn(reason){
    if(warned)return
    warned=true
    setTimeout(()=>{
     const box=document.createElement('dialog')
     box.id='save-warning'
     box.setAttribute('aria-label','Ошибка сохранения')
     box.style.cssText='max-width:min(26rem,85vw);background:#101010;color:#f5ead1;border:1px solid #aa946a;padding:16px;line-height:1.5'
     box.textContent=reason
     const actions=document.createElement('div')
     actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px'
     function button(label,action){
      const el=document.createElement('button')
      el.textContent=label
      el.style.cssText='height:auto;min-height:44px;padding:8px;color:inherit;background:#262421;border:1px solid #aa946a'
      el.onclick=action
      actions.append(el)
     }
     function download(raw,name){
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
      link.download=name+'.json'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),2000)
     }
     button('Скачать прогресс',()=>download(JSON.stringify(state),'Midnight-Hollow'))
     if(damaged)button('Скачать исходную запись',()=>download(baseline,'Midnight-original'))
     button('Продолжить',()=>box.close())
     box.onclose=()=>box.remove()
     box.append(actions)
     document.body.append(box)
     box.showModal()
    },0)
   }
   function unchanged(){
    if(localStorage.getItem(key)!==baseline){
     warn('Сохранение изменилось в другой вкладке. Автосохранение остановлено. Скачайте свой прогресс и обновите страницу.')
     return false
    }
    return true
   }
   window.canReplaceSave=()=>{
    if(!unchanged()){
     alert('Запись изменилась. Обновите страницу перед заменой сохранения.')
     return false
    }
    if(damaged)localStorage.setItem('moth-damaged-v1',baseline)
    return true
   }
   function save(){
    if(window.restoringHollow)return
    if(damaged)return warn('Не удалось прочитать сохранение. Исходная запись защищена от автосохранения. В настройках можно загрузить резервную копию.')
    try{
     if(!unchanged())return
     const next=JSON.stringify(state)
     if(next!==baseline)localStorage.setItem(key,next)
     baseline=next
     warned=false
    }catch{
     warn('Прогресс не сохранён. Проверьте свободное место и разрешения браузера. До закрытия игры скачайте копию.')
    }
   }
   return {load,save}
  }
  replace('let state;try{state=JSON.parse(localStorage.getItem(key))||fresh();if(!state.plots.P80)state=fresh()}catch{state=fresh()}',
   'const storageGuard=('+protectedStorage.toString()+')();let state=storageGuard.load()')
  replace('function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}','function save(){storageGuard.save()}')
  replace("mood:'Настроение'};","mood:'Настроение',bond:'Доверие'};");
  replace('mood:3};','mood:3,bond:0};');
  replace("$('title').textContent=inside?'Дом Моли':'Сад сумерек';","$('title').textContent='MIDNIGHT HOLLOW';");
  replace("$('place').textContent=inside?'Комната · 0.4':'Задний двор · 0.4';","$('place').textContent=inside?'Дом Моли':'Ферма Моли';");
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
  replace("updateUI();requestAnimationFrame(frame);\n})();","window.Midnight.install({state,L,owned,values,save,adjust,react,stop,travel,startJob,furniture,openCloset,pull,updateUI,focus:()=>$('focus').click(),where:()=>inside,returnTo:homeward=>{if(inside===homeward)return;stop();if(homeward)roomReady();fade={start:performance.now(),switched:false}},selected:()=>selected,selectPlot:id=>{if(inside||portal||fade||fitting)return false;const p=L.plots.find(p=>p.id===id);if(!p)return false;selected=id;stop();walk(clamp(p.x,-19,19),clamp(p.y-1.64,-24,24));center={x:p.x,y:p.y};zoom=2.2;follow=false;return true},busy:()=>portal||!!fade||fitting,job:()=>job,invalidate:()=>{layerKey=''}});\nupdateUI();requestAnimationFrame(frame);\n})();");
  replace("window.Midnight.install({state,L,owned,","window.Midnight.install({canvas:c,loadGLB,gl,addMesh:(id,parts)=>{if(models[id])return;models[id]=parts;if(gl)gm[id]=parts.map(primitive)},state,L,fresh,owned,");
  replace("vec3 color=uColor.rgb;",`vec3 color=uColor.rgb;
 if(surface==11){
   vec2 p=world.xz;
   vec2 uv2=vec2(p.x+p.y,p.x-p.y)*.65;
   vec2 tile=abs(fract(uv2)-.5);
   float edge=max(tile.x,tile.y);
   float r=length(p);
   float sun=abs(r-2.8-.22*cos(12.*atan(p.y,p.x)));
   float frame=min(6.5-abs(p.x),5.-abs(p.y));
   color=texture(timber,vec2(p.x*.12,p.y*.31)).rgb*vec3(.28,.22,.17);
   color*=.36+.19*mod(floor(uv2.x)+floor(uv2.y),2.)+.18*cloud+.23*grain;
   color*=1.-.6*smoothstep(.474,.5,edge);
   color+=vec3(.39,.21,.08)*(1.-smoothstep(.012,.036,min(min(sun,abs(r-3.18)),min(abs(frame-.21),abs(frame-.31)))));
   color+=vec3(.03,.055,.12)*exp(-r*r*.11);
   vec3 tint=uColor.rgb;
   float warmth=step(tint.g,tint.r);
   vec2 woodUV=vec2(p.x*.137,p.y*.362);
   vec3 parquet=pow(texture(timber,woodUV).rgb,vec3(2.2));
   vec3 marble=pow(texture(town,vec2(.504)+fract(uv2*.125)*.492).rgb,vec3(2.2));
   vec3 floorLight=mix(marble,parquet,warmth)*(.56+.31*mod(floor(uv2.x)+floor(uv2.y),2.));
   color=mix(color,floorLight*(tint*2.7+.26),.64);
   float sigil=abs(r-(2.53+.24*cos(8.*atan(p.y,p.x))));
   color+=vec3(.18,.116,.046)*(1.-smoothstep(.007,.032,sigil));
   color*=.43+.57*smoothstep(.03,1.5,frame);
   color+=vec3(.039,.084,.144)*exp(-abs(p.x+p.y*.62-1.42)*.74);
   color*=1.-.55*exp(-dot(p-vec2(0.,-2.),p-vec2(0.,-2.))*.65);
 }
 if(surface==12){
   float x=abs(mod(world.x,2.)-1.);
   float y=world.y;
   vec3 tint=uColor.rgb;
   vec2 panel=world.xy;
   float vault=abs(mod(panel.x+1.5,3.)-1.5);
   float arch=length(vec2(vault+.41,max(0.,y-1.74)));
   vec3 oak=texture(timber,panel.yx*vec2(.18,.51)).rgb;
   vec3 masonry=texture(town,vec2(.504)+fract(panel*.23)*.492).rgb;
   color=tint*mix(masonry,oak,step(tint.g,tint.r))*(.84+.37*grain);
   if(y>.47 && arch<1.46){
    float lead=abs(sin(panel.x*7.+y*4.)*sin(panel.x*7.-y*4.));
    float bars=step(.16,abs(sin(panel.x*4.37)));
    vec3 pane=mix(vec3(.08,.205,.28),vec3(.66,.308,.085),step(.23,tint.r));
    color=pane*(.24+.78*smoothstep(.035,.22,lead)*bars)*(.5+.5*noise(panel*7.));
   }
   if(y>.46)color+=vec3(.235,.157,.075)*(1.-smoothstep(.014,.049,abs(arch-1.51)));
   color*=smoothstep(-.06,.78,y);
 }`);
  replace("in vec3 world,normal,local;", "in vec3 world,normal,local; uniform vec2 uCenter; uniform float twilight;")
  replace("outColor=vec4(pow(max(color",`if(room<0.){
    vec2 p=vec2(world.x,-world.z);
    vec2 q=mod(p+vec2(9.,8.),vec2(18.,16.))-vec2(9.,8.);
    float lamp=exp(-length(vec2(abs(q.x)-4.6,q.y-1.6))*.78);
    vec2 delta=p-uCenter;
    float depth=dot(delta,vec2(-sin(orbit),cos(orbit)));
    float fog=smoothstep(3.,21.,depth);
    vec2 lake=(p-vec2(-21.7,-19.7))/vec2(2.85,1.93);
    if(surface==13 && length(lake)<1.){
      float wave=sin(p.y*35.+sin(p.x*3.)+twilight*2.);
      color=vec3(.018,.056,.136)+vec3(.21,.31,.43)*smoothstep(.72,1.,wave)*exp(-lake.x*lake.x*6.);
      color+=vec3(.09,.17,.18)*smoothstep(.84,1.,length(lake));
    }else if(surface==13){
      vec2 uvRock=p*vec2(.153,.195);
      float radius=length(q-vec2(0.,-1.55));
      if(abs(radius-2.36)<.19)uvRock=vec2(atan(q.x,q.y+1.55)*1.91,(radius-2.36)*.26);
      vec3 rock=texture(town,vec2(.004,.504)+fract(uvRock)*.492).rgb;
      float wet=smoothstep(.15,.83,noise(p*2.7)+grain);
      color=pow(rock,vec3(2.2))*(.32+.34*wet);
      if(abs(radius-2.36)<.19)color=color*1.62+vec3(.047,.031,.023);
      color*=1.-.76*exp(-dot(q-vec2(0.,-2.),q-vec2(0.,-2.))*1.6);
      color*=1.-.8*exp(-pow(abs(q.y+5.05)*2.,2.))*smoothstep(.75,1.3,abs(q.x));
      color*=1.-.55*smoothstep(4.,7.,abs(q.x));
      color*=1.-.6*exp(-dot(q-vec2(2.25,3.8),q-vec2(2.25,3.8))*.5);
      color+=vec3(.68,.279,.067)*wet*exp(-abs(abs(q.x)-4.6)*3.2-abs(q.y)*.36);
      if(abs(p.x-2.25)<3. && abs(p.y-2.79)<3.){
        vec2 spill=vec2(abs(p.x-2.25)-1.04,p.y-2.79);
        color+=vec3(.34,.123,.026)*wet*exp(-dot(spill,spill)*1.45);
      }
      color*=1.-.53*exp(-dot(delta+vec2(0.,2.95),delta+vec2(0.,2.95))*2.4);
    }
    if(surface==13&&length(lake)>=1.){
      // A broken stone walk survives beneath the woodland and marsh.
      float wild=step(p.x,-9.)+step(8.,p.y)+step(p.y,-8.);
      float trail=min(abs(q.x+.52*sin(q.y)),abs(q.y+1.6+.7*sin(q.x*.79)));
      float fringe=smoothstep(1.3,3.8,trail+noise(p*.83)*1.17);
      vec3 herb=texture(meadow,p*.149).rgb;
      vec3 bank=herb*mix(vec3(.051,.125,.09),vec3(.105,.085,.12),step(8.,p.y));
      color=mix(color,bank,fringe*min(1.,.33+wild*.58));
      vec2 seal=q+vec2(0.,1.55);
      float angle=atan(seal.y,seal.x);
      float arc=abs(length(seal)-2.36);
      float rune=1.-smoothstep(.017,.046,abs(arc-.086*abs(cos(18.*angle))));
      color+=vec3(.12,.32,.36)*rune*(.61+.39*cos(3.*angle-twilight));
    }
    if(surface==29){
      vec2 uv=vec2(local.x,local.y+abs(local.z)*.22);
      vec2 lead=abs(fract(vec2(uv.x*1.6+uv.y,uv.x*1.6-uv.y))-.5);
      float panes=smoothstep(.018,.056,min(lead.x,lead.y));
      float patina=noise(uv*19.)*.24+noise(uv*4.)*.52;
      color=(.22+.78*panes)*(mix(vec3(.016,.047,.061),vec3(.08,.31,.29),patina)+vec3(.43,.11,.057)*exp(-abs(local.y-1.3)*2.));
    }
    if(surface==14||surface==15){
      float a=abs(N.x)>.6?local.z/3.:local.x/4.;
      vec2 wall=vec2(a+.5,1.-local.y/(surface==15?3.612:3.234));
      vec3 paint=texture(town,vec2(surface==15?.503:.003,.003)+clamp(wall,0.,1.)*.494).rgb;
      color=pow(paint,vec3(2.2))*(.65+.21*N.z);
      color+=vec3(.68,.27,.055)*smoothstep(.15,.49,paint.r-paint.b);
    }
    if(surface==16||surface==17){
      vec2 uvRoof=vec2(local.x+local.z,local.y)*.26;
      color=pow(texture(town,vec2(.504)+fract(uvRoof)*.492).rgb,vec3(2.2))*.55;
    }
    if(surface==18){
      if(uColor.r>.06){
        vec2 plank=vec2(local.x,local.y+local.z)*.47;
        color*=.37+1.35*texture(timber,plank).rgb;
      }
      color*=.21+.28*noise(local.xy*41.);
      color+=vec3(.014,.019,.033)*max(N.y,0.);
    }
    if(surface==19)color=vec3(1.7,.74,.19);
    if(surface==26){
      float grainStone=noise(local.xy*38.);
      color=vec3(.113,.127,.164)*(.6+grainStone)*(.35+.74*max(dot(N,L),0.)+.22*abs(N.z));
    }
    if(surface==15 && local.z>1.49){
      vec2 rose=(local.xy/vec2(1.,.84)-vec2(0.,3.28))/.44;
      float radius=length(rose);
      if(radius<1.){
        float petals=cos(8.*atan(rose.y,rose.x));
        float pane=min(.84-radius,1.-petals-.13);
        float lead=max(.18-radius,min(radius-.27,pane));
        color=mix(vec3(.012,.012,.02),vec3(1.38,.46,.085)*(.86+.25*petals),smoothstep(.0,.065,lead));
      }
    }
    if(surface==26||surface==15){
      vec3 offset=vec3(abs(local.x)-1.04,local.y-1.09,local.z-2.01);
      color+=vec3(.63,.205,.037)*exp(-dot(offset,offset)*3.1)*(.94+.06*sin(5.*twilight+local.x));
    }
    if(surface==20)color=vec3(.012,.036,.044)*(.04+.65*abs(dot(N,L))+.74*noise(local.xz*36.));
    if(surface<13&&surface!=7&&surface!=8&&surface!=9){
      color=pow(max(color,vec3(0.)),vec3(.86))*vec3(.56,.64,.76);
      if(color.r>color.g*1.35)color.r=mix(color.r,color.g,.53);
    }
    color+=lamp*lamp*vec3(.26,.097,.022)*(surface==18?.08:1.)*(1.+.065*sin(twilight*4.));
    color=mix(color,vec3(.042,.069,.124)+vec3(.025)*noise(p*.7),fog*.91);
    if(surface==21){
      vec2 sky=vec2(local.x,local.y-30.);
      vec2 night=sky*.86;
      float star=smoothstep(.924,.984,noise(floor(night)*10.));
      float luna=length(sky-vec2(-3.6,3.8));
      color=vec3(.022,.048,.095)+vec3(.044,.067,.095)*noise(sky*.6)+vec3(.077,.097,.14)*exp(-luna*.5);
      color+=vec3(.52,.67,.91)*star*(1.-smoothstep(.007,.062,length(fract(night)-.5)))*(.63+.37*sin(twilight+sky.x*3.));
      color+=vec3(.58,.65,.76)*(1.-smoothstep(.83,.88,luna))*(.7+.3*noise(sky*6.));
    }
  }
  outColor=vec4(pow(max(color`);
  replace("outColor=vec4(pow(max(color",`if(room==0. && surface>=18){
    vec2 garden=world.xz;
    if(surface==27){
      vec2 p=garden;
      vec3 grass=texture(meadow,p*.126).rgb;
      float dirt=noise(p*.57)*.32+grain*.2;
      float path=min(abs(p.x-.49*sin(p.y*.59)),abs(p.y+2.17+.28*sin(p.x*.62)));
      path=min(path,abs(p.y-17.35+.46*sin(.5*p.x)));
      vec2 porch=p-vec2(-9.83,24.3);
      path=min(path,length(p-vec2(clamp(p.x,-9.8,0.),24.68+.21*sin(p.x*1.7))));
      vec3 paving=texture(town,vec2(.004,.504)+fract(p*vec2(.137,.186))*.492).rgb;
      color=mix(pow(paving,vec3(2.2))*.77,grass*vec3(.063,.14,.132)*(.52+dirt),smoothstep(.77,1.67,path+dirt));
      color+=vec3(.16,.061,.012)*exp(-dot(porch,porch)*.45);
      color*=1.-.65*smoothstep(14.,24.,abs(p.x));
      vec2 shrub=vec2(abs(p.x)-11.,p.y+2.2);
      color*=1.-.7*exp(-dot(shrub,shrub)*.14);
      vec2 beds=vec2(mod(abs(p.x)-1.35,3.76)-1.88,mod(-p.y+14.74-step(0.,-p.y)*3.7,3.48)-1.74);
      if(abs(p.x)<16.38 && abs(p.x)>1.38 && p.y<14.48 && p.y> -22.6 && abs(p.y+2.5)>1.8)
        color*=.67+.33*smoothstep(1.1,1.8,length(beds));
      vec2 roots=p-vec2(-15.4,19.45);color*=1.-.86*exp(-dot(roots,roots)*.09);
      float stream=abs(p.x-1.85*sin(p.y*.51)-5.8)-1.21+.45*noise(p*1.9);
      float basin=length((p-vec2(3.8,23.92))*vec2(.72,1.))-.33*noise(p*1.7);
      float water=min(stream+max(0.,23.9-p.y),basin-1.94);
      color=mix(vec3(.019,.065,.09)+vec3(.13,.21,.23)*pow(abs(sin(p.y*12.+noise(p*1.6)*18.+twilight)),11.)*noise(p*.56),color,smoothstep(-.18,.1,water));
      color+=vec3(.41,.19,.044)*exp(-length(vec2(abs(p.x)-1.96,p.y-14.46))*1.12);
      float apron=length(p-vec2(clamp(p.x,-10.,0.),-23.4));
      color=mix(pow(paving,vec3(2.2))*.78,color,smoothstep(.55,1.3,apron+dirt*.45));
      float shade=min(length((p-vec2(6.9,19.))*vec2(.72,1.)),length((p-vec2(-10.,-26.8))*vec2(.72,1.)));
      color*=.28+.72*smoothstep(2.05,3.55,shade);
      float shore=abs(p.x)-23.+sin(p.y*.59)+1.2*noise(p*.6);
      float ripples=sin(p.y*17.+3.*noise(p*1.6)+twilight*1.72);
      color=mix(color,vec3(.008,.024,.044)+vec3(.086,.126,.143)*smoothstep(.76,1.,ripples)*noise(p*.5),smoothstep(.0,.84,shore));
      color*=1.-.88*smoothstep(26.,44.,max(abs(p.x),abs(p.y)*.86));
      vec2 toLamp=vec2(abs(p.x)-1.72,min(abs(p.y-15.),min(abs(p.y+2.6),abs(p.y+21.))));
      color+=vec3(.46,.19,.045)*exp(-dot(toLamp,toLamp)*.48);
    }
    if(surface==39){
      float wave=sin(length(local.xz)*21.-twilight*1.35+noise(local.xz*4.));
      color=vec3(.012,.036,.048)+vec3(.056,.104,.126)*smoothstep(.72,1.,wave);
    }
    if(surface==29){
      vec2 uv=vec2(local.x,local.y+abs(local.z)*.18);
      vec2 lattice=abs(fract(vec2(uv.x*2.+uv.y*1.45,uv.x*2.-uv.y*1.45))-.5);
      float lead=1.-smoothstep(.017,.048,min(lattice.x,lattice.y));
      float bloom=noise(uv*5.)*.41+noise(uv*29.)*.26;
      color=mix(vec3(.016,.047,.058),vec3(.16,.27,.32),bloom);
      color+=vec3(.42,.19,.042)*exp(-abs(local.y-1.32)*1.7)*(.4+bloom);
      color*=1.-.75*lead;
    }
    if(surface==38){
      vec2 sh=vec2(local.x*2.15,abs(local.z)*3.25);
      sh.x+=.5*mod(floor(sh.y),2.);
      vec2 f=fract(sh);
      float lip=smoothstep(.02,.16,f.y)*smoothstep(.0,.08,f.x);
      color=vec3(.064,.061,.084)*(.52+noise(floor(sh))*.68)*(.32+.68*lip)*(.67+.53*f.y);
    }
    if(surface==28)color=uColor.rgb*(.43+.52*abs(dot(N,L))+.33*noise(local.xz*12.));
    if(surface==26)color=pow(texture(town,vec2(.504)+fract((local.xy+local.z)*.36)*.492).rgb,vec3(2.2))*.78;
    if(surface==18&&uColor.r>.04)color*=.44+texture(timber,(local.xy+local.z)*.4).rgb;

    float distanceLamp=length(vec2(abs(garden.x)-5.42,garden.y+.8));
    float pool=exp(-distanceLamp*1.15);
    if(surface==22||surface==23){
     vec2 st=surface==22?garden:local.xy+local.z;
     vec3 stone=texture(town,vec2(.004,.504)+fract(st*vec2(.19,.27))*.492).rgb;
     color=pow(stone,vec3(2.2))*(surface==22?.38:.86);
     color*=1.-.72*smoothstep(4.,10.,abs(garden.x));
     color*=1.-.8*smoothstep(3.,6.,abs(garden.y));
     color*=1.-.62*exp(-dot(garden-vec2(0.,2.),garden-vec2(0.,2.)));
    }
    if(surface==24||surface==25){
     float clod=noise(local.xz*21.)*.72+noise(local.xz*47.)*.28;
     color=(surface==24?vec3(.165,.083,.045):vec3(.045,.037,.035))*(.36+clod);
     if(surface==25)color+=vec3(.11,.18,.26)*smoothstep(.61,.79,clod);
    }
    if(surface==20)color=vec3(.018,.059,.054)*(.11+.4*facing+.9*noise(local.xz*24.));
    if(surface==19)color=vec3(1.7,.64,.18);
    color+=vec3(.46,.19,.058)*pool*(surface==18?.06:1.);
  }
  if(room>=0. && surface<18 && surface!=7 && surface!=8 && weave==0.){
    vec2 pane=world.xz+world.y*vec2(.55,-.34);
    float moon=exp(-pow(abs(pane.x+.5*pane.y-1.6)*.32,2.));
    vec2 lead=abs(fract(pane*vec2(.74,.59))-.5);
    float glass=1.-smoothstep(.42,.49,max(lead.x,lead.y));
    if(room>0.)moon*=.14+.86*glass;
    color*=vec3(.85,.90,1.08)+vec3(.12,.22,.33)*moon;
    color+=vec3(.016,.029,.065)*moon*max(N.y,0.);
    if(surface==1)color*=vec3(1.19,.88,.79)*(.95+.09*sin(local.z*76.+grain*3.));
    if(surface==2)color+=vec3(.055,.016,.043)*rim;
    if(surface==5)color*=vec3(.76,1.10,1.04);
    color*=.94+.10*noise(local.xy*95.);
    if(surface==3)color+=vec3(.13,.135,.16)*pow(1.-abs(dot(N,normalize(vec3(0.,.72,.69)))),3.);
    if(surface==4)color+=.014*rim;
  }
  outColor=vec4(pow(max(color`);
  replace("in vec3 rawPos;","uniform float orbit;uniform float room;in vec3 rawPos;")
  replace("gl_Position=vec4(x/uHalf.x", "float ox=x; x=ox*cos(orbit)-z*sin(orbit);z=ox*sin(orbit)+z*cos(orbit);gl_Position=vec4(x/uHalf.x")
  replace('(-p.y*uSin-z*uCos)/120.,1.);','(-p.y*uSin-z*uCos)/120.,room<0.?1.-.085*z-.036*p.y:1.);')
  replace('uniform float twilight;', 'uniform float twilight;uniform sampler2D town;uniform sampler2D timber;uniform sampler2D meadow;uniform float orbit;')
  replace('let prog,u,ap,an,gm=', 'if(window.Reliquary)Reliquary.tailor(models.Moth);let prog,u,ap,an,gm=')
  replace('in vec3 rawNormal;', 'in vec3 rawNormal;layout(location=5) in vec3 tint;out vec3 glaze;')
  replace('vec3 aPos=(joint','glaze=tint;vec3 aPos=(joint')
  replace('in float light;', 'in float light;in vec3 glaze;')
  replace('if(p.idx)buffer(p.idx', 'if(p.pigment){buffer(p.pigment,gl.ARRAY_BUFFER);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.UNSIGNED_BYTE,true,0,0)}if(p.idx)buffer(p.idx')
  replace('outColor=vec4(pow(max(color',`if(surface==34){outColor=vec4(.009,.007,.013,.78*exp(-dot(local.xz,local.xz)*3.76));return;}if(surface==30){
    vec3 albedo=pow(glaze,vec3(3.35))*.68;
    float slope=max(dot(N,normalize(vec3(-.43,.68,.51))),0.);
    float edgeLight=pow(1.-clamp(abs(dot(N,normalize(vec3(0.,.61,.79)))),0.,1.),3.);
    vec2 pool=world.xz-vec2(0.,-2.);
    vec3 fill=vec3(.39,.46,.64)+vec3(1.38,1.22,1.04)*slope;
    color=albedo*fill*(.86+.25*grain)+vec3(.05,.074,.12)*edgeLight;
    color+=albedo*vec3(.73,.32,.115)*exp(-dot(pool,pool)*.08);
    color+=vec3(.25,.2,.13)*pow(max(0.,dot(N,normalize(vec3(.5,.71,.47)))),36.);
    color*=.57+.43*smoothstep(0.,.64,world.y);
  }
  if(surface==31||surface==32||surface==33){
    float silk=noise(local.xy*vec2(260.,43.)+local.z*29.);
    float nap=.42+.55*abs(dot(N,L))+.18*silk;
    color=uColor.rgb*nap*vec3(.94,.96,1.12)+vec3(.085,.096,.13)*rim;
    if(surface==33)color+=vec3(.17,.115,.065)*pow(silk,2.);
  }
  if(surface==8)color+=vec3(.6,.69,.76)*pow(max(0.,dot(N,normalize(vec3(.22,.37,.9)))),32.);
  if(surface==11){
    float contact=length((world.xz-vec2(0.,1.3))*vec2(.91,1.64));
    color*=.42+.58*smoothstep(.15,1.,contact);
    if(vigil.w==0.)color+=vec3(.15,.065,.018)*exp(-pow(abs(abs(world.x)-4.6),2.)-pow(abs(world.z-.82),2.));
  }
  outColor=vec4(pow(max(color`)
  // Tile positions follow scripts/damask.py. The padded border keeps adjacent materials
  // out of the texture footprint. Use derivatives before fract to avoid seams at repeats.
  replace('uniform sampler2D town;', 'uniform vec4 vigil;uniform vec2 feet[6];uniform sampler2D livery;uniform sampler2D clothAtlas;uniform sampler2D detailAtlas;uniform sampler2D town;')
  replace('outColor=vec4(pow(max(color',`int tileId=-1;
  vec3 faceNormal=abs(cross(dFdx(local),dFdy(local)));
  vec2 st=faceNormal.y>max(faceNormal.x,faceNormal.z)?local.xz:faceNormal.x>faceNormal.z?local.zy:local.xy;
  if(weave>0.&&surface!=3&&surface!=9){
    vec2 loom=vec2(atan(local.z,local.x)*1.27324,local.y*2.7);
    vec2 swatch=vec2(mod(weave,4.),mod(floor(weave*.25),4.));
    vec3 silk=textureLod(livery,(swatch+.018+.964*fract(loom))*.25,1.6).rgb;
    float scallop=abs(fract(loom.y+.085*cos(loom.x*6.283))-.5);
    vec2 unit=abs(fract(loom*vec2(1.5,1.))-.5);
    float kind=mod(weave,4.);
    float pattern=kind<1.?scallop:kind<2.?abs(unit.x+unit.y-.31):kind<3.?abs(unit.x-.156):abs(length(unit*vec2(1.,.72))-.185);
    float seam=(1.-smoothstep(.013,.029+fwidth(pattern),pattern))*(1.-smoothstep(.06,.22,fwidth(pattern)));
    color=color*(.52+silk*1.14)+seam*vec3(.32,.204,.098)+vec3(.056,.067,.088)*rim;
  }
  if(surface==14||surface==15||surface==26){
    tileId=0;st=vec2(local.x+local.z,local.y)*.31;
  }else if(surface==16||surface==17||surface==38){
    tileId=1;st=vec2(surface==38?local.x:local.x+local.z,-local.y)*.36;
  }else if(surface==1||surface==18&&uColor.r>.04||surface==30){
    tileId=2;st=vec2(local.x+local.z*.54,local.y+local.z)*.76;
  }else if(surface==3){tileId=3;st*=1.24;}
  else if(surface==35){tileId=4;st=vec2(atan(local.z,local.x)*.63661977,local.y+length(local.xz)*.4);}
  else if(surface==11){tileId=5;st=world.xz*.19;}
  else if(surface==12){tileId=6;st=world.xy*.27;}
  else if(surface==37||surface==31){tileId=7;st*=1.5;}
  else if(surface==36||surface==2){tileId=8;st*=.81;}
  if(surface>=40&&surface<=55||surface==28||surface==18){
    int motif=surface==18?10:surface==28?15:surface-40;
    vec2 uv=st*(motif<10?1.32:.76);
    vec2 cell=vec2(float(motif%4),float(motif/4));
    float ml=clamp(log2(max(length(dFdx(uv)),length(dFdy(uv)))*256.),0.,3.);
    vec3 thread=textureLod(livery,(cell+.018+.964*fract(uv))*.25,ml).rgb;
    color*=.38+1.25*thread;
    if(motif<10)color+=.084*smoothstep(.57,.87,thread.r)*thread;
    if(surface>=40&&surface<=55){
     float sheen=pow(max(0.,dot(N,normalize(vec3(-.38,.79,.51)))),8.);
     color+=vec3(.063,.074,.096)*sheen*(.45+thread.r)+vec3(.033,.048,.067)*rim*rim;
     color*=.72+.28*smoothstep(0.,.42,local.y);
    }
  }
  if(surface==61)color=vec3(.012,.029,.049);
  if(surface==62)color=vec3(.15,.55,.73)*(.72+.24*sin(local.y*17.+local.x*9.+twilight*1.3));
  if(surface==39&&room!=0.)color=vec3(.017,.041,.059)+.078*smoothstep(.76,1.,sin(length(local.xz)*21.-twilight*1.35));
  if(surface==51&&faceNormal.y<max(faceNormal.x,faceNormal.z)){
   vec2 courses=st*vec2(2.35,5.);
   courses.x+=.5*mod(floor(courses.y),2.);
   vec2 border=abs(fract(courses)-.5);
   color=(color+.024)*(.97-.56*smoothstep(.39,.5,max(border.x,border.y)));
  }
  if(surface==4||surface==5||surface==6||surface==10){
   vec2 cut=vec2(local.x+local.z*.54,local.y-local.z*.76);
   float fleck=noise(cut*61.)-.5;
   color*=1.+.27*fleck;
   color+=vec3(.085,.096,.118)*pow(max(0.,dot(N,normalize(vec3(-.25,.62,.86)))+.1*fleck),12.);
  }
  if(surface==72){
   float ripple=sin(length(local.xz)*42.-twilight*3.+noise(local.xz*9.)*2.);
   color=vec3(.014,.092,.12)+vec3(.13,.41,.46)*smoothstep(.64,1.,ripple)+.14*abs(N.z);
  }
  if(surface==73)color=mix(vec3(.095,.012,.029),vec3(.47,.08,.134),noise(local.xz*37.));
  if(surface==20)color+=vec3(.043,.061,.072)*abs(N.y)*noise(local.xz*28.);
  if(surface==71)color=mix(vec3(.96,1.3,1.6),vec3(.065,.38,.53),smoothstep(.03,.21,abs(local.x)));
  if(surface==60){
    float soil=.31+.44*noise(local.xz*4.)+.43*noise(local.xz*32.);
    color=vec3(.118,.067,.042)*soil*(.37+.66*smoothstep(.22,.31,local.y));
  }
  if(surface==56){tileId=0;st=vec2(local.x+local.z,-local.y)*.43;}
  if(surface==57){tileId=1;st=vec2(local.z+local.x*.28,-local.y)*.51;}
  if(surface==59)color=vec3(1.34,.53,.105)*(.85+.16*noise(local.xy*17.)+.05*sin(twilight*3.));
  if(tileId>=0){
    vec2 cell=vec2(float(tileId%3),float(tileId/3));
    vec2 sampleAt=(cell*384.+8.+fract(st)*368.)/1152.;
    vec2 dx=dFdx(st)*.319444,dy=dFdy(st)*.319444;
    float lod=clamp(log2(max(.001,1152.*max(length(dx),length(dy)))),0.,4.);
    vec3 dye=textureLod(clothAtlas,sampleAt,lod).rgb;
    vec3 detail=textureLod(detailAtlas,sampleAt,lod).rgb;
    float fibre=dot(dye,vec3(.27,.58,.15));
    float diffuse=.41+.59*abs(dot(N,L));
    float relief=clamp(dot(detail.xy-.5,vec2(-.76,.94)),-.34,.34);
    float lustre=(1.-detail.z)*pow(clamp(dot(N,normalize(vec3(-.29,.62,.74)))+relief,0.,1.),9.);
    if(tileId==0){
      if(surface==56)color=dye*dye*diffuse*vec3(.69,.75,.86)*(.56+.52*smoothstep(0.,2.,local.y));
      else if(surface==26)color=mix(color,dye*dye*diffuse*vec3(.55,.61,.8),.64);
      else if(max(color.r,color.b)<.37)color*=.46+1.57*fibre;
    }
    if(tileId==1)color=dye*dye*vec3(.76,.87,1.14)*diffuse*(surface==38?.42+color*7.:vec3(1.));
    if(tileId==2)color*=mix(vec3(1.),.24+2.55*dye,surface==30?.24:.84);
    if(tileId==3)color=mix(color,dye*dye*diffuse,.49);
    if(tileId==4){
      float course=floor(local.y/.32);
      float joint=abs(fract(st.x*4.-course*.5)-.5);
      float seam=1.-.63*smoothstep(.435,.5,joint);
      color=dye*dye*diffuse*vec3(.94,1.18,1.18)*seam*(.67+.55*smoothstep(.0,1.15,local.y));
    }
    if(tileId==5)color=mix(color,color*(.21+2.9*dye),.7);
    if(tileId==6){
      float archR=length(vec2(abs(mod(world.x+1.5,3.)-1.5)+.41,max(0.,world.y-1.74)));
      if(archR>1.57||world.y<.46)color=color*(.29+2.1*dye)+.16*dye*dye;
    }
    if(tileId==7)color*=.19+1.89*fibre;
    if(tileId==8)color=color*(.45+1.89*fibre)+dye*dye*diffuse*.39;
    color=color*(1.+relief)+lustre*(tileId==3?.29:.054);
  }
  if(room>0.&&world.y<.001&&surface!=1)color*=.12;
  if(room>0.&&world.y<.14&&surface==2){
    vec2 knot=world.xz-vec2(.971,.56);
    float r=length(knot),a=atan(knot.y,knot.x);
    float braid=abs(r-1.339-.071*sin(a*22.));
    float lace=min(abs(r-1.48),min(abs(r-1.19),braid));
    float petal=abs(r-.67-.345*cos(8.*a));
    float gold=1.-smoothstep(.012,.042,min(lace,min(petal,abs(r-.224))));
    color=color*vec3(.48,.39,.62)+vec3(.25,.164,.073)*gold;
  }
  if(vigil.w!=0.){
    // Local amber pool and projected leaded window. World Z faces the viewer.
    vec3 wick=vec3(vigil.x,1.46,vigil.y)-world;
    float d2=dot(wick,wick);
    float warm=(.95+.035*sin(4.1*twilight)+.015*sin(9.2*twilight))/(1.+.42*d2);
    warm*=.36+.64*max(0.,dot(N,wick*inversesqrt(d2+.001)));
    float reach=world.z+4.88-1.6*world.y;
    float crossPane=world.x-vigil.z-reach*vigil.w;
    float ray=exp(-.51*crossPane*crossPane);
    vec2 grid=vec2(crossPane,reach*.42);
    vec2 diamond=abs(fract(vec2(grid.x+grid.y,grid.x-grid.y)*.86)-.5);
    float lead=1.-smoothstep(.41,.5,max(diamond.x,diamond.y));
    float pool=ray*(.38+.62*lead)*smoothstep(-.4,1.3,reach)*(1.-smoothstep(6.,10.,reach));
    vec3 amber=vec3(1.,.45,.14)*warm;
    vec3 blue=vec3(.38,.72,1.)*pool;
    color*=vec3(.84,.89,.97)+1.85*amber+.67*blue;
    color+=.31*amber+.085*blue;
    if(surface==11){
      float occlusion=0.;
      for(int j=0;j<6;j++){
        vec2 foot=(world.xz-feet[j])*vec2(j==1?.86:1.55,2.);
        occlusion=max(occlusion,1.-smoothstep(.03,1.6,dot(foot,foot)));
      }
      color*=1.-.63*occlusion;
    }
    if(surface==12){
      float arch=length(vec2(abs(world.x-vigil.z)+.41,max(0.,world.y-1.74)));
      if(world.y>.47&&arch<1.46)color+=ray*(color+.027)*vec3(.37,.84,1.5);
    }
  }
  // Light responds to relief in model space, keeping the engraved UI pixel sharp.
  if(vigil.z==100.){
    float px=world.x;
    float apron=world.z;
    vec2 pool=vec2(px*.34,(apron-1.)*.5);
    float spot=1.-smoothstep(.3,1.22,dot(pool,pool));
    float sidelight=abs(dot(N,vec3(.78,.28,.55)));
    float halo=1.-smoothstep(.2,4.7,abs(px));
    color*=vec3(.48,.53,.73)+vec3(.68,.57,.39)*halo+.18*sidelight;
    if(surface==18 && world.y<.1){
      float wood=sin(64.*px+2.6*sin(apron*1.72+px)+.6*sin(apron*5.));
      float radial=length(pool);
      float braid=abs(radial-.97-.023*cos(24.*atan(pool.y,pool.x)));
      float border=1.-smoothstep(.004,.016,min(braid,abs(radial-1.04)));
      color=color*(.32+.98*spot+.09*wood)+vec3(.135,.076,.026)*border;
      vec2 foot=(world.xz-vec2(vigil.x,1.85))*vec2(1.13,2.4);
      color*=.24+.76*smoothstep(.02,1.14,dot(foot,foot));
    }
    if(surface==4 && apron< -4.){
      float rib=.5+.5*cos(px*11.635);
      color*=.24+.62*rib*rib+.14*halo;
      color+=vec3(.13,.027,.014)*pow(rib,6.)*halo;
    }
    if(surface==4 && apron> -4. && world.y>.4){
      color+=vec3(.15,.125,.082)*pow(max(0.,dot(N,vec3(-.52,.62,.58))),9.);
    }
  }else if(surface!=21 && surface!=19 && surface!=34){
    float edgeLight=1.-min(1.,abs(dot(N,normalize(vec3(0.,room<0.?.39:.72,room<0.?.921:.694)))));
    float silver=edgeLight*edgeLight*max(0.,.78*N.y-.53*N.x+.14);
    float amber=max(0.,.77*N.x+.58*N.y+.18*N.z);
    if(room<0.){
      color+=vec3(.054,.093,.142)*silver*(1.-.84*abs(N.y));
      color+=vec3(.034,.014,.005)*amber*amber*max(0.,1.-abs(world.y-1.35)*.48);
    }else if(vigil.w!=0.||room>0.){
      color+=vec3(.052,.073,.102)*silver+vec3(.041,.018,.006)*amber*amber;
      if(world.y>.03)color*=.77+.23*smoothstep(.03,.46,world.y);
    }else{
      float sunpatch=smoothstep(.15,.83,noise(world.xz*.41+world.y*.08));
      color*=.92+.19*sunpatch;
      color+=vec3(.038,.076,.087)*silver+vec3(.045,.024,.009)*amber*sunpatch;
    }
  }
  outColor=vec4(pow(max(color`)
  replace('function frame(ts){',`if(gl){
   function bindMaterial(slot,name,file){
    const tile=gl.createTexture();
    gl.uniform1i(gl.getUniformLocation(prog,name),slot);
    gl.activeTexture(gl.TEXTURE0+slot);
    gl.bindTexture(gl.TEXTURE_2D,tile);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([75,81,98,255]));
    const image=new Image();
    image.onload=()=>{
      gl.activeTexture(gl.TEXTURE0+slot);
      gl.bindTexture(gl.TEXTURE_2D,tile);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
      layerKey='';
    };
    image.src='engraving/'+file;
    gl.activeTexture(gl.TEXTURE0);
   }
   bindMaterial(0,'town','village.webp');
   bindMaterial(2,'meadow','meadow.jpg');
   bindMaterial(1,'timber','wood.jpg');
   bindMaterial(5,'livery','livery.webp');bindMaterial(3,'clothAtlas','damask.webp');bindMaterial(4,'detailAtlas','relief.webp');
  }
  function frame(ts){`)
  replace("const name=animation(),time=", "const name=L.clips[window.hollowMotion]?window.hollowMotion:animation(),time=")
  replace("if(fitting){res=88;",`if(window.hollowFrame && gl){

    const W=Math.max(7,5*c.width/c.height), H=W*c.height/c.width;
    gl.uniform2f(u.uCenter,0,1.3);gl.uniform2f(u.uHalf,W,H);
    gl.uniform1f(u.uSin,.72);gl.uniform1f(u.uCos,.694);
    gl.uniform1f(u.room,0);
    const vigil=u.vigil??=gl.getUniformLocation(prog,'vigil');
    let composite=false;
    const twilight=u.twilight??=gl.getUniformLocation(prog,'twilight')
    gl.uniform1f(twilight,ts/1000);
    const orbit=u.orbit??=gl.getUniformLocation(prog,'orbit');
    window.hollowFrame(draw,actor,W,H,ts,(size,height,x,z,outdoors,rotation=0)=>{
      if(outdoors==='ordeal'){
        gl.uniform4f(vigil,x,0,100,0)
        gl.uniform2f(u.uHalf,size,size*c.height/c.width)
        gl.uniform2f(u.uCenter,0,3.5)
        gl.uniform1f(u.uSin,.38);gl.uniform1f(u.uCos,.925)
        gl.uniform1f(orbit,0);return
      }
      if(outdoors){gl.uniform1f(orbit,rotation);
        gl.uniform2f(u.uHalf,size,height);gl.uniform2f(u.uCenter,x,z);
        gl.uniform1f(u.uSin,.39);gl.uniform1f(u.uCos,.921);gl.uniform1f(u.room,-1);return
      }
      const hy=Math.max(size,size*c.height/c.width)*.84;
      gl.uniform2f(u.uHalf,hy*c.width/c.height,hy);
      gl.uniform2f(u.uCenter,0,height*.48);
    },(stamp,paint)=>{
      if(touchGPU||c.width*c.height>2500000||!allocateLayers()){paint();return}
      if(layerKey!==stamp){
        gl.bindFramebuffer(gl.FRAMEBUFFER,layers.frames[0]);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        paint();layerKey=stamp;
      }
      copyLayer(0,1,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      composite=true;
    },stage=>{
      // Fit the cornice and front rail even on wide screens.
      const halfH=Math.max(5.77,7.15*c.height/c.width);
      gl.uniform2f(u.uHalf,halfH*c.width/c.height,halfH);
      gl.uniform2f(u.uCenter,0,1.83);
      gl.uniform4fv(vigil,stage.light);
      gl.uniform2fv(u.feet??=gl.getUniformLocation(prog,'feet[0]'),stage.contacts);
    });
    gl.uniform4f(vigil,0,0,0,0);
    if(composite)copyLayer(1,2,gl.COLOR_BUFFER_BIT);
    gl.uniform1f(orbit,0);
    if(window.scenePhoto){window.scenePhoto();window.scenePhoto=null}
    requestAnimationFrame(frame);return
  }if(fitting){res=88;`);
  replace('function frame(ts){if(failed)return;', "function frame(ts){if(failed)return;if(document.getElementById('mh-cover')?.open){last=ts;requestAnimationFrame(frame);return}");
  // On tile-based mobile GPUs keep depth and all moving geometry in one render pass.
  // Adapt only the 3D drawing buffer. CSS-sized HUD and pointer projection stay unchanged.
  replace('function resize(){let d=Math.min(devicePixelRatio||1,gl&&fitting&&spin?1.15:2)', `let renderCap=1.75,slowFrames=0,fastFrames=0;
function resize(){let d=Math.min(devicePixelRatio||1,gl&&fitting&&spin?1.15:gl?renderCap:2)`)
  replace('last=ts;transition(ts);',`last=ts;
 if(gl&&elapsed>0&&!document.hidden){
   slowFrames=elapsed>.047?slowFrames+1:0;
   fastFrames=elapsed<.021?fastFrames+1:0;
   if(slowFrames>=9){renderCap=Math.max(.82,Math.min(devicePixelRatio||1,renderCap)-.24);slowFrames=0}
   if(fastFrames>=150){renderCap=Math.min(1.75,renderCap+.12);fastFrames=0}
 }
 transition(ts);`)
  replace('gl.clearColor(.056,.055,.094,1);gl.uniformMatrix4fv','gl.clearColor(0,0,0,1);gl.uniformMatrix4fv')
  replace("topView=!topView;","topView=!topView;if(gl&&!inside){follow=false;setZoom(topView?1:3.15);if(!topView)center={x:moth.x,y:moth.y+4}}")
  replace('sin=topView?1:.88-(gl&&!inside?.105*(zoom-1):0)','sin=topView?1:gl&&!inside?.57-.052*(zoom-1):.88')
  replace('portal=follow=false;zoom=1;center={x:inside?.3:0,y:0};','portal=follow=false;zoom=inside||!gl?1:3.15;center={x:inside?.3:Math.max(-6,Math.min(6,p.x)),y:inside?0:Math.max(-16,Math.min(16,p.y+4))};')
  replace('const cached=gl&&!drag','const cached=gl&&!touchGPU&&inside&&!drag')
  replace('if(gl)gl.uniform1f(u.room,inside?1:0);','if(gl){gl.uniform1f(u.room,inside?1:0);gl.uniform1f(u.twilight??=gl.getUniformLocation(prog,"twilight"),ts/1000)}')
  replace('if(!cached)scene.push(avatar);','if(gl&&!inside)scene=scene.filter(p=>p.asset!=="F06_Well"&&p.asset!=="F13_Tree"&&Math.abs(p.x-center.x)<halfX+5&&Math.abs((p.y-center.y)*sin)<halfY+7);if(!cached)scene.push(avatar);')
  replace("if(selected)outline(L.plots.find", "if(window.buildMode&&window.bedPreview)outline(L.plots.find(p=>p.id===window.bedPreview),[1,.74,.28,1],.66);else if(selected)outline(L.plots.find")
  replace('gl.clearColor(.26,.24,.31,1)','gl.clearColor(.078,.078,.078,1)')
  replace('uniform vec2 actor,bed,wardrobe;', 'uniform vec2 actor,bed,wardrobe,chair,bath,table;')
  replace("'actor','bed','wardrobe'", "'actor','bed','wardrobe','chair','bath','table'")
  replace('shadow(vec2(3.58,2.37),','shadow(chair,')
  replace('shadow(vec2(-2.65,2.92),','shadow(bath,')
  replace('shadow(vec2(.65,-3.55),','shadow(table,')
  replace('if(!inside||now<nextAuto','if(window.homeEdit||!inside||now<nextAuto')
  replace('scene=furniture();','scene=furniture().map(q=>q.id===window.homeDraft?.id?window.homeDraft:q);')
  replace('models[id]=loadGLB(source);',`models[id]=loadGLB(source);
   if(/^C[0-9]/.test(id))for(const p of models[id]){
    const n=p.weave=Number(id.slice(1))
    for(let i=0;i<p.pos.length;i+=3){
     if(n<=6)p.pos[i+1]+=.058
     else if(n<=26){p.pos[i]*=1.045;p.pos[i+2]*=1.056}
     else p.pos[i+2]+=.055
    }
   }`)
  replace("const m=pose[id==='Moth'?",`if(id==='Moth'&&part.surface===31){
    const worn=fitting?trial:state.worn
    if(part.bone==='body'&&(worn.body||worn.neck))return
    if(part.cap&&worn.head)return
   }
   const m=pose[id==='Moth'?`)
  replace('function tap(x,y){','function tap(x,y){if(inside&&window.homeEdit)return window.moveHome(x,y);if(window.buildMode&&!inside){const cell=L.plots.find(p=>Math.abs(p.x-x)<1.76&&Math.abs(p.y-y)<1.57);selected=null;window.bedEdit(cell?.id);return}if(gl&&!inside&&Orchard.interact(x,y,state)){save();updateUI();return}')
  replace('window.Midnight.install({canvas:c','const touchGPU=navigator.maxTouchPoints>0; if(gl) Orchard.layout(L);window.Midnight.install({canvas:c')
  replace('scene=L.placements.slice(1).map','scene=L.placements.slice(1).filter(p=>p.asset!=="F10_Path"&&(!gl||p.asset!=="F01_Cottage")).map(p=>gl&&p.asset==="F04_Fence"?{...p,asset:"hollow-wicket"}:p).map')
  replace('draw(L.placements[0].asset,0,0,0,0);',`if(gl){
    draw('hollow-turf',0,0,-.065);
    Orchard.populate(scene,L,state);
    for(const s of [-1,1])draw('hollow-wisp',s*5.7+Math.sin(ts*.00084),-15.56+.56*Math.cos(ts*.001),1.25+.32*Math.sin(ts*.002),ts*.035);
    for(let i=0;i<14;i++){
      const phase=ts*.00073+i*19;
      draw('hollow-Искра',Math.sin(i*37)*15+Math.cos(phase),Math.cos(i*13)*17+Math.sin(phase),.93+.47*Math.sin(phase*1.6));
    }
  }else draw(L.placements[0].asset,0,0,0,0);`)
  replace("asset:L.bed_asset,", "asset:gl?'hollow-raised':L.bed_asset,")
  replace("if(v.state==='locked')outline(p,", "if(v.state==='locked'){if(!gl||window.buildMode)outline(p,")
  replace("[.18,.15,.10,1]);else{scene.push", "(window.bedPreview===p.id?[1,.77,.25,1]:[.53,.47,.32,1]))}else{scene.push")
  replace("if(v.state==='growing'||v.state==='ready')scene.push","if(!gl&&(v.state==='growing'||v.state==='ready'))scene.push")
  replace("vec3 p=vec3(c*aPos.x", "if(surface==71)aPos.y+=abs(aPos.x)*sin(twilight*10.+uPos.x)*.97;if(surface==28)aPos.x+=.085*aPos.y*sin(twilight*1.8+uPos.x+rawPos.z*2.);vec3 p=vec3(c*aPos.x")
  replace("uniform mat4 joint;", "uniform mediump int surface;uniform float twilight;uniform mat4 joint;")
  replace("vec3 N=normalize(normal)", "vec3 N=normal*inversesqrt(max(dot(normal,normal),.0000001))")
  replace('<section id="stage">','<section id="stage"><div class="reliquary" aria-hidden="true"></div>')
  replace("'<div><span>'+label+",`'<div><span>'+window.Intaglio(({food:'feed',energy:'sleep',clean:'wash',mood:'play',bond:'pet'})[k])+label+`)
  // Preserve the model's local UVs and vertex normals for each instance.
  replace("uniform mat4 joint;", "uniform vec4 placements[64];uniform bool batching;uniform mat4 joint;")
  replace("float c=cos(uRot),s=sin(uRot);", "vec4 placement=batching?placements[gl_InstanceID]:vec4(uPos,uRot);float c=cos(placement.w),s=sin(placement.w);")
  replace("twilight*1.8+uPos.x", "twilight*1.8+placement.x")
  replace("+uPos;world=p;", "+placement.xyz;world=p;")
  replace("function drawPrimitive(p,mode,color=p.color)", "function drawPrimitive(p,mode,color=p.color,count=0)")
  replace("if(p.idx)gl.drawElements(mode,p.n,p.idx,0);else gl.drawArrays(mode,0,p.n)",`if(count){
    if(p.idx)gl.drawElementsInstanced(mode,p.n,p.idx,0,count)
    else gl.drawArraysInstanced(mode,0,p.n,count)
   }else if(p.idx)gl.drawElements(mode,p.n,p.idx,0);else gl.drawArrays(mode,0,p.n)`)
  replace("if(!cached)scene.push(avatar);",`if(gl&&!inside){
    const locations=u.locations??=gl.getUniformLocation(prog,'placements[0]')
    const batching=u.batching??=gl.getUniformLocation(prog,'batching')
    gl.uniform1i(batching,1)
    try{
     for(const [id,instances] of Orchard.batches(scene)){
      for(let offset=0;offset<instances.length;offset+=256){
       const data=instances.subarray(offset,offset+256)
       gl.uniform4fv(locations,data)
       for(const part of gm[id])drawPrimitive(part,gl.TRIANGLES,part.color,data.length/4)
      }
     }
    }finally{gl.uniform1i(batching,0)}
    scene=[]
  }
  if(!cached){if(gl&&!inside)gl.clear(gl.DEPTH_BUFFER_BIT);scene.push(avatar)}`)
  if(bundle){
   // A GPU can reject context creation even when the WebGL API is present.
   replace('try{initGL()}catch(e){', `try{initGL()}catch(e){
    const url=new URL(location.href);url.searchParams.set('cpu','1')
    location.replace(url.href);return;`)
   replace("fetch('life04/'+(room?'home.json':id+'.glb'))",
    "(room?window.midnightRoom():fetch('life04/'+id+'.glb'))")
  }
  document.open()
  if(bundle){
   window.midnightMeshes=bundle.meshes
   window.midnightRoom=async()=>{
    try{
     const {meshes}=await unpack('life04/room.bin')
     return {ok:true,json:()=>meshes}
    }catch(e){return fetch('life04/home.json')}
   }
  }
  document.write(html);document.close();
 }catch(e){
  console.error(e)
  document.body.textContent='Не удалось загрузить игру. Проверьте соединение. '
  const retry=document.createElement('button')
  retry.textContent='Повторить загрузку'
  retry.onclick=()=>location.reload()
  document.body.append(retry)
 }
})();
