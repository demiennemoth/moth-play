from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
page=browser.new_page(device_scale_factor=.6,viewport={'width':1366,'height':768})
page.on('pageerror',lambda e: print('ERR',e))
page.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
import os
manual=os.getenv('STEP_GL')=='1'
if manual:
 page.add_init_script('''{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
 }''')
page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
page.set_default_timeout(150000)
page.wait_for_timeout(1600)
def snap(name):
 page.wait_for_timeout(600)
 page.screenshot(path='/tmp/final-'+name+'.png')
def act(k):page.locator('[data-h="'+k+'"]').click()
errors=[]
page.on('pageerror',lambda e: errors.append(str(e)))
def state():
 return page.evaluate("JSON.parse(localStorage['moth-midnight-v1'])")
page.click('#living-start')
if manual:page.evaluate('nextFrame(performance.now())')
page.wait_for_selector('[data-h=door]')
act('tab7')
snap('desk')
assert page.locator('[data-h=folio1]').is_disabled()
page.set_viewport_size(dict(width=390,height=844))
snap('phone')
assert page.locator('.codex').evaluate('e=>e.scrollWidth<=e.clientWidth')
act('postroute')
if manual:
 page.evaluate('''()=>{
  const noop=()=>{}
  for(let i=1;i<=35&&!document.querySelector('[data-h=work]');i++)
   hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
 }''')
page.wait_for_selector('[data-h=work]')
act('work')
act('tab7')
before=state()

act('read')
act('omitplay')
snap('next')
assert page.locator('.stub').evaluate('''e=>{
 const rect=el=>el.getBoundingClientRect()
 return rect(e).top>=rect(document.querySelector('.questline')).bottom &&
 rect(e).bottom<=rect(document.querySelector('[data-h=breakfast]')).top &&
 e.scrollWidth<=e.clientWidth
}''')
assert state()['coins']==before['coins']+25
assert state()['midnight']['hollow']['life']['chapter']==1
act('folio0')
act('leaf0')
act('tab7')
act('folio1')
act('leaf1')
assert 'Письмо подписано моей рукой. На нём завтрашнее число.' in page.locator('.letterleaf').inner_text()
assert state()['coins']==before['coins']+25
assert not errors,errors
browser.close()
print('PASS letters')
