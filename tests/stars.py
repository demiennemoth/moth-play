from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1200,height=740),device_scale_factor=.65)
 errors=[]
 p.on("pageerror",lambda e: errors.append(str(e)))
 p.goto("http://localhost:8765/midnight.html")
 p.wait_for_selector('#living-start')
 p.evaluate("""()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f);document.querySelector('#living-start').click()}""")
 p.wait_for_function('!!window.nextFrame')
 def act(k):p.locator('[data-h="'+k+'"]').first.evaluate('(e)=>e.click()')
 def snap(name):
  p.evaluate('nextFrame(performance.now())')
  p.screenshot(path='/tmp/'+name+'.jpg')
 act('tab1')
 def state():return p.evaluate('midnightTest.state().midnight')
 for level,moves in enumerate([[2],[1,3],[0,2,4]],1):
  act('stars')
  act('spark0')
  act('restartstars')
  if level==1:snap('puzzle104')
  for i in moves:act('spark'+str(i))
  assert state()['hollow']['stars']['won']==level
  snap('relic104-'+str(level))
 dust=state()['dust']
 act('stars')
 moves=[[0,3],[1,4],[0,1,2],[2,3],[1,2,4],[0,4],[1,2]]
 for i in moves[state()['hollow']['stars']['stamp']%7]:act('spark'+str(i))
 assert state()['dust']==dust+1
 assert p.locator('[data-h=stars]').is_disabled()
 act('relic1')
 assert state()['hollow']['stars']['display']==1
 p.set_viewport_size(dict(width=390,height=844))
 snap('phone104')
 act('relic0')
 assert state()['hollow']['stars']['display']==0
 assert not errors,errors
 print('PASS')
 b.close()
