from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
page=browser.new_page(device_scale_factor=.6,viewport={'width':1366,'height':768})
page.on('pageerror',lambda e: print('ERR',e))
page.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
import os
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
page.wait_for_selector('[data-h=door]',state='attached')
act('tab7')
snap('desk')
assert page.locator('[data-h=folio1]').is_disabled()
page.set_viewport_size(dict(width=390,height=844))
snap('phone')
assert page.locator('.codex').evaluate('e=>e.scrollWidth<=e.clientWidth')
act('postroute')
page.wait_for_selector('[data-h=work]')
act('work')
act('tab7')
before=state()

act('read')
snap('next')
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
