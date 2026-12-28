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
def enter():
 page.wait_for_selector('#portal7')
 page.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
 page.locator('#portal7').click()
 page.wait_for_timeout(500)
def state():
 return page.evaluate("JSON.parse(localStorage['moth-midnight-v1'])")
def hollow():return state()['midnight']['hollow']
def actions(*keys):
 page.evaluate("keys=>keys.forEach(v=>document.querySelector('[data-h='+v+']').click())",keys)
def tap():
 page.locator('#canvas').click(position={'x':243,'y':242})
enter()
def loot():
 page.wait_for_selector('[data-h=loot]')
 page.locator('[data-h=loot]').evaluate('b=>b.click()')
 page.wait_for_function("document.querySelector('#hollow output').innerText.includes('✧')")
loot()
actions('tab0','go4')
loot()
actions('tab0','go2')
snap('world')
page.wait_for_selector('[data-h=meet0]',state='attached')
page.locator('[data-h=meet0]').evaluate('b=>b.click()')
page.wait_for_selector('.conversation')
actions('back')
assert hollow()['friends']['0']==1
actions('tab4','itemG01')
page.wait_for_timeout(800)
snap('gallery')
page.locator('[data-choice=cat]').select_option('1')
actions('itemD06','buy')
assert state()['coins']==2 and hollow()['bag']['D06']==2
actions('place','spin')
page.wait_for_timeout(500)
tap()
assert hollow()['rooms'][0][0]['rot']==90
actions('tab4','itemD06','place')
tap()
assert len(hollow()['rooms'][0])==1
actions('cancel','tab4')
page.locator('[data-choice=cat]').select_option('1')
actions('itemD01','place')
page.locator('#canvas').click(position={'x':470,'y':290})
snap('hall')
page.reload()
enter()
assert len(hollow()['rooms'][0])==2
actions('tab1','inspect0','take0')
assert hollow()['bag']['D06']==2
actions('tab2','plot0','itemP01','plant','plot0')
assert hollow()['plots'][0]['wet']
page.evaluate("Date.now=(()=>{const t=Date.now();return ()=>t+300000})()")
actions('plot0','tea','trade')
assert state()['coins']==16
actions('tab2','plot1','itemP01','plant')
page.evaluate("Date.now=(()=>{const t=Date.now();return ()=>t+300000})()")
actions('plot1','sell')
assert state()['coins']==22
actions('tab4','tab6','wish')
assert state()['coins']==2 and len(hollow()['history'])==1
actions('tab0','go6')
page.set_viewport_size({'width':390,'height':844})
snap('mobile')
act('exit')
assert not errors,errors
print('PASS flows')
browser.close()
