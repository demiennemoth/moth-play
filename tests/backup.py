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
page.locator('#living-start').click()
act('tab8')
act('slot')
with page.expect_download() as downloading:
 act('export')
copy=downloading.value.path()
assert copy.stat().st_size>1000
act('back')
act('tab6')
act('wish')
assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).coins")==10
act('tab8')
page.on('dialog',lambda dialog:dialog.accept())
with page.expect_file_chooser() as chooser:
 act('import')
with page.expect_navigation():
 chooser.value.set_files(copy)
page.wait_for_selector('#portal7')
assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).coins")==30
assert page.evaluate("JSON.parse(localStorage['moth-before-import']).coins")==10
page.locator('#portal7').click()
act('tab8')
with page.expect_navigation():
 act('recover')
page.wait_for_selector('#portal7')
assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).coins")==10
assert page.evaluate("JSON.parse(localStorage['moth-before-import']).coins")==30
assert not errors,errors
print('PASS save export, import and rollback')
browser.close()
