"""Touch catalog, ownership filters, category changes and oracle."""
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
 assert p.locator('.plates button').count()==5
 p.locator('[data-h=tab4]').tap()
 assert p.locator('.dock button').count()==6
 assert p.locator('.tray button').count()==30
 frame('catalog')
 p.locator('.seek input').fill('трон')
 assert p.locator('.tray button:visible').count()==1
 p.locator('.tray button:visible').first.tap()
 p.locator('[data-h=favorite]').tap()
 p.locator('[data-choice=show]').select_option('3')
 assert p.locator('.tray button').count()==1
 p.locator('[data-choice=show]').select_option('0')
 for i,total in enumerate([30,25,20,15,15,15,10,20]):
  p.locator('[data-choice=cat]').select_option(str(i))
  assert p.locator('.tray button').count()==total
 p.locator('[data-h=tab6]').tap()
 assert not p.locator('.tray').count()
 frame('oracle')
 coins=p.evaluate('farmTest.state().coins')
 p.locator('[data-h=wish]').tap()
 assert p.evaluate('farmTest.state().coins')==coins-20
 p.locator('[data-h=tab4]').tap()
 p.set_viewport_size(dict(width=1366,height=768))
 frame('desktop')
 assert not errors,errors
 print('PASS')
