// Local vertices, Y up. Parts of one material share a draw call.
window.Village = function(install) {
 let parts,indexed
 function batch(s,c){
  return parts[s+'/'+c]??={surface:s,color:[...c,1],pos:[],norm:[],idx:indexed?[]:null}
 }
 function face(s,c,a,b,d,e){
  const part=batch(s,c)
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((q,i)=>q-a[i])
  const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n)||1
  if(indexed){
   const j=part.pos.length/3
   part.idx.push(j,j+1,j+2)
   if(e)part.idx.push(j,j+2,j+3)
  }
  for(const p of e?(indexed?[a,b,d,e]:[a,b,d,a,d,e]):[a,b,d]){part.pos.push(...p);part.norm.push(...n.map(t=>t/len))}
 }
 const iron=[.022,.021,.028],oak=[.087,.049,.036],rock=[.135,.145,.179],light=[1,.39,.058]
 function box(x,y,z,w,h,d,c=iron,s=18){
  const p=Array.from({length:8},(_,i)=>[x+(i&1?.5:-.5)*w,y+(i&2?h:0),z+(i&4?.5:-.5)*d])
  for(const seq of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])face(s,c,...seq.map(i=>p[i]))
 }
 function taper(x,y,z,r,h,c=iron,s=18,top=0,N=8){
  const point=(i,a,b)=>[x+a*Math.cos(i*6.283185/N),b,z+a*Math.sin(i*6.283185/N)]
  for(let i=0;i<N;i++){
   if(top===0)face(s,c,point(i,r,y),point(i,0,y+h),point(i+1,r,y))
   else face(s,c,point(i,r,y),point(i,top,y+h),point(i+1,top,y+h),point(i+1,r,y))
  }
 }
 function mesh(id,f){
  parts={};indexed=id.startsWith('curio');f()
  const array=Object.values(parts)
  for(const p of array){p.pos=new Float32Array(p.pos);p.norm=new Float32Array(p.norm);if(p.idx)p.idx=new Uint16Array(p.idx)}
  if(id==='gaslight')for(let part of array)part.pos=part.pos.map((v,i)=>i%3===1?v:v*.84)
  if(['inn','chapel','postoffice'].includes(id))for(let part of array)part.pos=part.pos.map((v,i)=>i%3===1?v*.84:v)
  if(id==='seat'||id==='viaduct')for(let part of array)part.pos=part.pos.map((v,i)=>id==='seat'?v*.85:i%3===1?v*.43:v)
  install(id,array)
 }
 // Folded paper and a polygonal wax seal, facing the square.
 // Seven leaded lancets share a brass rim. The sockets match the hall jewels.
 function rose(y,z,r){
  const brass=[.68,.42,.16]
  const point=(a,d,depth=0)=>[r*d*Math.sin(a),y+r*d*Math.cos(a),z+r*depth]
  for(let i=0;i<56;i++){
   const a=i*Math.PI/28,b=(i+1)*Math.PI/28
   face(4,brass,point(a,1),point(a,.93),point(b,.93),point(b,1))
   face(61,iron,point(a,.92),point(a,0),point(b,.92))
   face(4,brass,point(a,.24,.03),point(a,.19,.03),point(b,.19,.03),point(b,.24,.03))
  }
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7
   for(const [width,depth,s,c] of [[.35,.04,4,brass],[.30,.06,62,light]]){
    face(s,c,point(a,.91,depth),point(a-width,.48,depth),point(a,.24,depth),point(a+width,.48,depth))
   }
  }
 }
 mesh('rose',()=>rose(.95,0,.95))
 // Scalloped mourning veil; the front of the porcelain mask faces +Z.
 const gilt=[.82,.47,.14]
 mesh('mourner',()=>{
  const black=[.026,.018,.046],bone=[.74,.71,.61]
  const fold=(i,r,y)=>[Math.cos(i*Math.PI/12)*r,y,Math.sin(i*Math.PI/12)*r]
  for(let i=0;i<24;i++){
   const hem=j=>fold(j,j%2?.54:.69,j%2?.17:0)
   face(84,black,hem(i),fold(i,.34,1.64),fold(i+1,.34,1.64),hem(i+1))
  }
  taper(0,1.54,0,.49,.79,black,84,.34,16)
  taper(0,2.33,0,.34,.21,black,84,.06,16)
  taper(0,1.62,.37,.075,.36,bone,81,.25,20)
  taper(0,1.98,.37,.25,.25,bone,81,.11,20)
  // Two tiers of pleats and a pearl mourning veil.
  for(let i=0;i<24;i++){
   const k=i*Math.PI/12
   taper(.5*Math.cos(k),.26+.065*Math.cos(4*k),.5*Math.sin(k),.141,1.12,black,84,.036,7)
   taper(.4*Math.cos(k),1.39+.08*Math.cos(2*k),.4*Math.sin(k),.045,.085,gilt,80,.031,7)
   if(i<13)taper(.43*Math.cos(k),1.66+.48*Math.sin(k),.39+.21*Math.sin(k),.041,.083,bone,81,.025,7)
  }
  for(const x of [-.11,.11]){
   box(x,2.053,.575,.17,.025,.048,gilt,80)
   taper(x,1.71,.576,.018,.17,gilt,80,.031,7)
   taper(x,1.63,.576,.043,.1,[.42,.012,.024],82)
   box(x,1.955,.591,.15,.077,.055,black,4)
   box(x,1.98,.625,.034,.036,.014,light,19)
   box(x,1.84,.555,.025,.13,.025,black,4)
   taper(x*3,1.03,.22,.11,.5,black,84,.14)
   taper(x*3,.83,.22,.035,.23,bone,4,.07)
  }
 })
 // The three keepsakes share a stepped plinth and spun brass mounts.

 // Lost property. Each tiny automaton has its own silhouette and brass foot.
 const ivory=[.87,.72,.49],wine=[.53,.022,.052],jade=[.035,.39,.39],ink=[.048,.024,.083]
 // The same finishes are used for cabinet pieces, seals and instruments.
 const finish=c=>c===gilt?80:c===ivory?81:c===wine?82:c===jade?83:84
 function spindle(y,h,r,t,c,x=0,z=0){
  const m=finish(c),n=20
  taper(x,y,z,r,h,c,m,t,n)
  const pt=(i,d,k)=>[x+d*Math.cos(i*2*Math.PI/n),k,z+d*Math.sin(i*2*Math.PI/n)]
  for(let i=0;i<n;i++){
   if(t)face(m,c,[x,y+h,z],pt(i+1,t,y+h),pt(i,t,y+h))
   if(r)face(m,c,[x,y,z],pt(i,r,y),pt(i+1,r,y))
  }
 }
 function slab(x,y,w,h,c,d=.24,z=0){box(x,y,z,w,h,d,c,finish(c))}
 function ring(x,y,r,z=0,c=gilt){
  // One shared vertex per longitude and latitude. Wrap both seams.
  const part=batch(finish(c),c),start=part.pos.length/3
  const at=(i,j)=>start+(i%28)*8+j%8
  for(let i=0;i<28;i++)for(let j=0;j<8;j++){
   const a=i*Math.PI/14,b=j*Math.PI/4,d=r*(.86+.14*Math.cos(b))
   part.pos.push(x+d*Math.cos(a),y+d*Math.sin(a),z+.14*r*Math.sin(b))
   part.norm.push(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b))
   part.idx.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1))
  }
 }
 function gem(x,y,r,c,z=0){
  spindle(y-r,r,.006,r,c,x,z);spindle(y,r,r,0,c,x,z)
 }
 function eye(x,y,r,z=.24){
  // A convex iris sits inside the bezel, including on the rear view.
  for(let i=0;i<24;i++){
   const a=j=>[x+.78*r*Math.cos(j*Math.PI/12),y+.78*r*Math.sin(j*Math.PI/12),z-.007]
   const back=j=>[x+.71*r*Math.cos(j*Math.PI/12),y+.71*r*Math.sin(j*Math.PI/12),Math.max(-.04,z-.265)]
   face(80,gilt,a(i+1),a(i),back(i),back(i+1))
   face(87,ink,a(i),a(i+1),[x,y,z+.035])
   face(80,gilt,back(i+1),back(i),[x,y,Math.max(-.04,z-.265)])
  }
  ring(x,y,r,z,ivory);ring(x,y,r*.74,z+.01,jade)
  box(x,y-r*.35,z+.04,.07,r*.76,.05,light,19)
 }
 function teeth(y,n,c){
  for(let j=0;j<n;j++)spindle(y,.28,.09,0,c,(j-(n-1)/2)*.19)
 }
 function feet(){for(const x of [-.31,.31])slab(x,.14,.12,.48,gilt)}
 function cup(y,c){spindle(y,.49,.24,.55,c);spindle(y+.49,.055,.56,.56,gilt);spindle(y+.55,.009,.49,.49,ink);ring(.45,y+.29,.23)}
 function jar(y,c){spindle(y,.49,.37,.52,c);spindle(y+.49,.32,.52,.15,c);spindle(y+.81,.25,.15,.15,gilt)}
 const curios=[
  ()=>{feet();slab(0,.51,1.14,.81,ivory);envelope(0,.91,.15,1);teeth(1.32,5,gilt)},
  ()=>{spindle(.13,.25,.5,.26,wine);spindle(.38,.93,.24,.1,ivory);gem(0,1.45,.24,wine);eye(0,.63,.17)},
  ()=>{slab(0,.13,.14,1,gilt);ring(0,1.23,.43);eye(0,1.23,.24);for(const y of [.23,.47])slab(.18,y,.3,.11,gilt)},
  ()=>{cup(.18,ivory);eye(0,.49,.21,.51);teeth(.73,5,wine)},
  ()=>{jar(.18,jade);ring(.496,.64,.34);spindle(.53,.26,.16,.22,ivory,-.42);spindle(.72,.55,.21,.1,ivory,-.54);spindle(1.26,.051,.13,.13,gilt,-.54);gem(0,1.4,.15,wine)},
  ()=>{for(let i=0;i<3;i++)slab(0,.2+i*.34,1.2-i*.17,.3,i===1?ivory:wine,.73);teeth(1.2,4,ivory)},
  ()=>{for(const y of [.18,1.46])slab(0,y,1,.12,gilt);spindle(.3,.58,.4,.06,jade);spindle(.88,.58,.06,.4,ivory)},
  ()=>{feet();ring(0,.95,.64);eye(0,.95,.45);for(const x of [-.49,.49])gem(x,1.51,.19,wine)},
  ()=>{slab(0,.18,.16,1.27,ivory);spindle(.32,.54,.52,.24,wine);ring(0,1.21,.38);gem(0,1.21,.22,gilt)},
  ()=>{feet();slab(0,.53,.9,.82,ivory);for(const x of [-.2,.2])eye(x,1,.17);teeth(.42,3,wine);teeth(1.35,4,gilt)},
  ()=>{spindle(.18,.83,.62,.18,ink);gem(0,1.26,.39,ivory);eye(0,1.25,.25,.40);for(const x of [-.46,.46])ring(x,.9,.22)},
  ()=>{slab(0,.22,.85,1.34,wine,.45);slab(0,.29,.7,1.17,ink,.05,.25);ring(0,1.06,.31,.3);gem(0,.58,.17,ivory,.34)},
  ()=>{slab(0,.16,.12,1.18,gilt);for(const s of [-1,1])for(const i of [0,1])ring(s*(.29+i*.1),.59+i*.63,.29+i*.1,0,i?jade:wine);eye(0,.98,.18)},
  ()=>{spindle(.17,1.07,.33,.06,ink);ring(0,1.27,.47);eye(0,1.27,.36);for(const x of [-.45,.45])slab(x,.21,.09,.65,wine)},
  ()=>{jar(.15,ivory);teeth(1.21,3,gilt);for(const x of [-.23,.23])gem(x,.64,.14,jade,.48)},
  ()=>{spindle(.15,.83,.25,.1,ivory);spindle(.95,.5,.74,.1,wine);for(const x of [-.31,0,.31])eye(x,1.06,.12,x?.55:.625)},
  ()=>{cup(.2,jade);for(let i=0;i<8;i++)gem(.36*Math.cos(i*.785),1.24+.36*Math.sin(i*.785),.19,wine);eye(0,1.24,.24)},
  ()=>{spindle(.18,.43,.32,.57,ink);for(const x of [-.36,0,.36]){spindle(.61,.78,.13,0,jade,x);gem(x,1.36,.18,ivory)}},
  ()=>{spindle(.15,.67,.29,.12,gilt);ring(0,1.04,.68);ring(0,1.04,.48,0,jade);gem(0,1.04,.28,wine)},
  ()=>{feet();slab(0,.54,1.24,.77,ink);for(let k=-2;k<=2;k++)slab(k*.22,.59,.16,.42,ivory,.08,.15);ring(0,1.38,.33)},
  ()=>{jar(.18,wine);for(const x of [-.52,.52])ring(x,.98,.24);teeth(1.24,3,ivory);eye(0,.71,.22,.53)},
  ()=>{slab(0,.19,1.44,.14,ink,.81);spindle(.33,.86,.43,.57,ink);spindle(.38,.21,.49,.49,wine);eye(0,.87,.23,.56)},
  ()=>{feet();slab(0,.59,1.3,.51,wine);for(const x of [-.36,.36])ring(x,1.14,.36,0,ivory);teeth(.96,3,gilt)},
  ()=>{spindle(.16,.27,.54,.22,gilt);slab(0,.42,.13,.86,gilt);spindle(1.17,.54,.8,0,wine);spindle(1.13,.052,.804,.8,gilt);for(const x of [-.49,0,.49])gem(x,1.05,.14,ivory)},
  ()=>{ring(0,.84,.68,0,jade);ring(-.12,.91,.46);gem(.42,1.31,.22,ivory);teeth(.16,3,gilt)},
  ()=>{slab(0,.19,.1,1.39,gilt);for(const x of [-.38,.38]){gem(x,.92,.32,jade);ring(x,.92,.4)}gem(0,1.54,.19,wine)},
  ()=>{feet();slab(0,.45,1.25,.57,ivory);spindle(1.02,.52,.63,.18,jade);eye(0,.74,.23);gem(0,1.58,.12,gilt)},
  ()=>{jar(.16,ink);gem(0,1.5,.28,jade);ring(0,.64,.34,.54);teeth(.48,2,ivory)},
  ()=>{cup(.14,wine);spindle(.66,.65,.26,.41,ivory);teeth(1.31,4,wine);eye(0,.97,.2,.39)},
  ()=>{feet();slab(0,.49,1.36,.83,jade,.62);slab(0,1.32,1.47,.12,gilt,.68);ring(0,1.53,.24);eye(0,.91,.32,.35)}
 ]
 curios.forEach((build,i)=>mesh('curio'+i,()=>{
  // Turned pedestal, milled rim and a different arrangement of stones on each piece.
  spindle(0,.07,.63,.63,ink);spindle(.07,.025,.64,.64,gilt)
  spindle(.095,.055,.61,.53,ink);spindle(.15,.03,.55,.55,gilt);build()
  function studs(n,w,y,z,c=gilt){
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    gem(x,y,.038,c,[3,10,17,20,28].includes(i)?Math.sqrt(Math.max(.02,z*z-x*x))-.033:z)
   }
  }
  function finial(y,x=0,z=0){spindle(y,.13,.075,.035,gilt,x,z);gem(x,y+.175,.07,wine,z)}
  function wire(x0,y0,x1,y1,w=.036,z=0){
   const len=Math.hypot(x1-x0,y1-y0),dx=(y0-y1)/len,dY=(x1-x0)/len
   const pt=(x,y,j)=>[x+w*dx*Math.cos(j*Math.PI/4),y+w*dY*Math.cos(j*Math.PI/4),z+w*Math.sin(j*Math.PI/4)]
   for(let j=0;j<8;j++)face(80,gilt,pt(x0,y0,j),pt(x1,y1,j),pt(x1,y1,j+1),pt(x0,y0,j+1))
  }
  function pair(fn){for(const sign of [-1,1])fn(sign)}
  switch(i){
   case 0: pair(s=>slab(s*.52,.57,.047,.69,gilt,.045,.13));studs(5,.76,.59,.14);break
   case 1: spindle(.35,.07,.3,.3,gilt);ring(0,1.43,.2,.11);break
   case 2: slab(0,1.19,.76,.072,gilt,.068);pair(s=>ring(s*.36,1.46,.17));slab(0,.53,.27,.08,ivory);break
   case 3: spindle(.18,.065,.66,.54,jade);studs(7,.71,.64,.54);break
   case 4: slab(0,.52,.09,.19,gilt,.54,.24);spindle(.9,.06,.33,.31,gilt);ring(0,.61,.23,.49);gem(0,.61,.14,wine,.51);break
   case 5: slab(0,.15,.57,.07,gilt,.55);for(let n=0;n<3;n++)studs(6,1-n*.16,.35+n*.34,.375,n===1?wine:ivory);break
   case 6: pair(s=>{spindle(.28,1.22,.043,.043,gilt,s*.45);finial(1.58,s*.45)});spindle(.84,.09,.116,.116,gilt);break
   case 7: slab(0,.91,1.12,.08,gilt,.12);pair(s=>wire(.47*s,1.31,.49*s,1.5));for(let j=0;j<12;j++)gem(.54*Math.cos(j*Math.PI/6),.95+.54*Math.sin(j*Math.PI/6),.047,ivory,.093);break
   case 8: slab(0,1.14,.42,.09,gilt);spindle(.29,.06,.57,.57,gilt);gem(0,.21,.115,ivory);finial(1.56);break
   case 9: gem(0,.78,.08,ink,.15);studs(6,.78,.59,.135);break
   case 10: slab(0,.868,.79,.063,gilt,.09);pair(s=>wire(.17*s,1.15,.42*s,1.34,.04,.12));pair(s=>ring(s*.36,1.28,.13,.11));studs(5,.52,.33,.54);break
   case 11: pair(s=>slab(s*.37,.24,.055,1.25,gilt,.04,.27));slab(0,1.39,.8,.046,gilt,.05,.29);break
   case 12: pair(s=>{wire(0,.95,.52*s,1.35);wire(0,.95,.38*s,.48)});pair(s=>{gem(s*.39,1.22,.22,jade);gem(s*.29,.59,.16,wine)});finial(1.31);break
   case 13: pair(s=>wire(.45*s,.68,0,.4));spindle(.19,.084,.37,.31,gilt);pair(s=>gem(s*.45,.68,.102,ivory));break
   case 14: pair(s=>wire(0,.52,.22*s,.64,.062,.386));ring(0,.98,.15,.25);spindle(1.16,.06,.36,.33,jade);break
   case 15: spindle(.86,.08,.23,.41,gilt);for(let j=0;j<9;j++)gem(.37*Math.sin(j*.698),1.22,.066,ivory,.37*Math.cos(j*.698));break
   case 16: slab(0,.58,.12,.66,gilt);pair(s=>gem(s*.37,.89,.16,jade,.09));spindle(.17,.05,.48,.48,gilt);break
   case 17: slab(0,.27,.15,.15,gilt,.48,.225);studs(7,.87,.49,.47);ring(0,.37,.15,.48);break
   case 18: slab(0,1.01,1.04,.061,gilt);for(let j=0;j<8;j++)gem(.55*Math.cos(j*.785),1.04+.55*Math.sin(j*.785),.075,ivory);break
   case 19: slab(0,1.28,.092,.35,gilt);for(let j of [-2,-1,1])slab(.11+j*.22,.79,.092,.23,ink,.1,.22);gem(0,1.39,.17,jade);break
   case 20: pair(s=>wire(.29*s,.91,.52*s,.89));spindle(.34,.06,.47,.47,gilt);studs(5,.54,.39,.39,ivory);break
   case 21: slab(-.31,.43,.21,.13,gilt,.06,.38);gem(-.31,.49,.08,jade,.44);break
   case 22: slab(0,1.11,1.15,.063,gilt,.07);pair(s=>eye(.36*s,1.14,.18,.1));studs(6,1.12,.66,.15);break
   case 23: for(let j=0;j<8;j++){const a=j*Math.PI/4;spindle(.99,.23,.033,.031,gilt,.68*Math.cos(a),.68*Math.sin(a));gem(.68*Math.cos(a),.97,.057,ivory,.68*Math.sin(a))}pair(s=>slab(s*.49,1.08,.031,.2,gilt,.03));finial(1.68);break
   case 24: for(let j=0;j<6;j++)gem(.57*Math.cos(j),.84+.57*Math.sin(j),.061,gilt,.087);break
   case 25: pair(s=>wire(.39*s,1.28,.39*s,.84));slab(0,1.33,1.14,.069,gilt);pair(s=>slab(s*.39,1.21,.029,.14,ivory));break
   case 26: studs(7,.99,.52,.14);finial(1.59);break
   case 27: slab(0,1.16,.11,.43,gilt);spindle(.92,.08,.31,.26,gilt);ring(0,1.53,.32);break
   case 28: spindle(1.26,.064,.43,.43,gilt);studs(5,.51,.51,.48);break
   case 29: pair(s=>{slab(s*.48,.48,.11,.86,wine,.67);gem(s*.48,.73,.079,gilt,.35)});slab(0,.49,1.38,.066,gilt,.66);break
  }
 }))
 function mount(){
  taper(0,0,0,.98,.17,rock,26,.88,12)
  taper(0,.17,0,.84,.08,gilt,4,.84,12)
  taper(0,.25,0,.75,.39,oak,4,.57,12)
  taper(0,.64,0,.58,.1,gilt,4,.86,12)
 }
 function hoop(r,y,tilt){
  const pt=(i,d)=>[d*Math.cos(i*Math.PI/16),y+d*Math.sin(i*Math.PI/16)*Math.cos(tilt),d*Math.sin(i*Math.PI/16)*Math.sin(tilt)]
  for(let i=0;i<32;i++)face(4,gilt,pt(i,r),pt(i+1,r),pt(i+1,r-.075),pt(i,r-.075))
 }
 // Mill wheel, moon well, eclipsed dial and border spires.
 for(let id=10;id<=13;id++)mesh('shrine'+id,()=>{
  const base=(y,r,h,top,c=rock,s=26)=>taper(0,y,0,r,h,c,s,top,12)
  base(0,.82,.16,.72)
  base(.16,.71,.12,.65,gilt,4)
  base(.28,.62,.65,id===11?.62:.35)
  base(.93,.43,.12,.72,gilt,4)
  if(id===10||id===12){
   hoop(.73,1.58,0)
   if(id===10){
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     const spoke=(r,w)=>[r*Math.cos(a)-w*Math.sin(a),1.58+r*Math.sin(a)+w*Math.cos(a),.04]
     face(4,oak,spoke(.09,-.05),spoke(.9,-.09),spoke(.9,.09),spoke(.09,.05))
    }
   }else{
    hoop(.52,1.58,0)
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     box(.61*Math.cos(a),1.55+.61*Math.sin(a),0,.06,.09,.08,light,62)
    }
   }
  }else for(const side of [-1,1]){
   const x=side*.57
   box(x,1,0,.14,1.05,.17,rock,26)
   taper(x,2,0,.21,id===11?.38:.91,gilt,4)
   if(id===13)box(x,1.6,0,.49,.08,.13,gilt,4)
  }
  if(id===11){
   box(0,1.87,0,1.4,.11,.15,oak,4)
   box(0,1.45,0,.03,.43,.03,gilt,4)
   base(1.05,.54,.04,.54,light,62)
  }
 })
 mesh('ember108',()=>{
  taper(0,0,0,.02,.28,light,19,.18)
  taper(0,.28,0,.18,.39,light,19)
 })
 mesh('orrery',()=>{
  mount()
  for(const a of [-.45,.6,1.35])hoop(.99,1.72,a)
  taper(0,.74,0,.045,2.1,gilt,4,.045)
  taper(0,1.35,0,.08,.36,light,19,.35)
  taper(0,1.71,0,.35,.36,light,19,.08)
  for(const x of [-.93,.93])taper(x,1.61,0,.13,.24,light,62,.13)
 })
 mesh('sandglass',()=>{
  mount()
  for(const side of [-1,1]){
   box(side*.69,.74,0,.1,1.93,.12,gilt,4)
   taper(side*.69,2.67,0,.16,.38,gilt,4)
  }
  taper(0,.74,0,.62,.9,light,62,.065,12)
  taper(0,1.64,0,.065,.9,light,62,.62,12)
  for(const y of [.74,1.6,2.54])taper(0,y,0,y===1.6?.2:.8,.12,gilt,4,y===1.6?.2:.8,12)
 })
 mesh('votive',()=>{
  mount()
  taper(0,.74,0,.33,1.03,gilt,4,.1)
  for(let i=-2;i<=2;i++){
   const x=i*.45,y=2.24-Math.abs(i)*.31
   box(x/2,y-.12,0,Math.abs(x)+.1,.09,.11,gilt,4)
   taper(x,y-.15,0,.18,.17,gilt,4,.22)
   taper(x,y,0,.11,.52,[.9,.77,.55],4,.1)
  }
 })
 mesh('starFlame',()=>taper(0,0,0,.11,.41,light,19))
 mesh('allFlames',()=>{
  for(let i=-2;i<=2;i++){
   taper(i*.45,.62-Math.abs(i)*.31,0,.11,.41,light,19)
  }
 })
 mesh('roseStand',()=>{
  box(0,0,0,2.26,.14,.67,rock,26)
  box(0,.14,0,2.03,.32,.49,oak,4)
  box(0,.46,0,2.19,.1,.58,rock,26)
  for(const x of [-1,1]){
   box(x,.56,0,.09,1.46,.12)
   taper(x,2.02,0,.13,.43,rock,26)
   taper(x,2.45,0,.045,.13,light,19)
  }
 })
 mesh('jewel',()=>{
  for(let i=0;i<8;i++){
   const edge=a=>[.105*Math.sin(a),.105*Math.cos(a),0]
   face(19,light,[0,0,.12],edge((i+1)*Math.PI/4),edge(i*Math.PI/4))
  }
 })
 function envelope(x,y,z,w){
  const at=(a,b,d)=>[x+a*w,y+b*w,z+d*w]
  box(x,y-.29*w,z,w,.58*w,.05*w,[.69,.49,.25],4)
  face(4,[.96,.79,.51],at(-.5,.29,.03),at(0,-.11,.03),at(.5,.29,.03))
  const seal=i=>at(.094*Math.cos(i*Math.PI/6),-.06+.094*Math.sin(i*Math.PI/6),.04)
  for(let i=0;i<12;i++)face(4,[.41,.039,.018],at(0,-.06,.08),seal(i),seal(i+1))
 }
 for(let church=0;church<3;church++)mesh(church===2?'postoffice':church?'chapel':'inn',()=>{
  let h=church?4.3:3.85
  box(0,0,0,4,h,3,rock,church?15:14)
  for(let sign of [-1,1]){
   face(16,rock,[0,h+2,-1.69],[0,h+2,1.69],[2.25*sign,h-.12,1.69],[2.25*sign,h-.12,-1.69])
   face(17,rock,[-2,h,sign*1.5],[2,h,sign*1.5],[0,h+2,sign*1.5])
   for(let side of [-1,1]){
    let x=1.89*sign,z=side*1.49
    box(x,0,z,.23,h,.28,church?rock:oak)
    box(x,0,z,.38,.48,.44,rock)
    if(church){
     box(x,h,z,.23,.62,.27,rock)
     taper(x,h+.62,z,.22,1.17,iron,16)
     taper(x,h+1.79,z,.04,.48)
    }
   }
   // Recessed-looking casements on the otherwise blind side walls.
   for(const z of [-.78,.78]){
    const x=sign*2.035,y=church?1.12:2.33,height=church?1.85:.94
    box(x,y,z,.09,height,.66,oak)
    box(sign*2.09,y+.09,z,.035,height-.18,.5,light,85)
    box(sign*2.12,y,z,.046,height,.052)
    box(sign*2.12,y+height*.56,z,.045,.067,.57)
    box(sign*2.06,y-.09,z,.26,.115,.85,rock)
    box(sign*2.06,y+height,z,.21,.093,.78,church?rock:oak)
   }
   box(sign*2.02,.04,0,.13,.31,2.52,rock)
   box(sign*2.21,h-.19,0,.13,.14,3.39,oak)
   for(let j=0;j<3;j++)box(0,0,sign*(1.56+j*.13),1.55+j*.16,.27-.085*j,.17,rock)
   box(0,h,sign*1.52,4.2,.12,.17,oak)
  }
  // Recessed door and individual leaded windows, no baked light on the plaster.
  box(0,.23,1.515,1.17,1.55,.085,oak)
  for(let j=-2;j<=2;j++)box(j*.207,.26,1.57,.026,1.47,.026)
  for(const side of [-1,1]){
   box(.58*side,.23,1.57,.087,1.59,.18,oak)
   for(const y of [.48,1.46]){
    box(.41*side,y,1.62,.33,.065,.04)
    box(.29*side,y+.016,1.65,.034,.034,.032,gilt,80)
   }
  }
  box(.36,.87,1.62,.097,.24,.036,gilt,80)
  taper(.36,.96,1.69,.062,.1,gilt,80,.044)
  function pane(x,y){
   box(x,y,1.53,.54,1.08,.12)
   box(x,y+.09,1.61,.4,.87,.035,light,85)
   for(const side of [-1,1]){
    box(x+side*.238,y+.02,1.62,.06,1.01,.14,oak)
    box(x+side*.206,y+.04,1.675,.019,.96,.035,gilt,80)
   }
   box(x,y,1.64,.045,1,.05)
   for(const v of [.38,.68])box(x,y+v,1.64,.45,.05,.05)
   box(x,y,1.64,.68,.09,.22,oak)
   taper(x,y+1.08,1.54,.35,.37,iron,18,0,4)
  }
  for(const sign of [-1,1]){
   pane(1.34*sign,church?1.79:.63)
   if(!church)pane(1.34*sign,2.25)
   box(sign*1.74,0,1.53,.11,h,.12,oak)
   box(sign*.81,0,1.53,.1,h,.12,oak)
  }
  if(!church){
   box(0,2.09,1.52,4,.15,.2,oak)
   pane(0,2.25)
  }
  // Bargeboards cover the seam between the clay slopes and the gable.
  for(const side of [-1,1]){
   face(18,oak,[0,h+2.01,1.693],[side*2.26,h-.12,1.693],[side*2.26,h-.23,1.693],[0,h+1.9,1.693])
   for(const a of [.84,1.21,1.58])box(a*side,h,1.515,.065,1.94-a,.09,oak)
   if(!church)box(side*.29,h,1.515,.08,1.62,.1,oak)
  }
  box(0,h+1.96,0,.14,.12,3.54,oak)
  if(church)rose(h+.78,1.56,.63)
  if(church===1){box(0,h+1.95,0,.07,1.03,.07);box(0,h+2.6,0,.57,.07,.07)}
  if(church===2){
   const brass=[.56,.31,.095]
   // Open belfry with a flared bronze lip.
   box(0,6.17,0,.98,.14,.97,oak)
   for(const x of [-.36,.36])for(const z of [-.36,.36])box(x,6.3,z,.085,.89,.085)
   taper(0,6.5,0,.29,.16,brass,4,.19,12)
   taper(0,6.66,0,.19,.39,brass,4,.1,12)
   taper(0,6.39,0,.067,.16,brass,4,.055)
   box(0,7.05,0,1,.1,1)
   taper(0,7.15,0,.78,1.26,rock,16,0,8)
   taper(0,8.35,0,.055,.32,brass,4)
   box(0,2.86,1.87,1.53,.075,.09)
   for(const side of [-1,1]){
    box(side*.59,2.86,1.68,.06,.065,.45)
    box(side*.49,2.61,1.87,.033,.25,.033,brass,4)
    taper(side*.75,2.91,1.87,.063,.17,brass,4)
   }
   box(0,2.02,1.89,1.22,.64,.095,oak)
   for(const y of [2.02,2.63])box(0,y,1.95,1.29,.04,.055,brass,4)
   envelope(0,2.34,1.96,.91)
  }
  if(church){
   // Cut individual voussoirs on two intersecting arcs. The opening stays clear.
   function course(cx,y,r,width,start,end,count,z){
    for(let i=0;i<count;i++){
     const a=start+(end-start)*(i+.025)/count,b=start+(end-start)*(i+.975)/count
     const at=(t,l,d)=>[cx+l*Math.cos(t),y+l*Math.sin(t),d]
     const front=[at(a,r,z),at(a,r+width,z),at(b,r+width,z),at(b,r,z)]
     face(26,rock,...front)
     for(let j=0;j<4;j++){
      const p=front[j],q=front[(j+1)%4]
      face(26,rock,q,p,[p[0],p[1],1.505],[q[0],q[1],1.505])
     }
    }
   }
   const peak=Math.acos(.45/1.05)
   for(const side of [-1,1]){
    for(const [r,w,z] of [[1.05,.095,1.66],[1.15,.12,1.76]]){
     course(-side*.45,1.51,r,w,side<0?Math.PI-peak:0,side<0?Math.PI:peak,8,z)
     box(side*(r-.45+w/2),.24,1.59,w,1.27,(z-1.59)*2,rock,26)
    }
    for(const [y,w,h] of [[.23,.38,.29],[1.43,.34,.12]])box(side*.71,y,1.68,w,h,.28,rock,26)
    const x=side*1.04
    box(x,.15,1.65,.23,1.14,.28,rock,26)
    taper(x,1.29,1.65,.17,.48,rock,26)
    box(x,1.05,1.88,.085,.08,.42)
    box(x,1.13,2.01,.16,.34,.16,light,19)
    for(const y of [1.12,1.46])box(x,y,2.01,.25,.055,.25)
    taper(x,1.51,2.01,.2,.26)
    for(const s of [-1,1])box(x+s*.074,1.13,2.09,.025,.34,.025)
   }
   course(0,3.28,.435,.115,0,Math.PI*2,16,1.63)
  }
  else {
   box(1.25,h,0,.45,2.1,.42,rock)
   box(1.25,h+2.01,0,.59,.16,.56,rock)
   for(const z of [-.135,.135])taper(1.25,h+2.17,z,.11,.29,oak,18,.096)
  }
 })
 // Courtyard paving and planter surfaces have their own moonlight shader.
 mesh('cloister',()=>box(0,0,0,54,.18,22,rock,22))
 mesh('finial',()=>{
   for(const [y,w,h] of [[0,.85,.22],[.22,.71,.2],[.42,.54,1.26],[1.68,.74,.1],[1.78,.65,.14]])box(0,y,0,w,h,w,rock,23)
   taper(0,1.92,0,.4,.52,rock,23,0,4)
   taper(0,2.44,0,.075,.36)
 })
 for(const wet of [0,1])mesh(wet?'loamWet':'loam',()=>{
   box(0,0,0,1.99,.16,1.66,oak,24+wet)
   for(let j=-2;j<=2;j++)box(0,.15,j*.29,1.86,.046,.16,oak,24+wet)
   for(const sign of [-1,1]){
    box(sign*.99,0,0,.11,.23,1.83,rock,23)
    box(0,0,sign*.84,2,.22,.11,rock,23)
    for(const z of [-.84,.84]){
     box(sign*.98,0,z,.18,.27,.18,iron)
     taper(sign*.98,.27,z,.115,.14,rock,23,0,4)
    }
   }
 })
 // Folded wings share one luminous material. The vertex shader drives the hinge.
 mesh('wisp',()=>{
  for(const d of [-1,1]){
   const point=(x,y,z)=>[x*d,y,z]
   for(const wing of [1,-1]){
    const rim=[[.024,0],[.097,.12],[.21,.16],[.19,.06],[.13,.01],[.05,0]]
    const edge=([x,z])=>point(x*(wing>0?1:.74),x*.4,z*wing)
    for(let i=1;i<rim.length;i++)face(71,light,point(.039,.017,.041*wing),edge(rim[i-1]),edge(rim[i]))
   }
  }
  taper(0,-.038,0,.03,.107,light,71,0,6)
 })
 // Eroded slate outcrops, built from uneven strata along the outer tree line.
 for(let n=0;n<3;n++)mesh('ridge'+n,()=>{
  for(let j=0;j<7;j++){
   const h=.45+1.93*Math.sin(j*2.7+n)**2
   const pt=(i,k)=>{
    const a=i*Math.PI/4,r=(.78+.21*Math.sin(i*7+j))*(1-k*.19)
    return [Math.sin(j*3+n)*.33+r*Math.cos(a)+.11*k,k?h*(k*.48+.065*Math.sin(i*3+j)):-.38,j*.84-2.52+r*Math.sin(a)]
   }
   for(let i=0;i<8;i++){
    for(let k=0;k<2;k++)face(26,rock,pt(i,k),pt(i,k+1),pt(i+1,k+1),pt(i+1,k))
    face(26,rock,pt(i,2),[.22,h*1.08,j*.84-2.52],pt(i+1,2))
   }
  }
 })
 mesh('gaslight',()=>{
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   taper(.28*Math.cos(a),2.95,.28*Math.sin(a),.039,.26,gilt,80)
  }
  for(let j=0;j<4;j++)taper(0,.72+j*.32,0,.104,.043,gilt,80,.095)

  for(const d of [-1,1]){
   for(let j=0;j<12;j++){
    const p=(i,r)=>[d*(.25+r*Math.cos(i*.48)),2.22+r*Math.sin(i*.48),0]
    face(18,iron,p(j,.23),p(j+1,.23),p(j+1,.195),p(j,.195))
   }
   taper(d*.459,2.1,0,.053,.31,iron)
  }
  for(const y of [.68,.81,1.94,2.03])taper(0,y,0,.115,.065,rock,26,.091)

  for(const [y,r,h,t] of [[0,.22,.21,.2],[.21,.16,.51,.08],[.72,.063,1.53,.05],[2.25,.1,.2,.26],[3,.36,.33,.06],[3.3,.062,.27,0]])taper(0,y,0,r,h,iron,18,t)
  box(0,2.45,0,.37,.55,.37,light,19)
  for(let i of [-1,1])for(let j of [-1,1])box(i*.19,2.41,j*.19,.045,.61,.045)
  for(let y of [2.4,2.84,2.97])box(0,y,0,.44,.042,.44)
 })
 mesh('seat',()=>{
  for(const x of [-.96,.96])for(let j=0;j<3;j++)box(x,.74+j*.17,-.135,.049,.048,.045,gilt,80)

  for(const sign of [-1,1]){
   taper(sign*.96,1.16,-.24,.095,.23)
   for(let j=0;j<5;j++)box(sign*(.12+j*.209),.88,-.161,.098,.098,.032,iron)
  }

  for(let x of [-.96,.96]){box(x,0,.22,.075,.65,.075);box(x,0,-.24,.08,1.16,.08);box(x,.62,0,.08,.07,.63)}
  for(let i=0;i<3;i++){box(0,.68+i*.17,-.22,2.32,.14,.08,oak);box(0,.46,i*.18-.18,2.32,.07,.155,oak)}
 })
 mesh('palisade',()=>{
  for(let i=-6;i<=6;i++){let x=i*.21;box(x,0,0,.038,1,.038);taper(x,1,0,.076,.24)}
  for(let i=-3;i<=3;i++)taper(i*.42,.91,0,.064,.069,gilt,80,.048)
  for(let y of [.23,.83])box(0,y,0,2.65,.05,.05)
 })
 mesh('ash',()=>{
  function twig(a,length,r,heading,n,phase){
   const b=[a[0]+length*Math.sin(heading),a[1]+length*Math.cos(heading),a[2]+.32*length*Math.sin(phase)]
   const ring=(p,k,t)=>[p[0]+Math.cos(t)*k*Math.cos(heading),p[1]-Math.cos(t)*k*Math.sin(heading),p[2]+Math.sin(t)*k]
   for(let j=0;j<5;j++){
    const t=j*1.256637,s=t+1.256637
    face(86,oak,ring(a,r,t),ring(b,r*.68,t),ring(b,r*.68,s),ring(a,r,s))
   }
   if(n===2){
    taper(b[0],b[1],b[2],.058,.18,iron,18)
    if(Math.sin(phase)>.36)taper(b[0],b[1]-.12,b[2],.064,.12,wine,82,.046,6)
   }
   if(n>0){
    twig(b,length*.78,r*.7,heading+.34*Math.cos(phase*3),n-1,phase+.84)
    twig(b,length*.66,r*.54,heading+(n%2?-.72:.92),n-1,phase+2.7)
   }
  }
  twig([0,0,0],1.66,.25,.1,7,.6)
  twig([0,1.43,0],1.32,.16,-.81,6,1.8)
 })
 mesh('basin',()=>{
  const polar=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
  for(const [y,r,h,t] of [[0,1.22,.13,1.2],[.13,1.1,.24,1.17],[.37,1.21,.1,1.2],[.47,1.2,.03,1.04],[.5,1.04,-.2,1.01],[.32,.42,.15,.29],[.47,.29,.62,.16],[1.09,.22,.21,.65],[1.3,.65,.1,.66],[1.4,.66,.03,.54],[1.43,.54,-.1,.52],[1.39,.17,.48,.06]])taper(0,y,0,r,h,rock,26,t,24)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   for(const [r,y] of [[1.035,.417],[.55,1.392]])face(72,light,[0,y,0],polar(a,r,y),polar(a+Math.PI/12,r,y))
   if(i%3)continue
   const stream=(j,offset)=>polar(a+offset,.63+j*.05,1.4+.036*j-.0196*j*j)
   for(let j=0;j<8;j++)face(72,light,stream(j,-.026),stream(j,.026),stream(j+1,.02),stream(j+1,-.02))
   const [x,,z]=polar(a,1.14,0)
   taper(x,.19,z,.09,.43,rock,26,0,5)
  }
  taper(0,1.74,0,.139,.31,light,72,0,6)
 })
 mesh('heath',()=>{
   for(let j=0;j<138;j++){
    const t=j*2.39996,r=Math.sqrt((j+.5)/138),x=0.88*r*Math.cos(t),z=0.85*r*Math.sin(t)
    const y=0,h=.09+.26*Math.sin(j*13)**2,lean=.127*Math.sin(j*21)
    face(28,j%4?[.024,.062,.047]:[.078,.119,.081],[x-.021,y,z],[x+.021,y,z+.016],[x+lean*.49,y+h*.68,z+.038],[x+lean,y+h,z+.067])
   }
  for(let j=0;j<11;j++){
   const a=j*2.4,h=.46+.23*Math.sin(j*13),r=.56*Math.sqrt(j/11)
   const x=r*Math.cos(a),z=r*Math.sin(a)
   taper(x,0,z,.026,h,iron,18,.009,5)
   for(let i=0;i<9;i++){
    const u=i*2.4+a,y=.07+i*h*.096
    const leaf=(w,l,t)=>[x+l*Math.cos(u)-w*Math.sin(u),y+t,z+l*Math.sin(u)+w*Math.cos(u)]
    for(const d of [-1,1])face(20,iron,leaf(0,0,0),leaf(.066*d,.14,.08),leaf(0,.29,.126),leaf(0,.14,.096))
   }
   if(j%2)for(let k=0;k<6;k++){
    const u=k*Math.PI/3
    const bud=(t,r,v)=>[x+r*Math.cos(t),h+v,z+r*Math.sin(t)]
    face(73,light,[x,h, z],bud(u-.5,.09,.07),bud(u,.13,.16),bud(u+.5,.09,.07))
   }
  }
 })
 // Low parcel trolley. Keep the centre aisle free for the player.
 mesh('mailcart',()=>{
  const twine=[.76,.58,.32]
  for(let i=-2;i<=2;i++)box(i*.27,.42,0,.255,.09,.92,oak)
  for(const z of [-.39,.39])box(0,.34,z,1.42,.09,.11)
  for(const x of [-.56,.56]){
   box(x,.34,-.44,.075,.78,.075)
   for(const z of [-.48,.48]){
    taper(x,.18,z,.09,.2,iron,18,.065)
    box(x,.02,z,.18,.2,.11)
    box(x,.08,z+Math.sign(z)*.063,.09,.075,.025,twine,4)
   }
  }
  box(0,1.1,-.44,1.23,.075,.09,oak)
  function parcel(x,y,z,w,h,d,c){
   box(x,y,z,w,h,d,c,4)
   box(x,y-.005,z,.041,h+.014,d+.016,twine,4)
   box(x,y+h*.45,z,w+.013,.034,d+.013,twine,4)
   box(x,y+h+.002,z,w+.01,.008,.043,twine,4)
  }
  parcel(-.25,.51,0,.76,.44,.72,[.34,.16,.064])
  parcel(-.29,.96,.04,.57,.27,.54,[.53,.32,.16])
  parcel(.4,.51,.04,.46,.66,.54,[.21,.09,.056])
  envelope(.4,.99,.32,.31)
 })
 mesh('post',()=>{
   box(0,0,0,.68,1.66,.53,[.16,.045,.025])
   for(let y of [0,.15,1.22,1.59])box(0,y,0,.77,.09,.63)
   box(0,1.34,.27,.54,.07,.07)
   taper(0,1.68,0,.57,.36,oak,16,0,4)
   envelope(0,.96,.29,.45)
 })
 mesh('viaduct',()=>{
  for(let i=-3;i<=3;i++){
   let x=i*2.3
   box(x,0,0,.48,5,.65,rock)
   box(x,4.86,0,2.31,.72,.72,rock)
   for(let j=1;j<=7;j++)box(x,4+j*.125,0,.49+.029*j*j,.13,.64,rock)
  }
 })
 mesh('firmament',()=>box(0,0,0,150,90,.01,rock,21))
 mesh('fir',()=>{
  taper(0,0,0,.15,4,oak)
  for(let k=0;k<18;k++)for(let j=0;j<21;j++){
   let t=2.4*k+j*.3,d=1.16-k*.054,b=.24+k*.22
   const shoot=(a,r,h)=>[Math.cos(a)*r,h,Math.sin(a)*r]
   face(20,iron,shoot(t,d*.28,b+.93),shoot(t-.2,d*.81,b+.22),shoot(t,d*(1+.18*Math.cos(45*t)),b+.12*Math.sin(13*t)),shoot(t+.21,d*.88,b+.2))
  }
  for(let k=0;k<12;k++)for(let j=0;j<9;j++){
   let a=j*.698+k*1.3,r=.83-k*.052,y=.35+k*.31
   let f=(b,h)=>[Math.cos(b)*r,h,Math.sin(b)*r]
   face(20,[.018,.067,.058],[0,y+1.2,0],f(a-.47,y+.27),f(a,y),f(a+.47,y+.27))
  }
 })
 window.Orchard?.meshes({mesh,face,box,taper,oak,iron,rock,light})
}
