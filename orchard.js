// The original 80 IDs are permanent save keys. Only the world coordinates change.
window.Orchard={
 layout(L){
  for(const [i,p] of L.plots.entries()){
   const row=Math.floor(i/8),col=i%8
   p.x=(col-3.5)*3.76+(col<4?-1.35:1.35)+.24*Math.sin(row*1.35)
   p.y=-13+row*3.48+(row>=5?3.7:0)+.22*Math.cos(col*1.36)
  }
 },
 meshes({mesh,face,box,taper,oak,iron,rock,light}){
  let seed=873
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const moss=[.048,.119,.066],sage=[.153,.265,.17],bone=[.79,.65,.42]
  // Wind-bent elder. Each fork carries a crown of radial leaf sprays.
  mesh('elder',()=>{
   function bough(x,y,z,X,Y,Z,r){
    const P=(u,v,w,a,t)=>[u+Math.cos(a)*t,v,w+Math.sin(a)*t]
    for(let i=0;i<7;i++){
     const a=i*.897598,b=a+.897598
     face(18,oak,P(x,y,z,a,r),P(X,Y,Z,a,r*.52),P(X,Y,Z,b,r*.52),P(x,y,z,b,r))
    }
   }
   bough(0,0,0,.47,2.1,0,.54)
   bough(.47,2.1,0,-.17,4.24,.12,.33)
   for(let j=0;j<11;j++){
    const a=2.4*j,x=Math.cos(a)*2.12,z=Math.sin(a)*1.48,h=2.8+j*.245
    bough(.35,1.96,0,x*.74,h-.9,z*.75,.195)
    bough(x*.74,h-.9,z*.75,x,h,z,.112)
    for(let i=0;i<35;i++){
     const t=i*2.39,l=.31+rand()*1.14,c=i%4?[.042,.125,.095]:[.132,.205,.157]
     const tip=(r,k,y)=>[x+Math.cos(t+k)*r,h+y,z+Math.sin(t+k)*r]
     face(28,c,tip(.04,0,.58),tip(l*.61,-.41,.2),tip(l,0,-.56*rand()),tip(l*.61,.41,.13))
    }
    if(j%2===0){
     taper(x,h-.86,z,.018,.86,iron,18,.018,4)
     taper(x,h-1.11,z,.13,.26,light,19,.11,6)
     taper(x,h-.85,z,.19,.15)
    }
   }
  })
  mesh('cypress',()=>{
   taper(0,0,0,.32,6.1,oak,18,.068)
   for(let j=0;j<7;j++){
    const r=1.86-j*.216
    for(let i=0;i<13;i++){
     const a=i*.483+j*1.85
     const edge=(b,y)=>[Math.cos(b)*r,y,Math.sin(b)*r]
     const y=.83+j*.85+rand()*.31
     face(20,moss,[0,y+3.18,0],edge(a+.34,y+.53),edge(a,y),edge(a-.35,y+.48))
    }
   }
  })
  mesh('turf',()=>{
   // Uneven banks outside the cultivable ground.
   const point=(x,z)=>[x,-.06+Math.max(0,5-Math.abs(Math.abs(x)-21))*(.15+.07*Math.sin(z*.76+x)),z]
   for(let x=-62;x<62;x+=2)for(let z=-58;z<58;z+=2)
    face(27,moss,point(x,z),point(x,z+2),point(x+2,z+2),point(x+2,z))
  })
  function herbs(x,z,h,n){
   for(let i=0;i<n;i++){
    const a=rand()*6.283,r=rand()*.63,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r,t=h*(.4+rand()*.6)
    face(28,i%4?moss:sage,[u-.09,0,v],[u+.09,0,v],[u+Math.sin(a)*.23,t,v+Math.cos(a)*.29])
   }
  }
  mesh('thicket',()=>{
   for(let j=0;j<4;j++)herbs(rand()*1.4-.7,rand()-.5,.36+rand()*.5,19)
   for(let i=0;i<5;i++){
    const x=rand()*1.8-.9,z=rand()*1.2-.6,y=.22+rand()*.24
    taper(x,0,z,.045,y,bone,28,.025,5)
    taper(x,y,z,.135,.11,i%2?bone:[.44,.102,.056],28,.035,7)
   }
  })
  mesh('briar',()=>{
   herbs(0,0,.62,40)
   for(let i=0;i<8;i++){
    const x=rand()*1.3-.65,z=rand()-.5,y=.52+rand()*.6
    taper(x,0,z,.03,y,sage,28,.02,4)
    for(let j=0;j<5;j++)taper(x+.09*Math.sin(j*1.257),y,z+.09*Math.cos(j*1.257),.07,.1,bone,28,.018,4)
   }
  })
  for(const crop of ['turnip','moon','shade'])for(let stage=1;stage<=3;stage++)mesh(crop+stage,()=>{
   for(let j=-1;j<=1;j++){
    const x=j*.77,z=j%2*.24,h=stage*.32
    herbs(x,z,h*.71,12)
    if(crop==='shade'){
     taper(x,0,z,.12,h,bone,28,.07)
     taper(x,h,z,.14*stage,h*.46,[.42,.09,.055],28,.025)
    }else if(crop==='turnip'){
     taper(x,0,z,.12,h*.43,[.49,.18,.12],28,.112*stage)
     taper(x,h*.43,z,.112*stage,h*.23,bone,28,.04)
    }else{
     taper(x,0,z,.04,h*1.43,sage,28,.03,5)
     for(let k=0;k<6;k++)taper(x+Math.sin(k*1.047)*h*.19,h*1.43,z+Math.cos(k*1.047)*h*.19,.14*h,.24*h,bone,28,.025)
    }
   }
  })
  // Leaded roof and clerestory. Reuse the same trusses for the potting shed.
  for(const glass of [true,false])mesh(glass?'glasshouse':'workshop',()=>{
   const pane=glass?[.072,.19,.19]:oak,s=glass?29:18
   box(0,0,0,6.6,.48,4.2,rock,26)
   box(0,.48,0,6.35,2.1,4,pane,s)
   for(const side of [-1,1]){
    for(let j=-3;j<=3;j++)box(j,.43,side*2.04,.082,2.21,.12)
    for(let y of [.5,1.58,2.55])box(0,y,side*2.05,6.6,.085,.12)
    for(let j=-2;j<=2;j++)box(side*3.2,.46,j,.11,2.14,.095)
    face(s,pane,[-3.4,2.61,side*2.25],[3.4,2.61,side*2.25],[3.4,4,0],[-3.4,4,0])
    face(s,pane,[side*3.16,2.56,-2],[side*3.16,2.56,2],[side*3.16,4,0])
    for(let j=-3;j<=3;j++)face(18,iron,[j-.067,2.65,side*2.25],[j+.067,2.65,side*2.25],[j+.067,4.04,0],[j-.067,4.04,0])
    taper(side*3,3.98,0,.13,.92)
    box(side*1.6,.9,2.13,.61,1.12,.08,light,19)
    box(side*1.6,.86,2.18,.065,1.22,.05)
    box(side*1.6,1.52,2.18,.66,.07,.05)
   }
   box(0,4,0,6.84,.14,.16)
   box(0,.18,2.13,1.5,2.15,.22,oak)
   for(let i=-2;i<=2;i++)box(i*.27,.2,2.26,.029,2.1,.04)
   for(let i=0;i<3;i++)box(0,0,2.41+i*.24,1.9,.38-.12*i,.28,rock,26)
  })
  mesh('spring',()=>{
   const at=(i,r,y)=>[Math.cos(i*Math.PI/8)*r,y,Math.sin(i*Math.PI/8)*r]
   for(let j=0;j<4;j++)for(let i=0;i<16;i++){
    const a=i+j*.5,b=a+.965,y=j*.32,r=j===3?1.56:1.41
    face(26,rock,at(a,r,y),at(a,r,y+.30),at(b,r,y+.30),at(b,r,y))
    face(26,rock,at(a,r,y+.30),at(a,1,y+.30),at(b,1,y+.30),at(b,r,y+.30))
    if(!j)face(29,moss,[0,.82,0],at(i,1.34,.82),at(i+1,1.34,.82))
   }
   for(const side of [-1,1]){
    box(side*1.25,1.21,0,.2,2.77,.25,oak)
    taper(side*1.25,3.98,0,.24,.71)
    face(18,oak,[-1.88,2.91,side*1.24],[1.88,2.91,side*1.24],[1.88,4,0],[-1.88,4,0])
    box(side*1.25,2.23,.24,.32,.49,.28,light,19)
   }
   box(0,2.68,0,3.31,.16,.17,oak)
   box(0,1.74,0,.038,1,.038,oak)
   taper(0,1.28,0,.24,.48,oak,18,.34)
  })
  mesh('pigeonholes',()=>{
   box(0,0,0,2.48,2.74,.34,oak)
   for(let i=0;i<6;i++)box(0,i*.53,.34,2.56,.075,.51,oak)
   for(let i=0;i<5;i++){
    box(i*.61-1.22,0,.34,.06,2.65,.5,oak)
    if(i<4)for(let k=0;k<5;k++)if(rand()>.24){
     const x=i*.61-.91,y=k*.53+.08
     box(x,y,.41,.42,.09+rand()*.21,.38,bone,28)
     box(x,y+.04,.615,.09,.08,.04,[.4,.046,.026],28)
    }
   }
  })
 },
 batches(scene){
  const groups=new Map()
  for(const {asset,x,y,z=0,rot=0} of scene){
   if(!groups.has(asset))groups.set(asset,[])
   groups.get(asset).push(x,z,-y,rot*Math.PI/180)
  }
  for(const [id,list] of groups)groups.set(id,new Float32Array(list))
  return groups
 },
 populate(scene,L,state){
  const put=(name,x,y,z=0,rot=0)=>scene.push({asset:'hollow-'+name,x,y,z,rot})
  put('spring',12,-21)
  put('glasshouse',6.9,-19)
  put('workshop',-10,26.8)
  put('elder',-.26,23.5)
  for(const side of [-1,1]){
   for(let j=0;j<12;j++){
    const y=j*4-22
    put(j%3?'cypress':'ash',side*(18.4+Math.sin(j)*1.3),y,.46,j*36)
    put('briar',side*16.8,y,.14,j*71)
   }
   for(let j=0;j<9;j++)put(j%4?'cypress':'ash',side*(1+j*2.6),27+Math.sin(j)*1.6,.1,j*72)
   for(let j=0;j<5;j++)put('palisade',side*(4.4+j*2.66),3.7)
   for(const y of [-15,2.6,21])put('gaslight',side*2.45,y)
   put('seat',side*5,1.8,0,side*12)
   put('elder',side*13.9,1.4,0,side*33)
   put('elder',side*16,-16,0,side*80)
   put('briar',side*12,-15.6)
   put('thicket',side*10,-15.73)
   put('seat',side*5,-15.57,0,side*16)
   put('briar',side*9,2)
  }
  for(const [i,p] of L.plots.entries()){
   const v=state.plots[p.id]
   if(v.state==='locked')put(i%3?'thicket':'briar',p.x+.54*Math.sin(i*37),p.y+.55*Math.cos(i*13),.015,i*73)
   if(['growing','ready'].includes(v.state)){
    const crop=['moon','shade'].includes(v.crop)?v.crop:'turnip'
    const stage=v.state==='ready'?3:v.until-Date.now()<({turnip:9,moon:16.5,shade:27.5}[crop]*1000)?2:1
    put(crop+stage,p.x,p.y,.37)
   }
  }
 },
 interact(x,y,state){
  if(Math.abs(x-6.9)<3.35&&Math.abs(y+19)<2.9){document.querySelector('[data-go=farm]').click();return true}
  if(Math.abs(x-12)<2.1&&Math.abs(y+21)<2.4){
   const plot=Object.values(state.plots).find(p=>p.state==='growing'&&!p.watered&&p.until>Date.now())
   if(plot)window.midnightFarm('water',plot)
   else document.querySelector('[data-go=farm]').click()
   return true
  }
  if(Math.abs(x+10)<3.4&&Math.abs(y-26.8)<2.45){document.querySelector('[data-nav=shop]').click();return true}
  return false
 }
}
