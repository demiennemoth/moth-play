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
act('audio')
page.wait_for_function('Living.play.ctx?.state==="running"')
act('exit')
# Seed a separate browser profile with two earned items.
page.evaluate("""()=>{
 const save=JSON.parse(localStorage['moth-midnight-v1'])
 Object.assign(save.midnight.hollow.bag,{G07:1,D11:1})
 sessionStorage.fixture=JSON.stringify(save)
}""")
page.add_init_script("if(sessionStorage.fixture){localStorage['moth-midnight-v1']=sessionStorage.fixture;sessionStorage.removeItem('fixture')}")
page.reload()
page.locator('#portal7').click()
act('tab1')
def choose(cat,model):
 act('tab4')
 p.locator('[data-choice=cat]').select_option(str(cat))
 act('item'+model)
 page.wait_for_selector('[data-model='+model+'].rendered')
 act('place')
def scene():
 return page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).midnight.hollow.rooms[0]")
choose(0,'G07')
page.locator('#canvas').click(position={'x':278,'y':205})
assert len(scene())==1
choose(1,'D11')
act('onto0')
assert len(scene())==2 and scene()[1]['up']>scene()[0]['up']
page.click('.bed-list summary')
act('inspect0')
act('move0')
act('spin')
page.locator('#canvas').click(position={'x':521,'y':221})
table,candle=scene()
assert table['x']==candle['x'] and table['rot']==candle['rot']==90
snap('table')
page.click('.bed-list summary')
act('inspect0')
act('take0')
assert scene()==[]
act('undo')
assert scene()==[table,candle]
assert not errors,errors
print('PASS audio, tabletop placement, movement, return and undo')
browser.close()
