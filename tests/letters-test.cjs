const assert = require('node:assert/strict')
global.window = global
require('../living.js')
require('../demienne.js')
require('../woodcut.js')
const button=(key,label,disabled)=>disabled?'':`[${key}]${label}`
for(let chapter=0;chapter<=5;chapter++){
 const life={chapter,letter:true,curtain:[1,2,1,2],exhibits:['item','second'],dawn:true,memories:[]}
 const h={life,friends:{a:1,b:1,c:1},lights:{a:1,b:1,c:1,d:1}}
 for(let leaf=0;leaf<=chapter;leaf++){
  const html=Woodcut.journal(button,h,life,2,leaf)
  assert(html.includes('leaf-'+leaf+'.webp'))
  assert(html.includes(Demienne.pages[leaf][0]))
  assert.equal(html.includes('[read]'),chapter<5)
  assert.equal(html.match(/\[folio\d\]/g).length,chapter+1)
  assert.equal(life.chapter,chapter)
 }
}
console.log('PASS 21 unlocked page combinations')
