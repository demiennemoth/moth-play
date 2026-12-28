"""Smoke all destinations and weather on an isolated, unlocked profile.
Advance movement between real renders to keep the suite usable on software GL.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
out=Path(os.environ.get('SHOTS','/tmp/venues'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=940,height=680),device_scale_factor=.65)
 p.set_default_timeout(180000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 p.evaluate("""() => {
 const key='moth-midnight-v1', data=JSON.parse(localStorage[key])
 data.midnight.seen=true;data.midnight.livingIntro=true
 Object.assign(data.midnight.hollow.visits,{7:1,8:1,9:1})
 sessionStorage.fixture=JSON.stringify(data)
 }""")
 p.add_init_script("if(sessionStorage.fixture)localStorage.setItem('moth-midnight-v1',sessionStorage.fixture)")
 p.reload()
 p.wait_for_selector('#living-start')
 p.evaluate("""()=>{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
  document.getElementById('living-start').click()
  document.querySelector('[data-h=tab1]').click()
  document.querySelector('[data-h=back]').click()
 }""")
 p.wait_for_function('!!window.nextFrame')
 p.wait_for_function('window.Reliquary?.ready')
 p.evaluate('nextFrame(performance.now())')
 p.evaluate('nextFrame(performance.now())')
 for n in range(2,14):
  name=p.evaluate("""async n=>{
   const act=k=>document.querySelector('[data-h="'+k+'"]').click()
   act('tab8');act('climate');act('back');act('tab0');act('go'+n)
   nextFrame(performance.now())
   act('door')
   const noop=()=>{}
   for(let i=1;i<=35&&!document.querySelector('[data-h=work]');i++)
     hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
   if(!document.querySelector('[data-h=work]'))throw Error('entry '+n)
   nextFrame(performance.now())
   let rig
   hollowFrame(noop,noop,10,7,performance.now(),noop,noop,data=>rig=data)
   if(!rig||rig.contacts.length!==12||!rig.light[3])throw Error('Missing lighting '+n)
   const expected=[...rig.ids,"casework",rig.insert].map(id=>'hollow-'+id)
   if(n===2&&!expected.includes('hollow-D10'))throw Error('Missing inkstand preload')
   for(let i=0;i<100;i++){
    const ids=[]
    hollowFrame(id=>ids.push(id),noop,10,7,performance.now(),noop,noop)
    if(expected.every(id=>ids.includes(id)))break
    await new Promise(resolve=>setTimeout(resolve,100))
   }
   nextFrame(performance.now())
   const drawn=[]
   hollowFrame(id=>drawn.push(id),noop,10,7,performance.now(),noop,noop)
   const objects=drawn.filter(id=>id.startsWith('hollow-curio'))
   if(objects.length!==(n<8?3:2))throw Error('Missing curios '+n)
   if(!expected.every(id=>drawn.includes(id)))throw Error('Missing furniture '+n+drawn.join(','))
   const gl=document.querySelector('#canvas').getContext('webgl2')
   if(gl.isContextLost()||gl.getError())throw Error('WebGL '+n)
   return document.querySelector('.locale').innerText
  }""",n)
  print(n,name,errors,flush=True)
  p.screenshot(path=str(out/(str(n)+'.jpg')))
  p.evaluate("""()=>{
   const keys=Array.from(document.querySelectorAll('[data-h^=collectcurio]'),el=>el.dataset.h)
   for(const key of keys)document.querySelector('[data-h='+key+']').click()
  }""")
  assert p.evaluate("midnightTest.state().midnight.hollow.life.curios")==list(range(min(n-1,6)*3+max(0,n-7)*2))
  p.evaluate("document.querySelector('[data-h=back]').click()")
 p.evaluate("document.querySelector('[data-h=tab1]').click()")
 assert 'тридцать бирок' in p.locator('#hollow').text_content()
 assert p.evaluate("JSON.parse(localStorage['moth-midnight-v1']).midnight.hollow.life.curios")==list(range(30))
 assert not errors,errors
 b.close()
