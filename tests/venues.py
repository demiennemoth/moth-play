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
 p=b.new_page(viewport=dict(width=940,height=680),device_scale_factor=.35)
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
 p.wait_for_selector('#portal7',state='attached')
 p.evaluate("""()=>{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
  document.getElementById('portal7').click()
 }""")
 p.wait_for_function('!!window.nextFrame && window.Reliquary?.ready')
 p.evaluate('nextFrame(performance.now())')
 p.wait_for_selector('[data-h=door]',state='attached')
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
   await new Promise(resolve=>setTimeout(resolve,240))
   nextFrame(performance.now())
   const gl=document.querySelector('#canvas').getContext('webgl2')
   if(gl.isContextLost()||gl.getError())throw Error('WebGL '+n)
   return document.querySelector('.folio-title').innerText
  }""",n)
  print(n,name,errors,flush=True)
  p.screenshot(path=str(out/(str(n)+'.jpg')))
  p.evaluate("document.querySelector('[data-h=back]').click()")
 assert not errors,errors
 b.close()
