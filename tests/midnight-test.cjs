const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
async function run(){
 const source=fs.readFileSync('index.html','utf8');let output='';
 const doc={open(){},write(x){output=x},close(){},body:{}};
 await vm.runInNewContext(fs.readFileSync('midnight-loader.js','utf8'),{fetch:async()=>({ok:true,text:async()=>source}),document:doc,Error});
 assert.ok(output.includes('window.Midnight.install'),doc.body.textContent);
 assert.ok(output.includes("const key='moth-midnight-v1'"));
 const engine=output.match(/<script>\s*([\s\S]+?)<\/script>/)[1];new vm.Script(engine);
 assert.ok(engine.includes("window.midnightFarm('water',p)"));
 const nodes=new Map();
 class Element{
  constructor(){this.style={};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.handlers={};this.open=false;this.textContent='';this._html=''}
  set id(x){nodes.set(x,this)}
  set innerHTML(x){this._html=x}
  get innerHTML(){return this._html}
  append(){} before(){} prepend(){} insertBefore(){} setAttribute(){} querySelector(){return new Element()} querySelectorAll(){return []}
  addEventListener(k,f){this.handlers[k]=f} showModal(){this.open=true} close(){this.open=false}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
 const document={createElement:()=>new Element(),getElementById:get,body:new Element()};
 const state={harvest:0,coins:100,plots:{}},values={bond:50,mood:50,food:50,energy:50};let updates=0,where=false;
 const window={};const L={collection:[{id:'C01',name:'Полночь',rarity:'Common',image:'life04/C01.png'}]};
 vm.runInNewContext(fs.readFileSync('midnight.js','utf8'),{window,document,Date,Math,setTimeout:()=>0,clearTimeout(){},setInterval(){},Object});
 window.Midnight.install({state,L,owned:['C01'],values,save:()=>updates++,adjust:(k,d)=>values[k]+=d,react(){},stop(){},travel(){where=!where},startJob(){},furniture:()=>[],pull:()=>({item:L.collection[0],duplicate:true}),updateUI(){},focus(){},where:()=>where,selected:()=>null,busy:()=>false});
 const m=state.midnight;
 const click=a=>get('mh-panel').handlers.click({target:{closest:()=>({dataset:{act:a}})}});
 window.midnightTest.open('shop');click('buy:turnip');assert.equal(m.seeds.turnip,11);assert.equal(state.coins,91);
 click('buy:shade');click('seed:shade');assert.equal(m.seed,'shade');let p={state:'empty'};assert.equal(window.midnightFarm('plant',p),true);assert.equal(m.seeds.shade,2);assert.equal(p.crop,'shade');let until=p.until;assert.equal(window.midnightFarm('water',p),true);assert.equal(p.until,until-7000);assert.equal(window.midnightFarm('water',p),false);window.midnightFarm('harvest',p);assert.equal(m.crops.shade,1);assert.ok(m.discovered.includes('shade'));
 window.midnightTest.open('shop');click('sell:shade');assert.equal(m.crops.shade,0);assert.equal(state.coins,86);
 window.midnightTest.open('care');click('care:pet');assert.equal(m.counts.pet,1);click('care:pet');assert.equal(m.counts.pet,1);
 window.midnightEvent('home');window.midnightTest.open('quests');const balance=state.coins;click('claim:homecoming');assert.equal(state.coins,balance+20);click('claim:homecoming');assert.equal(state.coins,balance+20);
 window.midnightTest.open('shop');click('decor:violet');assert.equal(m.activeDecor,'violet');assert.ok(m.decor.includes('violet'));assert.ok(updates>0);
 // Tutorial state is additive, repeatable, and does not award twice.
 get('gi-help').onclick();assert.equal(m.tutorial.step,0);
 for(const k of ['pet','yard','plant','water','harvest','feed'])window.midnightEvent(k);
 window.midnightTest.open('shop');assert.equal(m.tutorial.step,7);
 const beforeReward=state.coins;click('draw');assert.equal(m.tutorial.done,true);assert.equal(m.tutorial.rewarded,true);assert.equal(state.coins,beforeReward+20);
 get('gi-help').onclick();for(const k of ['pet','yard','plant','water','harvest','feed'])window.midnightEvent(k);
 window.midnightTest.open('shop');const beforeRepeat=state.coins;click('draw');assert.equal(state.coins,beforeRepeat);
 get('gi-help').onclick();get('gi-guide').onclick({target:{closest:()=>({dataset:{guide:'next'}})}});assert.equal(m.tutorial.skipped,true);assert.equal(m.tutorial.step,2);
 get('gi-guide').onclick({target:{closest:()=>({dataset:{guide:'skip'}})}});assert.equal(m.tutorial.done,true);
 assert.ok(output.includes('gothic.css'));assert.ok(output.includes('selectPlot:id=>'));
 window.midnightTest.open('quests')
 state.harvest=1;m.crops.moon=1;m.crops.shade=1
 const original=state.coins
 click('offering:2');assert.equal(state.coins,original)
 for(let i=0;i<3;i++){click('offering:'+i);click('offering:'+i)}
 assert.equal(state.coins,original+68);assert.equal(m.offering,3)
 assert.equal(state.harvest+m.crops.shade+m.crops.moon,0)
 console.log('PASS: original engine patch and syntax, purchase, plant, water, harvest, sale, pet cooldown, quest reward/idempotency, decor, save hook, tutorial progress, one-time reward and skip.');
}
run().catch(e=>{console.error(e);process.exit(1)});
