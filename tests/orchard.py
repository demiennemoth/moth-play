import os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('SHOTS','/tmp/orchard'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.75,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on("console",lambda m:print(m.text[:240]) if m.type in ["warning","error"] else None)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(120000)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 assert p.evaluate('!!document.querySelector("#canvas").getContext("webgl2")')
 def act(s):p.locator(s).first.evaluate('e=>e.click()')
 def snap(k):
  p.wait_for_timeout(1400)
  p.screenshot(path=str(out/(k+'.jpg')),quality=95)
  print(k,errors,flush=True)
 p.click('#living-start')
 p.wait_for_selector('[data-h=door]',state='attached')
 snap('street')
 act('[data-h=door]')
 p.wait_for_selector('[data-h=work]')
 snap('mail')
 act('[data-h=back]')
 act('[data-h=exit]')
 act('[data-nav=yard]')
 p.wait_for_selector('[data-quick=plot]')
 p.evaluate('document.querySelectorAll("dialog[open]").forEach(d=>d.close())')
 snap('yard')
 p.set_viewport_size(dict(width=1280,height=800))
 snap('desktop')
 assert not errors,errors
 b.close()
