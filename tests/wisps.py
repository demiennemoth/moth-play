"""Touch intro, audio signal, label placement and camera movement."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/royal'))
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
 p.screenshot(path=str(out/"cover.jpg"))
 p.tap("#mh-sound")
 p.wait_for_function("Living.play.ctx?.state==='running'",timeout=6000)
 p.evaluate("""()=>{const c=Living.play.ctx;window.level=c.createAnalyser();const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(node,...args){if(node===c.destination)connect.call(this,level);return connect.call(this,node,...args)}}""")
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
 def act(k):p.evaluate("k=>document.querySelector('[data-h='+k+']').click()",k)
 frame('town')
 def check():
  assert p.evaluate("""()=>{
   const boxes=Array.from(document.querySelectorAll('.markers button:not([hidden])'),el=>el.getBoundingClientRect())
   const end=document.querySelector('#canvas').getBoundingClientRect().bottom
   return boxes.length===4&&boxes.every(a=>a.top>=end-1&&a.width>40&&a.bottom<=innerHeight&&boxes.every(b=>a===b||a.right<=b.left+.1||a.left>=b.right-.1))
  }""")
 check()
 assert p.evaluate("()=>{const a=new Float32Array(level.fftSize);level.getFloatTimeDomainData(a);return a.some(n=>Math.abs(n)>.00001)}")
 act('lessonskip')
 act('right')
 frame('rotate')
 check()
 p.set_viewport_size(dict(width=1366,height=768))
 frame('wide')
 check()
 act('tab8');act('audio')
 assert not p.evaluate('farmTest.state().midnight.hollow.life.sound')
 assert not errors,errors
 print('PASS')
