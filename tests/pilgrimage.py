"""Fresh story run via UI controls, stepping movement frames in software WebGL."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.85,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(45000)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 p.evaluate("""()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f);document.querySelector('#living-start').click()}""")
 p.wait_for_function('!!window.nextFrame')
 def advance():
  p.evaluate("""()=>{const noop=()=>{};for(let i=0;i<45;i++)hollowFrame(noop,noop,8,7,(window.simTime=Math.max(performance.now(),window.simTime||0)+80),noop,noop)}""")
 def snap(name):
  p.evaluate('nextFrame(Math.max(performance.now(),window.simTime||0))')
  p.screenshot(path='/tmp/'+os.getenv('PREFIX','after')+name+'.jpg')
 def act(*keys):
  for key in keys:
   print(key,flush=True)
   p.locator('[data-h="'+key+'"]').first.evaluate('(e)=>e.click()')
   if key.startswith('go'):p.evaluate('nextFrame(Math.max(performance.now(),window.simTime||0))')
   if key in ['door','deliver','loot'] or key.startswith('meet'):advance()
 def state():return p.evaluate('midnightTest.state().midnight.hollow')
 def read(n):
  if p.locator('[data-h=back]').count():act('back')
  act('tab7','read')
  if n==1:act('omitplay')
  assert state()['life']['chapter']==n
  print('chapter',n,flush=True)
 act('lessonskip')
 snap('square')
 act('deliver','work')
 read(1)
 snap('book')
 if os.getenv('GUIDED'):
  p.on('dialog',lambda dialog:dialog.accept())
  def lead():
   print('route',p.locator('[data-h=lead]').first.inner_text(),flush=True)
   p.locator('[data-h=lead]').first.tap()
   advance()
  def claim(n):
   lead()
   act('read')
   assert state()['life']['chapter']==n
  for _ in range(3):lead()
  claim(2)
  for _ in range(2):
   lead()
   act('work')
  claim(3)
  for j in range(10,14):
   lead()
   assert str(j) in state()['lights']
  snap('lights')
  claim(4)
  lead()
  act('work')
  claim(5)
  snap('ending')
  lead()
  assert p.locator('[data-h=tab7]').count()
  assert not errors,errors
  print('PASS guided')
  b.close()
  quit()
 for j,i in [(2,0),(2,1),(3,3)]:
  act('tab0','go'+str(j))
  act('meet'+str(i))
  if p.locator('[data-h=back]').count():act('back')
 read(2)
 for j in [5,8]:
  act('tab0','go'+str(j),'door','work')
  if j==5:act('back')
 read(3)
 for j in range(10,14):
  act('tab0','go'+str(j))
  act('loot')
  assert str(j) in state()['lights']
 snap('lights')
 read(4)
 act('tab0','go4','door','work')
 read(5)
 snap('ending')
 assert not errors,errors
 print('PASS')
 b.close()
