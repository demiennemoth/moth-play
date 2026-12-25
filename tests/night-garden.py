from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
page=browser.new_page(viewport={'width':830,'height':650})
page.on('pageerror',lambda e: print('ERR',e))
page.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
import os
page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
page.set_default_timeout(45000)
page.wait_for_timeout(1600)
def snap(name):
 page.wait_for_timeout(600)
 page.screenshot(path='screenshots/'+name+'.png')
def act(k):page.locator('[data-h="'+k+'"]').click()
errors=[]
page.on('pageerror',lambda e: errors.append(str(e)))
page.set_viewport_size({'width':390,'height':844})
page.locator('#living-start').click()
act('tab2')
link=page.locator('[data-h=tab1]').element_handle()
page.wait_for_timeout(2100)
link.click()
snap('room83')
assert not errors,errors
print('PASS garden navigation')
browser.close()
