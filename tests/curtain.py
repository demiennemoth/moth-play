"""Rehearse the full stage in an isolated profile, stepping the WebGL renderer."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
 }""")
 p.goto('http://localhost:8765/midnight.html')
 p.tap('#living-start')
 def act(k):p.tap('[data-h='+k+']',timeout=12000)
 act('tab7')
 act('postroute')
 def advance():
  p.evaluate("""()=>{
   const noop=()=>{}
   for(let i=1;i<=35;i++)hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
  }""")
 advance()
 act('work')
 act('tab7')
 act('read')
 coins=p.evaluate('midnightTest.state().coins')
 def shot(n):
  p.evaluate('nextFrame(performance.now())')
  p.screenshot(path='/tmp/stage'+str(n)+'.png')
  print(n,errors,flush=True)
  assert not errors
  assert p.evaluate("!document.querySelector('#canvas').getContext('webgl2').getError()")
 shot(1)
 for i,n in enumerate([1,1,0,2,1]):
  if i==2:
   p.reload()
   p.tap('#living-start')
   p.set_viewport_size(dict(width=860,height=530))
   shot('wide')
  act('cord'+str(n))
  advance()
  shot(i+2)
 assert p.evaluate("midnightTest.state().midnight.hollow.life.ordeal")==7
 assert p.locator('[data-h=breakfast]').count()==1
 assert p.evaluate('midnightTest.state().coins')==coins
 b.close()
