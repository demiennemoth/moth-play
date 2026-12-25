/* Original low-poly gothic furniture, native engine mesh format. */
window.EstateModels=(()=>{
const wood=[.055,.035,.045,1],silver=[.52,.49,.43,1],velvet=[.25,.045,.15,1],blue=[.045,.12,.19,1],ivory=[.72,.67,.53,1];
const catalog=[
['E01','Кресло «Реликварий»','chair',65,1.8,1.5],['E02','Кресло «Синий час»','chair',75,1.8,1.5],
['E03','Стол «Аббатство»','table',90,2.4,1.3],['E04','Стол «Алхимик»','table',100,2.4,1.3],
['E05','Шкаф «Архив»','wardrobe',120,2.1,1.7],['E06','Шкаф «Витраж»','wardrobe',140,2.1,1.7],
['E07','Кровать «Ноктюрн»','bed',160,3.2,4.6],['E08','Кровать «Склеп»','bed',180,3.2,4.6],
['E09','Ванна «Лунный фарфор»','bath',110,3,2],['E10','Ванна «Обсидиан»','bath',130,3,2]];
function mesh(id){const item=catalog.find(v=>v[0]===id);if(!item)return [];const [, ,type,,w,d]=item,alt=Number(id.slice(1))%2===0,cloth=alt?blue:velvet,parts=[];
function box(x,y,z,a,h,b,color){const pos=[],norm=[];const faces=[[[1,0,0],[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[[-1,0,0],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]],[[0,1,0],[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[[0,-1,0],[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]],[[0,0,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]],[[0,0,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]];for(const [n,...v] of faces)for(const i of [0,1,2,0,2,3]){pos.push(x+v[i][0]*a/2,y+v[i][1]*h/2,z+v[i][2]*b/2);norm.push(...n)}parts.push({pos:new Float32Array(pos),norm:new Float32Array(norm),idx:null,color,weave:0,surface:0})}
function legs(height){for(const x of [-w*.42,w*.42])for(const z of [-d*.42,d*.42]){box(x,height/2,z,.16,height,.16,wood);box(x,.08,z,.23,.16,.23,silver)}}
function arch(z,y,width,height){for(let i=0;i<9;i++){const t=i/8,x=(t-.5)*width,hh=height*(1-Math.abs(t-.5)*1.3);box(x,y+hh/2,z,width/9+.025,hh,.13,wood);box(x,y+hh,z,width/9+.025,.07,.17,silver)}}
if(type==='chair'){legs(.65);box(0,.7,0,w,.19,d,wood);box(0,.84,0,w*.84,.18,d*.8,cloth);arch(-d*.42,.85,w,1.55);box(0,1.38,-d*.35,w*.65,.8,.15,cloth);for(const x of [-w*.43,w*.43]){box(x,1.13,0,.15,.15,d,wood);box(x,.98,d*.35,.12,.4,.12,silver)}}
if(type==='table'){legs(1.05);box(0,1.1,0,w,.18,d,wood);box(0,1.21,0,w*.9,.05,d*.88,alt?silver:wood);box(0,.92,0,w*.9,.22,d*.8,wood);for(let i=0;i<7;i++)box((i-3)*w/8,.92,d*.42,.07,.13,.04,silver)}
if(type==='wardrobe'){legs(.18);box(0,1.65,0,w,3,d,wood);arch(-d*.43,3.1,w,.65);for(const x of [-w*.24,w*.24]){box(x,1.65,d*.51,w*.43,2.6,.08,alt?blue:wood);box(x,1.65,d*.57,.07,2.4,.05,silver);box(x*.22,1.45,d*.6,.09,.18,.1,silver)}}
if(type==='bed'){legs(.35);box(0,.48,0,w,.35,d,wood);box(0,.75,0,w*.91,.3,d*.92,ivory);box(0,.94,d*.3,w*.92,.12,d*.4,cloth);arch(-d*.48,.6,w,2);arch(d*.48,.6,w,.65);for(const x of [-w*.23,w*.23])box(x,.98,-d*.3,w*.4,.22,.75,ivory);if(!alt)for(const x of [-w*.48,w*.48])for(const z of [-d*.48,d*.48])box(x,1.7,z,.12,3.4,.12,wood)}
if(type==='bath'){legs(.25);const c=alt?wood:ivory;box(0,.35,0,w,.35,d,c);for(const x of [-w*.45,w*.45])box(x,.78,0,.22,.65,d,c);for(const z of [-d*.45,d*.45])box(0,.78,z,w,.65,.22,c);box(0,.72,0,w*.78,.04,d*.78,blue);box(-w*.35,1.2,-d*.38,.12,.55,.12,silver);box(-w*.35,1.45,-d*.25,.12,.12,.4,silver)}
return parts}
return {catalog,mesh};
})();