"""Learn the game with touch controls in a fresh profile."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/after105'))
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
 p.screenshot(path=str(out/"cover.jpg"))
 def galleries():return p.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('collection.bin')).length")
 assert galleries()==0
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
 def tap(key):
  p.locator('[data-h="'+key+'"]').first.tap(timeout=12000)
 def step(n):
  assert str(n)+'/7' in p.locator('.lesson strong').inner_text()
 step(1)
 frame("first")
 tap('lessonskip')
 assert not p.locator('.lesson').count()
 tap('tab8')
 tap('lessonstart')
 step(1)
 frame("first")
 p.evaluate('nextFrame(performance.now())')
 p.locator('[data-h=deliver]').tap(timeout=10000)
 p.evaluate("""()=>{
  const noop=()=>{}
  for(let i=1;i<=35&&!document.querySelector('[data-h=work]');i++)
   hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
 }""")

 step(2)
 tap('work')
 step(3)
 frame('letter')
 tap('tab7')
 step(4)
 frame('journal')
 tap('trace1')
 assert 'зарубок' in p.locator('.first-letter [role=status]').inner_text()
 tap('trace2')
 frame('thread')
 assert galleries()==1
 p.add_init_script('''{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
 }''')
 p.reload()
 assert p.locator('#living-start').inner_text()=='Вернуться к письму'
 p.locator('#living-start').tap()
 p.wait_for_function('!!window.nextFrame')
 assert 'Узелок' in p.locator('.first-letter [role=status]').inner_text()
 assert p.evaluate('midnightTest.state().midnight.hollow.life.trace')==2
 tap('read')
 tap('omitplay')
 step(5)
 frame('reply')
 assert p.evaluate('midnightTest.state().coins')==67
 tap('tab1')
 step(6)
 tap('stars')
 step(7)
 tap('spark0')
 frame('hint')
 for _ in range(5):
  if p.locator('[data-h=lessonend]').count():break
  tap('hintmove')
  p.locator('.lesson-target').tap(timeout=10000)
 frame('finish')
 tap('lessonend')
 assert not p.locator('.lesson').count()
 state=p.evaluate('midnightTest.state()')
 assert state['coins']==67 and state['midnight']['hollow']['stars']['won']==1
 assert not state['midnight']['hollow']['lessons']
 assert not errors,errors
 tap('tab2')
 tap('gardenhelp')
 tap('plot0')
 p.locator('.lesson [data-h^=item]').tap()
 tap('plant')
 if not p.evaluate('midnightTest.state().midnight.hollow.plots[0].wet'):
  tap('plot0')
 assert p.evaluate('midnightTest.state().midnight.hollow.plots[0].wet')
 p.evaluate('''()=>{const t=Date.now();Date.now=()=>t+120000}''')
 p.wait_for_selector('.lesson [data-h=plot0]')
 tap('plot0')
 frame('harvest')
 assert '4/4' in p.locator('.lesson strong').inner_text()
 tap('tab7')
 assert p.locator('[data-h=kindle]').count()==1
 assert not errors,errors
 print('PASS')
 b.close()
