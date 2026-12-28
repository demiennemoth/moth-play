"""Inspect a full cabinet in an isolated profile, including switching and rotation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('SHOTS','/tmp/enamel'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{
  const save=midnightTest.state(),h=save.midnight.hollow
  h.life.curios=Array.from({length:30},(_,i)=>(i+1)%30)
  h.lessons=false
  sessionStorage.full=JSON.stringify(save)
 }""")
 page.add_init_script("if(sessionStorage.full)localStorage['moth-midnight-v1']=sessionStorage.full")
 page.reload()
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)}""")
 page.tap('#living-start')
 def act(k):page.locator('[data-h='+k+']').first.tap(timeout=15000)
 act('tab1')
 act('loupe')
 page.wait_for_function('!!window.nextFrame')
 names=set()
 for i in range(30):
  names.add(page.locator('.loupe h2').inner_text())
  if i%2:act('spinright')
  page.evaluate('nextFrame(performance.now())')
  page.wait_for_timeout(120)
  assert page.evaluate('''()=>{const gl=document.querySelector('#canvas').getContext('webgl2');return !gl.isContextLost()&&!gl.getError()}''')
  page.screenshot(path=str(out/('%02d.png'%i)))
  print(i,flush=True)
  act('turncase')
 assert len(names)==30
 act('prevcase')
 act('turncase')
 page.mouse.move(143,288)
 page.mouse.down()
 page.mouse.move(239,288,steps=4)
 page.mouse.up()
 assert page.evaluate('''()=>{let angle;const noop=()=>{};hollowFrame((id,x,z,h,r)=>{if(id==='hollow-curio0')angle=r},noop,7,9,performance.now(),noop,noop);return Math.abs(angle)>60}''')
 page.evaluate('nextFrame(performance.now())')
 page.screenshot(path=str(out/'angle.png'))
 assert (out/'angle.png').read_bytes()!=(out/'00.png').read_bytes()
 act('back')
 assert page.locator('#hollow.interior').count()
 assert not errors,errors
 print('PASS cabinet')
 browser.close()
