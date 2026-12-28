"""Fresh mobile profiles. Measure loader through creation of the start menu."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=os.getenv('HOLLOW_URL','http://localhost:8799/midnight.html')
out=Path(os.getenv('SHOTS','/tmp/cold'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for i in range(int(os.getenv('RUNS','3'))):
  p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.8,has_touch=True,is_mobile=True,ignore_https_errors=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""{
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
   const observer=new MutationObserver(()=>{
    if(document.getElementById('living-start')){window.readyAt=performance.now();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,childList:true})
  }""")
  p.goto(url,wait_until='commit')
  p.wait_for_selector('#living-start',timeout=120000)
  print(i,p.evaluate("""()=>[Math.round(window.readyAt||performance.now()),performance.getEntriesByType('resource').filter(r=>/index.html|core.bin/.test(r.name)).map(r=>[r.name,r.encodedBodySize,r.decodedBodySize])]"""),flush=True)
  if i==0:
   p.evaluate("document.getElementById('living-start').click()")
   p.wait_for_function('!!window.nextFrame')
   p.evaluate('nextFrame(performance.now())')
   p.wait_for_selector('[data-h=door]',state='attached')
   p.screenshot(path=str(out/'town.jpg'))
  assert not errors,errors
  p.close()
 b.close()
