/* Original low-poly gothic furniture, native engine mesh format. */
window.EstateModels=(()=>{
const wood=[.055,.035,.045,1],silver=[.52,.49,.43,1],velvet=[.25,.045,.15,1],blue=[.045,.12,.19,1],ivory=[.72,.67,.53,1];
const catalog=[
['E01','Кресло «Реликварий»','chair',65,1.8,1.5],['E02','Кресло «Синий час»','chair',75,1.8,1.5],
['E03','Стол «Аббатство»','table',90,2.4,1.3],['E04','Стол «Алхимик»','table',100,2.4,1.3],
['E05','Шкаф «Архив»','wardrobe',120,2.1,1.7],['E06','Шкаф «Витраж»','wardrobe',140,2.1,1.7],
['E07','Кровать «Ноктюрн»','bed',160,3.2,4.6],['E08','Кровать «Склеп»','bed',180,3.2,4.6],
['E11','Кресло «Ворон»','chair',95,1.8,1.5],['E12','Кресло «Терновник»','chair',110,1.8,1.5],['E13','Стол «Часовня»','table',125,2.4,1.3],['E14','Стол «Оракул»','table',145,2.4,1.3],['E15','Шкаф «Реликвии»','wardrobe',170,2.1,1.7],['E16','Шкаф «Лунный архив»','wardrobe',190,2.1,1.7],['E17','Кровать «Аббатиса»','bed',210,3.2,4.6],['E18','Кровать «Затмение»','bed',240,3.2,4.6],['E19','Ванна «Серебряная чаша»','bath',155,3,2],['E20','Ванна «Мраморная ночь»','bath',175,3,2],
['E09','Ванна «Лунный фарфор»','bath',110,3,2],['E10','Ванна «Обсидиан»','bath',130,3,2]];
function mesh(id){const item=catalog.find(v=>v[0]===id);if(!item)return [];const [, ,type,,w,d]=item,alt=Number(id.slice(1))%2===0,cloth=alt?blue:velvet,parts=[];
function box(x,y,z,a,h,b,color){
 // Six inset panels, twelve bevels and eight corner facets. Bounds stay unchanged.
 const pos=[],norm=[],half=[a/2,h/2,b/2],cut=Math.min(.045,.31*Math.min(...half))
 const vertex=(sign,axis)=>sign.map((s,i)=>s*(half[i]-(axis===i?0:cut)))
 function patch(v,n){
  const length=Math.hypot(...n),normal=n.map(t=>t/length)
  const [u,w]=[1,2].map(j=>v[j].map((t,i)=>t-v[0][i]))
  if(n.reduce((sum,t,i)=>sum+t*(u[(i+1)%3]*w[(i+2)%3]-u[(i+2)%3]*w[(i+1)%3]),0)<0)v.reverse()
  for(let i=1;i<v.length-1;i++)for(const p of [v[0],v[i],v[i+1]]){
   pos.push(x+p[0],y+p[1],z+p[2]);norm.push(...normal)
  }
 }
 for(let i=0;i<3;i++){
  const j=(i+1)%3,k=(i+2)%3
  for(const s of [-1,1]){
   const at=(u,v)=>{const q=[];q[i]=s;q[j]=u;q[k]=v;return q}
   patch([[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>vertex(at(u,v),i)),at(0,0))
   for(const t of [-1,1]){
    const l=at(t,-1),r=at(t,1)
    patch([vertex(l,i),vertex(r,i),vertex(r,j),vertex(l,j)],at(t,0))
    if(i===0)for(const corner of [l,r])patch([0,1,2].map(axis=>vertex(corner,axis)),corner)
   }
  }
 }
 parts.push({pos:new Float32Array(pos),norm:new Float32Array(norm),idx:null,color,weave:0,surface:color===wood?1:color===ivory?54:color===velvet||color===blue?36:3})
}
function legs(height){for(const x of [-w*.42,w*.42])for(const z of [-d*.42,d*.42]){box(x,height/2,z,.16,height,.16,wood);box(x,.08,z,.23,.16,.23,silver)
 if(height>.4)for(const t of [.4,.74,.85])box(x,height*t,z,.208,.039,.208,t===.74?wood:silver)}}
function arch(z,y,width,height){for(let i=0;i<9;i++){const t=i/8,x=(t-.5)*width,hh=height*(1-Math.abs(t-.5)*1.3);box(x,y+hh/2,z,width/9+.025,hh,.13,wood);box(x,y+hh,z,width/9+.025,.07,.17,silver)}}
if(type==='chair'){legs(.65);box(0,.7,0,w,.19,d,wood);box(0,.84,0,w*.84,.18,d*.8,cloth);arch(-d*.42,.85,w,1.55);box(0,1.38,-d*.35,w*.65,.8,.15,cloth);for(const x of [-w*.43,w*.43]){box(x,1.13,0,.15,.15,d,wood);box(x,.98,d*.35,.12,.4,.12,silver)}}
if(type==='table'){legs(1.05);box(0,1.1,0,w,.18,d,wood);box(0,1.21,0,w*.9,.05,d*.88,alt?silver:wood);box(0,.92,0,w*.9,.22,d*.8,wood);for(let i=0;i<7;i++)box((i-3)*w/8,.92,d*.42,.07,.13,.04,silver)}
if(type==='wardrobe'){legs(.18);box(0,1.65,0,w,3,d,wood);arch(-d*.43,3.1,w,.65);for(const x of [-w*.24,w*.24]){box(x,1.65,d*.51,w*.43,2.6,.08,alt?blue:wood);box(x,1.65,d*.57,.07,2.4,.05,silver);box(x*.22,1.45,d*.6,.09,.18,.1,silver)}}
if(type==='bed'){legs(.35);box(0,.48,0,w,.35,d,wood);box(0,.75,0,w*.91,.3,d*.92,ivory);box(0,.94,d*.3,w*.92,.12,d*.4,cloth);arch(-d*.48,.6,w,2);arch(d*.48,.6,w,.65);for(const x of [-w*.23,w*.23])box(x,.98,-d*.3,w*.4,.22,.75,ivory);if(!alt)for(const x of [-w*.48,w*.48])for(const z of [-d*.48,d*.48])box(x,1.7,z,.12,3.4,.12,wood)}
if(type==='bath'){legs(.25);const c=alt?wood:ivory;box(0,.35,0,w,.35,d,c);for(const x of [-w*.45,w*.45])box(x,.78,0,.22,.65,d,c);for(const z of [-d*.45,d*.45])box(0,.78,z,w,.65,.22,c);box(0,.72,0,w*.78,.04,d*.78,blue);box(-w*.35,1.2,-d*.38,.12,.55,.12,silver);box(-w*.35,1.45,-d*.25,.12,.12,.4,silver)}
// Applied moulding and upholstery share the existing metal and cloth batches.
if(type==='chair'){
 for(let j=-2;j<=2;j++)for(const y of [1.19,1.55])box(j*.207,y,-d*.35+.084,.052,.051,.026,silver)
 for(const x of [-.32,.32])box(x*w,1.38,-d*.35+.084,.028,.81,.027,silver)
}
if(type==='bed')for(const s of [-1,1]){
 box(0,1.009,d*(.3+s*.144),w*.916,.022,.042,silver)
 for(let j=-3;j<=3;j++)box(j*.33,1.012,d*(.3+s*.11),.058,.023,.052,silver)
}
if(type==='table'){
 for(const s of [-1,1])box(s*w*.42,1.19,0,.032,.027,.79*d,silver)
 for(let j=-3;j<=3;j++)box(.114*w*j,.93,d*.405,.061,.064,.035,silver)
}
if(type==='wardrobe')for(const s of [-1,1]){
 for(const y of [.48,2.83])box(s*w*.24,y,d*.55,w*.38,.046,.036,silver)
 for(const side of [-1,1])box(s*w*.24+side*w*.18,1.65,d*.55,.042,2.38,.036,silver)
}
if(type==='bath')for(const side of [-1,1])box(0,1.107,side*d*.45,w*.96,.034,.14,silver)
if(Number(id.slice(1))>=11){const gold=[.52,.34,.12,1];if(type==='chair'){for(const x of [-w*.42,w*.42]){box(x,2.1,-d*.42,.12,1.1,.12,silver);box(x,2.7,-d*.42,.23,.23,.23,gold)}for(let i=0;i<5;i++)box((i-2)*w/6,1.5,-d*.25,.06,.65,.06,gold)}
if(type==='table'){for(const x of [-w*.42,w*.42])for(const z of [-d*.42,d*.42])box(x,.5,z,.24,.25,.24,gold);box(0,.35,0,w*.7,.12,.18,silver);if(alt)box(0,1.26,0,w*.25,.04,d*.85,cloth)}
if(type==='wardrobe'){for(const x of [-w*.43,w*.43]){box(x,1.7,d*.56,.13,2.8,.13,silver);box(x,3.2,d*.56,.22,.25,.22,gold)}for(let i=0;i<3;i++)box(0,.7+i*.8,d*.61,.18,.18,.08,gold)}
if(type==='bed'){for(const x of [-w*.48,w*.48])for(const z of [-d*.48,d*.48]){box(x,1.65,z,.14,3.3,.14,silver);box(x,3.35,z,.25,.2,.25,gold)}box(0,3.35,0,w,.12,d,wood);box(0,3.23,0,w*.95,.08,d*.95,cloth)}
if(type==='bath'){for(const x of [-w*.48,w*.48])box(x,.99,0,.13,.12,d,silver);for(const z of [-d*.48,d*.48])box(0,.99,z,w,.12,.13,gold)}}
if(type==='chair'){
 for(let j=-2;j<=2;j++)for(let row=0;row<3;row++)
  box(j*.208,1.14+row*.236,-d*.35+.078,.049,.049,.039,silver)
}
if(type==='wardrobe'){
 for(const side of [-1,1])for(const offset of [-1,1]){
  box(w*(.24*side+.168*offset),1.69,d*.55,.039,2.18,.075,silver)
  box(w*.24*side,1.69+offset*1.07,d*.55,.74,.05,.076,silver)
 }
}
if(type==='bed')for(let j=-5;j<=5;j++)box(j*w*.08,1.005,d*.296,.055,.018,d*.395,j%2?ivory:silver)
if(type==='bath')for(const s of [-1,1])for(const y of [.51,.91])box(0,y,s*d*.51,w*.96,.045,.06,silver)
// One buffer per finish instead of a separate draw for every bevelled block.
const groups=new Map()
for(const part of parts){
 const key=part.surface+'-'+part.color.join(',')
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(part)
}
return Array.from(groups.values(),list=>{
 const size=list.reduce((n,p)=>n+p.pos.length,0)
 const pos=new Float32Array(size),norm=new Float32Array(size)
 let offset=0
 for(const part of list){
  pos.set(part.pos,offset);norm.set(part.norm,offset);offset+=part.pos.length
 }
 return {...list[0],pos,norm}
})}
return {catalog,mesh};
})();