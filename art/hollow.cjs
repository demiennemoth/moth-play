// Original ink plate. node art/hollow.cjs > /tmp/plate.svg
let seed=8254
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),n=x=>Math.round(x*10)/10
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><defs><radialGradient id="sky" cx=".49" cy=".46"><stop stop-color="#dfdfea"/><stop offset=".48" stop-color="#787787"/><stop offset="1" stop-color="#101017"/></radialGradient><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#cfd0db" stop-opacity="0"/><stop offset=".62" stop-color="#b6b7c5" stop-opacity=".64"/><stop offset="1" stop-color="#09090c" stop-opacity="0"/></linearGradient></defs>'
function rect(x,y,w,h,c){s+='<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" fill="'+c+'"/>'}
function path(d,c){s+='<path d="'+d+'" fill="'+c+'"/>'}
function group(x,y,k=1,a=0){s+='<g transform="translate('+n(x)+' '+n(y)+') rotate('+n(a)+') scale('+n(k)+')">'}
const end=()=>s+='</g>'
rect(0,0,1440,900,'url(#sky)')
for(let i=0;i<850;i++)rect(r()*1440,r()*460,r()*2,1,'#acabb4')
s+='<circle cx="720" cy="315" r="151" fill="#ecebe9"/>'
for(let i=0;i<1100;i++){
 let a=r()*6.28,d=Math.sqrt(r())*147
 rect(717+Math.cos(a)*d,315+Math.sin(a)*d,r()*7,r()*1.7,'#c7c7cc')
}
function tower(x,y,k,c){
 group(x,y,k)
 rect(-39,0,78,860,c)
 path('M-51 8L-26 -45L-16 -84L0 -221L16 -84L26 -45L51 8Z',c)
 rect(-1,-252,2,53,c);rect(-10,-241,20,2,c)
 for(let sign of [-1,1]){
  group(sign*38,4)
  rect(-5,0,10,530,c);path('M-10 2L0 -89L10 2Z',c)
  end()
 }
 for(let i=0;i<4;i++){
 let y=i*81+13;rect(-45,y,90,6,c)
 for(let x of [-22,0,22]){
 group(x,y+15);path('M-4 38V6L0 0L4 6V38Z',r()<.21?'#dcdbe2':'#13141b');rect(-.7,0,1.4,39,c);end()
 }}
 end()
}
for(let i=0;i<46;i++)tower(i*33,460+r()*120,.2+r()*.6,'#535360')
rect(0,295,1440,425,'url(#mist)')
for(let [x,y,k] of [[214,387,1],[329,415,.6],[386,333,1.1],[449,424,.7],[497,508,.4],[1000,460,.8],[1092,364,1.3],[1165,390,.7],[1224,350,1]])tower(x,y,k,'#252530')
for(let i=0;i<24;i++){
 group(r()*530+464,r()*230+160,.4+r(),r()*60-30)
 path('M0 1Q-9 -10 -23 -6Q-12 -6 0 7Q5 -3 19 -8Q6 -8 0 1','#191922');end()
}
rect(0,328,1440,490,'url(#mist)')
function limb(x,y,a,l,w,d,c){
 const b=a+r()*.52-.26,X=x+l*Math.sin(b),Y=y-l*Math.cos(b)
 const p=(x,y,a,w)=>n(x+Math.cos(a)*w)+' '+n(y+Math.sin(a)*w)
 path('M'+p(x,y,a,w)+'L'+p(X,Y,b,w*.63)+'L'+p(X,Y,b,-w*.63)+'L'+p(x,y,a,-w)+'Z',c)
 if(d>0){
 limb(X,Y,b,l*(.68+r()*.25),w*.7,d-1,c)
 limb(X,Y,b+(r()>.5?1:-1)*(.35+r()*.76),l*(.45+r()*.43),w*.48,d-1,c)
 }
}
for(let i=0;i<24;i++)limb(r()*1440,720,r()-.5,64+r()*70,4+r()*8,7,'#292933')
rect(0,440,1440,370,'url(#mist)')
path('M0 520Q700 790 1440 510V900H0Z','#09090c')
for(let i=0;i<94;i++){
 let x=r()*1440,y=680-(x-720)**2*.00026+r()*65
 group(x,y,.4+r(),r()*34-17)
 if(i%3){rect(-4,-100,8,130,'#09090c');rect(-26,-74,52,9,'#09090c')}
 else path('M-19 20V-44Q0 -79 19 -44V20Z','#09090c')
 end()
}
for(let i=0;i<8;i++)limb(i%2?1450-r()*160:r()*155,670,i%2?-.25:.25,160+r()*90,15+r()*19,10,'#050508')
for(let i=0;i<12000;i++)rect(r()*1440,r()*900,1+r()*4,.8,r()<.5?'#ffffff24':'#00000035')
console.log(s+'</svg>')
