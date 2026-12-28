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
    for(let i=0;i<24;i++){
     const t=i*2.39,l=.22+rand()*.84,c=i%4?[.025,.036,.044]:[.095,.098,.082]
     const tip=(r,k,y)=>[x+Math.cos(t+k)*r,h+y,z+Math.sin(t+k)*r]
     face(28,c,tip(.04,0,.58),tip(l*.61,-.16,.2),tip(l,0,-.56*rand()),tip(l*.61,.16,.13))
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
  // Bent riparian willows. Branch cross-sections rotate in the horizontal plane.
  mesh('willow',()=>{
   const bark=[.061,.049,.043]
   function stem(a,b,r,s){
    const P=(p,t,w)=>[p[0]+Math.cos(t)*w,p[1],p[2]+Math.sin(t)*w]
    for(let i=0;i<8;i++){
     const t=i*Math.PI/4,u=t+Math.PI/4
     face(18,bark,P(a,t,r),P(b,t,s),P(b,u,s),P(a,u,r))
    }
   }
   const root=[0,0,0],crook=[-.52,2.4,.15],heart=[.24,4.35,.31]
   stem(root,crook,.64,.41);stem(crook,heart,.41,.26)
   for(let j=0;j<13;j++){
    const a=2.4*j,u=Math.cos(a),v=Math.sin(a)
    stem([u*1.52,0,v*1.33],[-.18,.92,.05],.136,.32)
    const l=2.33+rand()*1.34,h=4.52+rand()*2.38
    const elbow=[l*u*.58,h-.65,l*v*.62],end=[l*u,h,l*v]
    stem(j%3?crook:heart,elbow,.19,.096);stem(elbow,end,.096,.048)
    // Slender hanging twigs support interrupted leaf trails.
    for(let a=0;a<4;a++){
     const bend=[end[0]+u*.39+(a-2)*.33,h-.32,end[2]+v*.42]
     stem(end,bend,.046,.026)
     stem(bend,[bend[0]+u*.33,h-1.6-.42*a,bend[2]+v*.32],.026,.006)
    }
    for(let k=0;k<11;k++){
     const x=end[0]+rand()*1.86-.93,z=end[2]+rand()*1.65-.82
     const drop=1+rand()*3.05,w=.026+rand()*.051
     const leaf=(f,b)=>[x+.48*u*Math.sin(3*f)+.32*f+b,h-f*drop,z+.38*v*Math.sin(3*f)+b*.68]
     const c=[[.042,.049,.061],[.084,.078,.073],[.055,.072,.076]][k%3]
     for(let q=0;q<7;q++){
      const t=q/7
      face(28,c,leaf(t,0),leaf(t+.06,w),leaf(t+.18,0),leaf(t+.058,-w))
      if(q%2===0)face(28,c,leaf(t,0),leaf(t+.055,-w),leaf(t+.107,-.15))
     }
    }
   }
  })
  // Arched yew walk. Radiating stones around an open passage.
  mesh('arbour',()=>{
   for(const side of [-1,1]){
    for(let j=0;j<7;j++)box(side*1.97,j*.405,0,.47,.397,.61,rock,26)
    for(const y of [0,.28,2.64])box(side*1.97,y,0,.68,.19,.78,rock,26)
    taper(side*1.97,2.8,0,.29,1.21,rock,26)
    box(side*1.97,1.68,.46,.24,.46,.23,light,19)
    taper(side*1.97,2.14,.46,.24,.32)
   }
   const at=(a,r,z)=>[Math.cos(a)*r,2.81+Math.sin(a)*r,z]
   for(let i=0;i<21;i++){
    const a=i*Math.PI/21,b=a+.147
    for(const z of [-.26,.26])face(26,rock,at(a,1.75,z),at(a,2.19,z),at(b,2.19,z),at(b,1.75,z))
    for(const r of [1.75,2.19])face(26,rock,at(a,r,-.26),at(a,r,.26),at(b,r,.26),at(b,r,-.26))
    for(let j=0;j<5;j++){
     const t=a+rand()*.15,h=rand()*.63
     face(28,moss,at(t,2.28,.32),at(t+.112,2.05,.34),at(t+.051,1.96-h,.37))
    }
   }
   taper(0,4.97,0,.24,.72,iron,18)
  })
  for(let n=0;n<4;n++)mesh('bank'+n,()=>{
   for(let k=0;k<8+n;k++){
    const x=rand()*2.8-1.4,z=rand()*1.75-.875
    herbs(x,z,.22+rand()*.66,10)
    if(k%3===0){
     const y=.42+rand()*.47
     taper(x,0,z,.029,y,moss,28,.02,5)
     for(let j=0;j<6;j++){
      const a=j*1.0472,c=n%2?bone:[.34,.182,.215]
      const petal=(u,r,h)=>[x+Math.cos(u)*r,y+h,z+Math.sin(u)*r]
      face(28,c,[x,y,z],petal(a-.66,.16,.13),petal(a,.22,.11),petal(a+.66,.16,.13))
     }
    }
   }
  })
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
    // Folded leaves project from the stems, with a vein along the midrib.
    for(let n=0;n<stage+1;n++){
     const a=j*1.7+n*2.4,reach=h*(.34+.077*n)
     const leaf=(t,w,lift)=>[x+reach*(t*Math.cos(a)-w*Math.sin(a)),h*(.37+lift),z+reach*(t*Math.sin(a)+w*Math.cos(a))]
     for(const side of [-1,1])face(28,side<0?sage:moss,leaf(0,0,0),leaf(.42,side*.26,.28),leaf(1,0,.42),leaf(.53,0,.36))
    }
    if(crop==='shade'){
     taper(x,h-.039,z,.139*stage,.052,bone,28,.141*stage,12)
     for(let q=0;q<7;q++){
      const a=q*.8976+j
      taper(x+.079*stage*Math.cos(a),h*1.19,z+.079*stage*Math.sin(a),.021*stage,.059*stage,bone,81,.009,6)
     }
     taper(x,0,z,.12,h,bone,28,.07)
     taper(x,h,z,.14*stage,h*.46,[.42,.09,.055],28,.025)
    }else if(crop==='turnip'){
     taper(x,0,z,.12,h*.43,[.49,.18,.12],28,.112*stage)
     taper(x,h*.43,z,.112*stage,h*.23,bone,28,.04)
    }else{
     taper(x,h*1.42,z,.1*h,h*.21,[.63,.28,.05],80,.065*h,9)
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
    face(glass?29:38,glass?pane:rock,[-3.4,2.61,side*2.25],[3.4,2.61,side*2.25],[3.4,4,0],[-3.4,4,0])
    face(s,pane,[side*3.16,2.56,-2],[side*3.16,2.56,2],[side*3.16,4,0])
    for(let j=-3;j<=3;j++)face(18,iron,[j-.067,2.65,side*2.25],[j+.067,2.65,side*2.25],[j+.067,4.04,0],[j-.067,4.04,0])
    taper(side*3,3.98,0,.13,.92)
    box(side*1.6,.9,2.13,.61,1.12,.08,light,19)
    box(side*1.6,.86,2.18,.065,1.22,.05)
    box(side*1.6,1.52,2.18,.66,.07,.05)
   }
   // Independent rooflines, corbels, lancets and a projecting entrance.
   const brass=[.36,.213,.086]
   for(const side of [-1,1]){
    box(0,2.5,side*2.23,6.96,.14,.18)
    box(0,.43,side*2.15,6.65,.12,.19,rock,26)
    for(let i=-3;i<=3;i++){
     box(i,.12,side*2.13,.21,.56,.26,rock,26)
     box(i,2.26,side*2.13,.17,.27,.21)
     if(glass)taper(i,4,0,.085,i%3?.38:1.04,iron)
    }
    for(const x of [-1.6,1.6]){
     box(x,.8,side*2.21,.88,.12,.26,rock,26)
     for(const d of [-1,1]){
      box(x+d*.34,.9,side*2.2,.073,1.13,.08)
      face(19,light,[x,2,side*2.19],[x+d*.31,2,side*2.19],[x,2.43,side*2.19])
      face(18,iron,[x,2.5,side*2.24],[x+d*.4,2,side*2.24],[x+d*.31,2,side*2.24],[x,2.4,side*2.24])
     }
    }
   }
   if(!glass){
    for(let i=-12;i<=12;i++){
     if(Math.abs(i)<4||Math.abs(Math.abs(i)-6.5)<2)continue
     box(i*.245,.57,2.073,.218,1.92,.045,oak,18)
    }
    box(-2.2,3,-.56,.74,2.1,.79,rock,26)
    for(const h of [4.67,5.02])box(-2.2,h,-.56,.94,.13,.98,rock,26)
    for(let i=1;i<=5;i++)for(const d of [-1,1]){
     const z=d*i*.45,y=4.09-i*.278
     box(0,y,z,6.92,.07,.095,rock,38)
    }
   }
   for(const d of [-1,1]){
    box(d*.84,.24,2.29,.17,2.21,.26,rock,26)
    face(26,rock,[0,3.54,1.05],[d*1.17,2.65,1.05],[d*1.17,2.65,2.78],[0,3.54,2.78])
    face(18,oak,[0,3.51,2.73],[d*1.15,2.59,2.73],[0,2.3,2.73])
    face(18,iron,[0,3.61,2.8],[d*1.23,2.64,2.8],[d*1.23,2.51,2.8],[0,3.48,2.8])
    for(const y of [.65,1.87])box(d*.46,y,2.31,.53,.085,.06)
    box(d*.13,1.18,2.34,.08,.23,.09,brass)
   }
   for(let j=0;j<16;j++){
    const pt=(i,r)=>[r*Math.cos(i*Math.PI/8),2.87+r*Math.sin(i*Math.PI/8),2.79]
    face(18,brass,pt(j,.32),pt(j+1,.32),pt(j+1,.26),pt(j,.26))
    face(19,light,pt(j,.25),pt(j+.82,.25),pt(j,0))
   }
   box(0,4,0,6.84,.14,.16)
   box(0,.18,2.13,1.5,2.15,.22,oak)
   for(let i=-2;i<=2;i++)box(i*.27,.2,2.26,.029,2.1,.04)
   for(let i=0;i<3;i++)box(0,0,2.41+i*.24,1.9,.38-.12*i,.28,rock,26)
  })
  // Preserve the original yard doorway at x=-9.825, y=-24.85.
  mesh('seamstress',()=>{
   const slate=[.068,.076,.094],lime=[.31,.29,.26]
   const stone=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,lime,56)
   function bar(x,y,X,Y,z,r,c=iron){
    const l=Math.hypot(X-x,Y-y),u=(y-Y)*r/l,v=(X-x)*r/l
    const p=(a,b,t)=>[x+(X-x)*a+b*u,y+(Y-y)*a+b*v,z+t*r]
    for(const s of [-1,1]){
     face(18,c,p(0,s,-1),p(1,s,-1),p(1,s,1),p(0,s,1))
     face(18,c,p(0,-1,s),p(1,-1,s),p(1,1,s),p(0,1,s))
    }
   }
   stone(0,0,0,5,3.28,3.68)
   for(const s of [-1,1]){
    face(56,lime,[-2.5,3.28,s*1.84],[2.5,3.28,s*1.84],[0,5.98,s*1.84])
    // Overlapping slate courses with a raised drip edge.
    for(let n=0;n<12;n++){
     const at=(k,z,h)=>[s*(2.85-.24*k),2.99+.258*k+h,z]
     face(57,slate,at(n,-2.14,0),at(n,2.14,0),at(n+1,2.14,-.024),at(n+1,-2.14,-.024))
     face(18,iron,at(n,-2.14,0),at(n,2.14,0),at(n,2.14,-.06),at(n,-2.14,-.06))
    }
    bar(0,6.12,s*2.9,2.96,2.17,.094,oak)
    bar(0,5.78,s*2.53,3.08,1.91,.083,oak)
    bar(s*.48,3.2,s*1.26,4.27,1.9,.065,oak)
    for(let j=1;j<=6;j++)bar(s*.42*j,6.03-.455*j,s*.42*j,5.77-.455*j,2.18,.026)
    const x=2.39*s
    taper(x,0,1.61,.48,3.43,rock,56,.39,12)
    for(const h of [.12,.42,2.91,3.19])taper(x,h,1.61,.49,.115,iron,18,.48,12)
    taper(x,3.38,1.61,.63,1.76,slate,57,.036,12)
    taper(x,5.13,1.61,.058,.48,iron,18,0,8)
    box(0,3.03,s*1.87,5.15,.18,.16,oak)
    for(let j=0;j<3;j++)stone(s*1.18,.17*j,2.31-.16*j,1.74,.17,1.03-.24*j)
   }
   box(0,5.99,0,.24,.18,4.49)
   stone(-1.64,4,-.78,.57,1.82,.64)
   for(const y of [5.45,5.76])box(-1.64,y,-.78,.73,.11,.82)
   for(let j=0;j<9;j++)box((j-4)*.57,0,1.846,.55,.42,.13,rock,56)
   for(const x of [-1.17,1.175]){
    const door=x>0
    box(x,.43,1.902,1.46,1.57,.097,door?oak:light,door?1:59)
    for(const s of [-1,1]){
     bar(x+.76*s,.4,x+.76*s,2.02,2,.079,oak)
     bar(x+.76*s,2,x,2.84,2,.08,oak)
     face(door?1:59,door?oak:light,[x,2.78,1.955],[x,1.99,1.955],[x+.71*s,1.99,1.955])
    }
    for(let j=-2;j<=2;j++)bar(x+j*.24,.44,x+j*.24,2.76-.26*Math.abs(j),1.978,.021,door?oak:iron)
    for(const h of [.79,1.63])bar(x-.71,h,x+.71,h,2,.033)
    if(door){
     for(const h of [.79,1.63])for(let j=0;j<6;j++)box(x-.59+j*.23,h-.023,2.041,.046,.046,.044,rock,3)
     box(x+.43,1.21,2.06,.105,.17,.105,rock,3)
    }
   }
   function rose(x,y,r,z){
    for(let j=0;j<24;j++){
     const a=j*Math.PI/12,t=a+Math.PI/12
     face(59,light,[x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(t),y+r*Math.sin(t),z])
     bar(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(t),y+r*Math.sin(t),z+.04,.05)
     if(j%3===0)bar(x,y,x+r*Math.cos(a),y+r*Math.sin(a),z+.035,.023)
    }
   }
   rose(0,4.19,.67,2.02)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4+.3927
    for(let k=0;k<8;k++){
     const petal=t=>{
      const r=.39+.221*Math.cos(t),w=.117*Math.sin(t)
      return [r*Math.cos(a)-w*Math.sin(a),4.19+r*Math.sin(a)+w*Math.cos(a)]
     }
     bar(...petal(k*.785398),...petal((k+1)*.785398),2.092,.019)
    }
   }
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     const t=.53+j*.337
     bar(-1.83,t,-.51,t+s*.63,2.05,.014)
    }
    for(let j=0;j<8;j++){
     const r=j/8
     bar(1.175+s*.84*(1-r),2+r*.91,1.175+s*.84*(.885-r),2.1+r*.91,2.05,.071,rock)
    }
   }
   box(0,.1,1.91,.23,3,.18,oak)
   taper(0,1.54,2.17,.121,.4,light,59,.157,6)
   taper(0,1.94,2.17,.24,.31)
   taper(0,1.4,2.17,.06,.14,iron,18,.17,6)
  })
  // The narrow stone troughs fit the gaps between the path and the beds.
  mesh('parterre',()=>{
   for(let j=0;j<138;j++){
    const t=j*2.39996,r=Math.sqrt((j+.5)/138),x=1.8*r*Math.cos(t),z=0.29*r*Math.sin(t)
    const y=0.357,h=.09+.26*Math.sin(j*13)**2,lean=.127*Math.sin(j*21)
    face(28,j%4?[.024,.062,.047]:[.078,.119,.081],[x-.021,y,z],[x+.021,y,z+.016],[x+lean*.49,y+h*.68,z+.038],[x+lean,y+h,z+.067])
   }
   box(0,0,0,3.8,.24,.68,rock,26)
   box(0,.24,0,3.94,.09,.78,rock,26)
   box(0,.33,0,3.72,.035,.61,oak,60)
   for(let j=0;j<39;j++){
    const x=-1.76+j*.092,z=.19*Math.sin(j*4),h=.44+.32*Math.sin(j*.19)**2
    for(const d of [-1,1]){
     const v=x+d*.16
     face(28,j%3?moss:sage,[x,.36,z],[v-.086,h,z+.09],[x+d*.23,h+.18,z],[v+.08,h,z-.086])
    }
    if(j%4===0){
     taper(x,.35,z,.018,h-.22,sage,28,.014,5)
     for(let k=0;k<5;k++){
      const pt=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
      face(28,j%12?bone:[.32,.08,.07],pt(k,0,h+.1),pt(k*1.257-.55,.09,h+.16),pt(k*1.257,.13,h+.22),pt(k*1.257+.55,.09,h+.16))
     }
    }
   }
  })
  mesh('raised',()=>{
   for(let j=0;j<12;j++){
    const a=2.4*j
    taper(1.29*Math.sin(a),.251,.97*Math.cos(a),.041+.015*Math.sin(j),.068,rock,60,.014,5)
   }
   // Deep soil furrows stop short of the mitred oak frame.
   box(0,.01,0,2.98,.22,2.38,oak,60)
   for(let n=-3;n<=3;n++){
    const x=n*.406
    for(const s of [-1,1])face(60,oak,[x,.317,-1.16],[x+s*.203,.227,-1.16],[x+s*.203,.227,1.16],[x,.317,1.16])
   }
   for(const s of [-1,1]){
    box(s*1.5,0,0,.17,.365,2.6,oak,1)
    box(0,0,s*1.22,2.88,.367,.16,oak,1)
    for(const t of [-1,1]){
     box(s*1.49,0,t*1.2,.23,.414,.238,iron,3)
     taper(s*1.49,.414,t*1.2,.058,.068,rock,3,.035,6)
    }
   }
  })
  mesh('wicket',()=>{
   for(const y of [.23,.83])box(0,y,0,3,.063,.071)
   for(let j=-3;j<=3;j++){
    const x=j*.42,h=1.14+.09*Math.cos(j*2.09)
    box(x,0,0,.047,h,.049)
    taper(x,h,0,.105,.26,iron,18,0,4)
    taper(x,h-.087,0,.066,.059,rock,3,.068,5)
    if(j<3)for(const s of [-1,1]){
     const p=(u,v)=>[x+u,.83+s*v,.028]
     face(18,iron,p(0,0),p(.21,.158),p(.21,.196),p(0,.04))
     face(18,iron,p(.21,.158),p(.42,0),p(.42,.04),p(.21,.196))
    }
   }
   box(1.47,0,0,.126,1.42,.126)
   taper(1.47,1.42,0,.134,.31,rock,3,0,4)
  })
  mesh('spring',()=>{
   const at=(i,r,y)=>[Math.cos(i*Math.PI/8)*r,y,Math.sin(i*Math.PI/8)*r]
   for(let j=0;j<4;j++)for(let i=0;i<16;i++){
    const a=i+j*.5,b=a+.965,y=j*.32,r=j===3?1.56:1.41
    face(35,rock,at(a,r,y),at(a,r,y+.30),at(b,r,y+.30),at(b,r,y))
    face(35,rock,at(a,r,y+.30),at(a,1,y+.30),at(b,1,y+.30),at(b,r,y+.30))
    if(!j)face(39,moss,[0,.82,0],at(i,1.34,.82),at(i+1,1.34,.82))
   }
   for(const side of [-1,1]){
    box(side*1.25,1.21,0,.2,2.77,.25,oak)
    taper(side*1.25,3.98,0,.24,.71)
    face(38,oak,[-1.88,2.91,side*1.24],[1.88,2.91,side*1.24],[1.88,4,0],[-1.88,4,0])
    const x=side*1.25
    taper(x,2.15,.29,.12,.43,light,19,.185,6)
    taper(x,2.58,.29,.246,.21,iron,18,.046,6)
    taper(x,2.08,.29,.155,.078,iron,18,.15,6)
    for(const s of [-1,1])box(x+s*.092,2.14,.418,.025,.46,.032)
    box(0,2.88,side*1.24,3.83,.12,.13)
    for(let j=0;j<13;j++){
     const px=(j-6)*.28
     taper(px,2.74,side*1.24,.015,.15,iron,18,.122,5)
    }
    for(let j=0;j<4;j++)box(x,1.31+j*.38,0,.236,.053,.29,iron)
    for(let j=0;j<4;j++){
     const a=j*.34,b=a+.33
     const edge=(t,r)=>[side*(1.16-.74*Math.sin(t)),2.1+r*Math.cos(t),0]
     face(18,iron,edge(a,.71),edge(b,.71),edge(b,.63),edge(a,.63))
    }
   }
   box(0,4,0,3.87,.13,.14)
   for(let j=-4;j<=4;j++)taper(j*.44,4.12,0,.095,j===0?.68:.27)
   box(0,2.68,0,3.31,.16,.17,oak)
   for(let j=-3;j<=3;j++)box(j*.071,2.56,0,.058,.24,.24,rock,3)
   for(const y of [1.32,1.65])taper(0,y,0,y===1.32?.26:.34,.043,iron,18,y===1.32?.27:.35,12)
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
  put('seamstress',-11,-22)
  put('spring',12,-21)
  put('arbour',0,-14.46)
  put('arbour',0,12.41,0,180)
  put('willow',-15.4,-19.45,0,12)
  if(globalThis.Reliquary?.ready){
   put('fallen',-10.17,-16.77,0,-13)
   put('stones',2.68,-21.22,0,-35)
   put('lamp',-8.52,-16.24,.19)
  }
  // The walks and all eighty building sites stay clear, even on an empty save.
  for(const [name,x,y,angle] of [
   ['bank1',-6.7,-18.4,6],['thicket',-7.9,-17.6,22],['bank0',-14.4,-20,85],
   ['bank2',3.3,-19.2,74],['briar',10.7,-18.7,21],['thicket',13.7,-19.2,55],
   ['thicket',-6.5,26,12],['bank2',-5.3,25.4,19],
   ['bank1',9,25.7,-14],['bank0',12,26.2,2],['briar',7.4,25.4,38],
   ['bank3',-15.6,26.8,80],['bank0',14,26.7,20]
  ])put(name,x,y,.015,angle)
  put('glasshouse',6.9,-19)
  put('workshop',-10,26.8)
  for(const side of [-1,1]){
   for(let j=0;j<12;j++){
    const y=j*4-22
    put(j===6?'willow':j===1||j===9?'elder':'ash',side*(19.8+Math.sin(j)*.57),y,.46,j*36)
    put('briar',side*18.1,y,.14,j*71)
   }
   for(let j=0;j<9;j++)if(side>0||j<2||j>5)put(j%3?'ash':'elder',side*(1+j*2.6),29+Math.sin(j)*.68,.1,j*72)
   for(const y of [-15,2.6,21])if(y!==-15)put('gaslight',side*1.72,y)
   put('parterre',side*10.4,2.94)
   put('parterre',side*12.7,-16.42)
   put('seat',side*6,2.7,0,side*12)
   if(side<0)put('parterre',-5.8,-15.71)
  }
  for(const p of L.plots){
   const v=state.plots[p.id]
   if(globalThis.buildMode&&globalThis.bedPreview===p.id&&v.state==='locked')put('raised',p.x,p.y,.09)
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
