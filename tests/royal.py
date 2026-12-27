"""Inspect the settlement, rotating workshop models and both views of the cottage."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/royal'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.8,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response', lambda r:errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(120000)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 print(p.url,p.evaluate('performance.getEntriesByType("resource").map(x=>x.name).filter(n=>n.includes("loader.js"))'),flush=True)
 # Run one real engine frame per sample, keeping the terminal screenshot stable under software GL.
 p.evaluate("""()=>{
  const original=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>fn.name==='frame'?(window.nextFrame=fn,1):original(fn)
  document.querySelector('#living-start').click()
 }""")
 p.wait_for_function('!!window.nextFrame')
 def frame(name):
  p.evaluate('nextFrame(performance.now())')
  p.wait_for_timeout(250)
  p.screenshot(path=str(out/(name+'.jpg')),quality=95)
  print(name,errors,flush=True)
 def act(k):p.evaluate("k=>document.querySelector('[data-h='+k+']').click()",k)
 frame('town')
 act('tab4')
 p.locator('[data-choice=cat]').select_option('3')
 p.evaluate("document.querySelector('[data-model=B11]').scrollIntoView({block:'center'})")
 p.wait_for_selector('[data-model=B11].rendered',timeout=12000)
 frame('craft')
 act('tab7')
 act('leaf0')
 frame('story')
 p.evaluate("document.querySelector('.letterleaf em').scrollIntoView({block:'end'})")
 assert p.evaluate("document.querySelector('.letterleaf em').getBoundingClientRect().bottom<=document.querySelector('.page-controls').getBoundingClientRect().top+1")
 act('tab7')
 act('back')
 act('farmroute')
 frame('yard')
 p.evaluate("""()=>{
 const save=farmTest.state()
 save.location='yard';save.positions.yard={x:-8,y:-24,rot:180}
 sessionStorage.profile=JSON.stringify(save)
 }""")
 p.add_init_script("""{
 localStorage['moth-midnight-v1']=sessionStorage.profile
 const original=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):original(f)
 }""")
 p.reload()
 p.wait_for_function('!!window.nextFrame&&window.Reliquary?.ready')
 p.evaluate("""()=>{document.querySelector('#mh-cover').close();document.querySelector('[data-guide=skip]')?.click();document.querySelector('#focus').click()}""")
 frame('cottage')
 assert not errors,errors
