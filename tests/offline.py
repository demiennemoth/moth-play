from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':430,'height':780})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.add_init_script("""{
  const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
 }""")
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.set_default_timeout(90000)
 page.locator('#living-start').click()
 def act(k):page.locator('[data-h="'+k+'"]').evaluate('e=>e.click()')
 act('tab8');act('offline')
 page.wait_for_function("document.querySelector('#hollow output').textContent.includes('доступна офлайн')")
 page.context.set_offline(True)
 page.reload()
 page.wait_for_selector('#portal7')
 page.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
 page.locator('#portal7').click()
 page.wait_for_function('!!window.nextFrame')
 page.evaluate('nextFrame(performance.now())')
 page.wait_for_selector('[data-h=door]',state='attached')
 act('tab4')
 page.wait_for_selector('[data-model=G01].rendered')
 assert not errors,errors
 print('PASS offline reload and GLB')
