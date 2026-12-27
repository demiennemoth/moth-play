"""Verify the two wings, their inventories, and explicit home and farm routes."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/postmark'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.8,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 furniture=set()
 p.on('request',lambda r:furniture.add(r.url.split('/')[-1]) if '/gothic/G' in r.url else None)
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
  timing=p.evaluate('''()=>{
   const t=performance.now()
   nextFrame(t)
   const gl=document.querySelector('#canvas').getContext('webgl2')
   if(gl.isContextLost()||gl.getError())throw Error('GL error')
   return Math.round(performance.now()-t)
  }''')
  print(name,'frame submission ms',timing)
  p.wait_for_timeout(250)
  p.screenshot(path=str(out/(name+'.jpg')),quality=95)
  print(name,errors,flush=True)
 def tap(s): p.locator(s).first.tap(timeout=15000)
 def loc():return p.evaluate("JSON.parse(localStorage['moth-midnight-v1']).location")
 def destination(target):
  for _ in range(25):
   p.evaluate('nextFrame(performance.now())')
   p.wait_for_timeout(200)
   if loc()==target:break
  assert loc()==target,(loc(),target,errors)
  p.wait_for_timeout(800)
  frame(target if p.viewport_size['width']<900 else 'wide-'+target)
 def visit(s):
  tap(s)
  p.wait_for_selector('#hollow.walking')
 frame('town')
 assert p.locator('.plates [data-h=exit]').inner_text()=='Дом'
 tap('[data-h=tab1]')
 frame('wing')
 assert 'Залы приюта' in p.locator('#hollow').inner_text()
 tap('[data-h=store]')
 assert p.locator('[data-model=D01]').count()
 tap('[data-h=back]')
 tap('[data-h=exit]')
 destination('home')
 tap('[data-nav=home]')
 tap('[data-act=wing]')
 p.wait_for_selector('#hollow.interior')
 tap('[data-h=tab2]')
 frame('garden')
 tap('[data-h=farmroute]')
 destination('yard')
 visit('#portal7')
 p.set_viewport_size(dict(width=1366,height=768))
 frame('desktop')
 tap('.plates [data-h=exit]')
 destination('home')
 # Reopen a saved profile containing a furnished hall and a growing crop.
 p.evaluate('''()=>{
  const key='moth-midnight-v1',s=JSON.parse(localStorage[key]),h=s.midnight.hollow
  h.rooms[0]=[{id:'D01',x:1,y:1,rot:0,up:.14}]
  h.bag.D01=0
  h.plots[1]={id:'P01',start:Date.now(),until:Date.now()+180000,wet:true}
  sessionStorage.fixture=JSON.stringify(s)
 }''')
 p.add_init_script('''{
  localStorage.setItem('moth-midnight-v1',sessionStorage.fixture)
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
 }''')
 p.reload()
 p.wait_for_selector('#portal7')
 p.wait_for_function('!!window.nextFrame')
 assert loc()=='home'
 visit('#portal7')
 tap('[data-h=tab1]')
 p.wait_for_selector('[data-h=inspect0]',state='attached')
 frame('saved')
 tap('[data-h=exit]')
 frame('restored')
 assert p.evaluate('''()=>{
  const a=JSON.parse(sessionStorage.fixture),b=JSON.parse(localStorage['moth-midnight-v1'])
  const keep=s=>JSON.stringify([s.coins,s.furniture,s.midnight.hollow.rooms,s.midnight.hollow.plots,s.midnight.hollow.bag])
  return b.location==='home' && keep(a)===keep(b)
 }''')
 assert not errors,errors
 print('PASS destinations',flush=True)
 b.close()
