"""Mobile garden, stage and settings. Use a disposable saved game."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,device_scale_factor=.5)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.wait_for_selector('#living-start',timeout=90000)
 assert page.is_checked('#mh-sound')
 page.evaluate("""()=>{
 const save=midnightTest.state(),h=save.midnight.hollow
 Object.assign(h,{stock:4,tea:11,feed:12,lessons:false})
 Object.assign(h.life,{letter:true,chapter:4})
 save.coins=500
 sessionStorage.testSave=JSON.stringify(save)
 }""")
 page.add_init_script("if(sessionStorage.testSave)localStorage['moth-midnight-v1']=sessionStorage.testSave")
 page.reload()
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f)}""")
 page.tap('#living-start')
 def act(key):
  print(key,flush=True)
  page.locator('[data-h='+key+']').first.tap(timeout=15000)
 def state():return page.evaluate('midnightTest.state().midnight.hollow')
 act('tab2')
 for i in range(4):
  page.tap('.bed-list summary')
  act('plot'+str(i))
  act('itemP01' if i<3 else 'itemP02')
  act('plant' if i<3 else 'sow')
  assert state()['plots'][i]['id']==('P01' if i<3 else 'P02')
 act('irrigate')
 act('tab7')
 act('tab12')
 assert 'Пустая кровать' in page.locator('#hollow').inner_text()
 # Advance only the walk to each door. Keep all UI actions as real taps.
 for i,(answer,choice) in enumerate([(1,1),(2,2),(0,1),(1,2)]):
  for j in range(2):
   act('seekfile'+str(j))
   page.evaluate('''()=>{
    window.ticks??=performance.now()
    const noop=()=>{}
    for(let n=0;n<50;n++)hollowFrame(noop,noop,8,6,window.ticks+=50,noop,noop)
   }''')
   act('inspectfile'+str(j))
  if not i:
   page.screenshot(path='/tmp/testimony.png')
   act('deduce0')
   assert not page.locator('[data-h=cue1]').count()
  act('deduce'+str(answer))
  if not i:page.screenshot(path='/tmp/stage-after.png')
  act('cue'+str(choice))
  if i<3:act('nextact')
 assert state()['life']['inquest']==[7,7,7,7]
 assert state()['life']['curtain']==[1,2,1,2]
 assert not any(state()[k] for k in ('stock','feed','tea'))
 act('back')
 act('tab8')
 sound=state()['life']['sound']
 act('audio')
 assert state()['life']['sound']!=sound
 act('back')
 act('leave' if page.locator('[data-h=leave]').count() else 'farmroute')
 page.tap('#game-settings')
 act('audio')
 assert state()['life']['sound']==sound
 act('back')
 assert page.locator('#hollow').is_hidden()
 assert not errors,errors
 print('PASS curtain')
 browser.close()
