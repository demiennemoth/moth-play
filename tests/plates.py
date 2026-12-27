"""Exercise all eight album shelves in a live mobile WebGL context."""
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
 act('tab5')
 p.evaluate("nextFrame(performance.now())")
 seen=set()
 for cat in range(8):
  act('cat'+str(cat))
  ids=p.evaluate("""()=>Array.from(document.querySelectorAll('.tray canvas'),c=>c.dataset.model)""")
  for key in ids:
   item=p.locator('[data-model='+key+']')
   item.evaluate("c=>c.scrollIntoView({block:'center',behavior:'instant'})")
   p.wait_for_function("key=>document.querySelector('[data-model='+key+']').classList.contains('rendered')",arg=key,timeout=9000)
   assert item.evaluate("""c=>c.getContext('2d').getImageData(0,0,180,180).data.some((x,i)=>i%4===3&&x>0)"""),key
   seen.add(key)
  p.screenshot(path=str(out/('category'+str(cat)+'.jpg')))
  print(cat,len(seen),errors,flush=True)
 assert len(seen)==150 and not errors
