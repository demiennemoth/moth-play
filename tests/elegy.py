"""Touch navigation, atlas, construction, move and storage."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/postmark'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.8,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response', lambda r:errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(120000)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 print(p.url,p.evaluate('performance.getEntriesByType("resource").map(x=>x.name).filter(n=>n.includes("loader.js"))'),flush=True)
 # Run one real engine frame per sample, keeping the terminal screenshot stable under software GL.
 p.evaluate("""()=>{
  const original=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>fn.name==='frame'?(window.nextFrame=fn,1):original(fn)
  document.querySelector('#living-start').click()
 }""")
 p.wait_for_function('!!window.nextFrame')
 def frame(name):
  p.evaluate('nextFrame(performance.now())')
  p.wait_for_timeout(250)
  p.screenshot(path=str(out/(name+'.jpg')),quality=95)
  print(name,errors,flush=True)
 frame('start')
 p.evaluate("document.querySelector('[data-h=atlasdial]').click()")
 p.wait_for_function("Array.from(document.querySelectorAll('.atlas img')).filter(x=>x.naturalWidth>0).length===12")
 frame('atlas')
 p.evaluate("document.querySelector('[data-h=go11]').click()")
 frame('well')
 p.evaluate("document.querySelector('[data-h=farmroute]').click()")
 frame('farm')

 def state():return p.evaluate('farmTest.state()')
 def build(mode):
  if not p.evaluate('window.buildMode'):p.locator('#mh-visit button').last.tap()
  assert not p.locator('#mh-panel').is_visible()
  if mode=='new':frame('build')
  p.locator('[data-tool="'+mode+'"]').tap(timeout=5000)
 def confirm():
  p.locator('[data-tool=confirm]').tap(timeout=5000)
 def tap(key):
  point=p.evaluate('k=>farmTest.point(k)',key)
  print(key,point,flush=True)
  p.touchscreen.tap(point['x'],point['y'])
  p.wait_for_timeout(450)
  p.evaluate('nextFrame(performance.now()+500)')
 old=state()
 assert sum(a['state']!='locked' for a in old['plots'].values())==1
 build('new')
 frame('placing')
 tap('P04')
 assert state()['coins']==old['coins']
 frame('preview')
 confirm()
 print(state()['plots']['P04'],errors)
 assert state()['coins']==old['coins']-12
 build('move')
 tap('P04')
 tap('P12')
 confirm()
 assert state()['plots']['P04']['state']=='locked' and state()['plots']['P12']['state']=='empty'
 frame('moved')
 build('store')
 p.locator('[data-tool=all]').tap()
 confirm()
 assert state()['midnight']['storedBeds']==2
 p.locator('[data-tool=done]').tap()
 build('new')
 tap('P04')
 confirm()
 assert state()['coins']==old['coins']-12 and state()['midnight']['storedBeds']==1
 # Load an occupied legacy garden without changing the engine save key.
 p.evaluate("""()=>{
  const save=farmTest.state()
  Object.assign(save.plots.P04,{state:'growing',crop:'moon',watered:true,until:Date.now()+800000})
  save.plots.P05.state='empty'
  save.harvest=1
  sessionStorage.legacy=JSON.stringify(save)
 }""")
 p.add_init_script("""{
  localStorage['moth-midnight-v1']=sessionStorage.legacy
  const original=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>fn.name==='frame'?(window.nextFrame=fn,1):original(fn)
 }""")
 p.reload()
 p.wait_for_function('!!window.nextFrame&&window.Reliquary?.ready')
 p.evaluate("document.querySelector('#mh-cover').close();document.querySelector('#focus').click()")
 frame('legacy')
 crop=state()['plots']['P04']
 assert crop['crop']=='moon' and state()['plots']['P05']['state']=='empty'
 build('move')
 tap('P04')
 tap('P12')
 confirm()
 assert state()['plots']['P12']==crop
 p.locator('[data-nav=quests]').tap()
 frame('quests')
 before=state()['coins']
 p.locator('[data-act="offering:0"]').tap()
 assert state()['coins']==before+12 and state()['harvest']==0
 assert not errors,errors
 print('PASS',flush=True)
