"""Touch-sized market, oracle, chest, matching game and single daily payout."""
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
 act('lessonskip');act('tab0');act('go3');frame('market')
 act('tab4');act('tab6');act('wish');p.wait_for_timeout(1200);frame('oracle')
 act('exit')
 def click(key):p.locator('[data-act="'+key+'"]').first.evaluate('b=>b.click()')
 p.evaluate("midnightTest.open('chest')")
 click('draw')
 p.wait_for_timeout(950)
 frame('prize')
 assert p.evaluate("document.querySelector('.treasure img').naturalWidth===320")
 click('go:pairs')
 before=p.evaluate('farmTest.state().coins')
 frame('pairs')
 for i in range(12):
  if not p.locator('.seals').count():break
  btn=p.locator('[data-act="seal:'+str(i)+'"]')
  if btn.is_disabled():continue
  click('seal:'+str(i))
  for j in range(i+1,12):
   if not p.locator('.seals').count() or btn.is_disabled():break
   other=p.locator('[data-act="seal:'+str(j)+'"]')
   if other.is_disabled():continue
   click('seal:'+str(j))
   if p.locator('.seals').count() and not btn.is_disabled():click('seal:'+str(i))
 assert p.evaluate('farmTest.state().midnight.pairsDay')
 assert p.evaluate('farmTest.state().coins')==before+10
 p.evaluate("midnightTest.open('pairs')")
 assert not p.locator('.seals').count()
 assert p.evaluate('farmTest.state().coins')==before+10
 assert not errors,errors
 print('PASS')
