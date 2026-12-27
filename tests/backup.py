from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
page=browser.new_page(viewport={'width':830,'height':650})
page.on('pageerror',lambda e: print('ERR',e))
page.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
import os
page.add_init_script("""{
 const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
}""")
page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
page.set_default_timeout(45000)
page.wait_for_timeout(1600)
def snap(name):
 page.wait_for_timeout(600)
 page.screenshot(path='screenshots/'+name+'.png')
def act(k):page.locator('[data-h="'+k+'"]').evaluate('e=>e.click()')
errors=[]
page.on('pageerror',lambda e: errors.append(str(e)))
page.locator('#living-start').click()
act('tab8')
act('slot')
page.evaluate("""()=>{
 const profile=farmTest.state()
 const L={plots:Object.keys(profile.plots).map(id=>({id})),home:{furniture:profile.furniture},collection:profile.owned.map(id=>({id}))}
 const lookup=Object.fromEntries(Atelier.items.map(v=>[v.id,v]))
 readSave(JSON.stringify(profile),L,lookup)
 const legacy=structuredClone(profile)
 const life=legacy.midnight.hollow.life
 delete life.ordeal
 delete life.breakfast
 life.chapter=3
 life.dawn=true
 const old=readSave(JSON.stringify(legacy),L,lookup)
 if(old.midnight.hollow.life.chapter!==3||!old.midnight.hollow.life.dawn)throw Error('Old progress lost')
 // A 115 save may have opened the performance after a later chapter.
 life.ordeal=4
 readSave(JSON.stringify(legacy),L,lookup)
 for(const change of [s=>s.midnight.hollow.life.ordeal=8,s=>s.midnight.hollow.life.ordeal=3,s=>s.midnight.hollow.life.breakfast='22',s=>s.midnight.hollow.life.chapter=99,s=>s.coins=-1,s=>s.plots.P01.state='unknown',s=>s.midnight.hollow.rooms=[[{id:'unknown',x:0,y:0}]]]){
  const broken=structuredClone(profile);change(broken)
  let rejected=false
  try{readSave(JSON.stringify(broken),L,lookup)}catch{rejected=true}
  if(!rejected)throw Error('Invalid copy was accepted')
 }
}""")
with page.expect_download() as downloading:
 act('export')
copy=downloading.value.path()
assert copy.stat().st_size>1000
act('back')
act('tab4')
act('tab6')
act('wish')
act('back')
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
page.locator('#living-start').click()
act('tab8')
with page.expect_navigation():
 act('recover')
page.wait_for_selector('#portal7')
assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).coins")==10
assert page.evaluate("JSON.parse(localStorage['moth-before-import']).coins")==30
assert not errors,errors
print('PASS save export, import and rollback')
browser.close()
