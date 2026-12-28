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
 act('tab8')
 assert page.locator('[data-h=restore],[data-h=beforeNew],[data-h=recover]').count()==0
 act('slot')
 assert page.locator('[data-h=restore]').count()==1
 page.evaluate('''async()=>{
   const old=await caches.open('midnight-stone-120')
   await old.put('./midnight.html',new Response('old'))
   const other=await caches.open('midnight-other-119')
   await other.put('/other/midnight.html',new Response('other'))
 }''')
 act('offline')
 assert page.locator('[data-h=offline]').is_disabled()
 page.wait_for_function("document.querySelector('#hollow output').textContent.includes('доступна офлайн')")
 assert page.evaluate("async()=>!(await caches.has('midnight-stone-120')) && await caches.has('midnight-other-119')")
 assert page.locator('[data-h=offline]').is_enabled()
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
