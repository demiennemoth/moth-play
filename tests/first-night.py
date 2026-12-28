"""Fresh mobile profile, real crop clock. Only movement to doors is accelerated."""
import os,time
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f)}""")
 start=time.monotonic()
 page.tap('#living-start')
 def act(key):
  print(round(time.monotonic()-start),key,flush=True)
  page.locator('[data-h='+key+']').first.tap(timeout=18000)
 def arrive():
  page.evaluate('''()=>{
   window.ticks??=performance.now()
   const noop=()=>{}
   for(let n=0;n<60;n++)hollowFrame(noop,noop,8,6,window.ticks+=50,noop,noop)
  }''')
 act('deliver')
 arrive()
 act('work')
 act('tab7')
 act('read')
 act('tab12')
 act('tab2')
 for i in range(2):
  page.tap('.bed-list summary')
  act('plot'+str(i))
  act('itemP01')
  act('plant')
 act('irrigate')
 act('tab12')
 for i in range(2):
  act('seekfile'+str(i))
  arrive()
  act('inspectfile'+str(i))
 act('deduce1')
 assert page.locator('#harvest-note').count()
 assert not page.locator('[data-h=cue1]').count()
 page.screenshot(path='/tmp/first-night.png')
 for i in range(3):
  act('errand')
  arrive()
  assert page.locator('.conversation').count()
  act('back')
  act('lead')
 assert not page.locator('[data-h=errand]').count()
 page.wait_for_function("midnightTest.state().midnight.hollow.plots.slice(0,2).every(p=>p.until<=Date.now())",timeout=170000)
 act('tab2')
 act('gather')
 act('tab12')
 act('cue1')
 assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).midnight.hollow.life.curtain[0]===1")
 assert not errors,errors
 print('PASS first night')
 browser.close()
