"""Touch furniture placement, preview isolation and album rendering."""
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
 p.add_init_script("""{
   window.mappedDraws=0
   const proto=WebGL2RenderingContext.prototype, set=proto.vertexAttrib1f
   proto.vertexAttrib1f=function(slot,value){
     if(slot===7 && value===1) mappedDraws++
     return set.call(this,slot,value)
   }
 }""")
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
 tap('[data-h=lessonskip]')
 tap('[data-h=tab4]')
 for i,name in [(7,'relics'),(6,'residents'),(1,'decor'),(5,'street')]:
  p.locator('[data-choice=cat]').select_option(str(i))
  p.wait_for_selector('.tray canvas.rendered')
  frame(name)
 tap('[data-h=exit]')
 destination('home')
 def saved():return p.evaluate("JSON.parse(localStorage['moth-midnight-v1']).furniture")
 old=saved()
 tap('[data-nav=home]')
 frame('select')
 p.touchscreen.tap(302,441)
 frame('selected')
 assert p.evaluate("window.homeDraft?.id")=='chair'
 p.touchscreen.tap(194,403)
 tap('[data-room=turn]')
 frame('preview')
 assert saved()==old
 tap('[data-room=cancel]')
 assert saved()==old
 p.evaluate('moveHome(3.58,-2.37);moveHome(-2.8,2)')
 assert p.locator('[data-room=save]').is_disabled()
 p.evaluate('moveHome(.25,0)')
 tap('[data-room=turn]')
 tap('[data-room=save]')
 chair=next(q for q in saved() if q['id']=='chair')
 assert (chair['x'],chair['y'],chair['rot'])==(.25,0,21),chair
 tap('[data-room=done]')
 p.set_viewport_size(dict(width=1280,height=800))
 frame('placed')
 tap('[data-quick=dress]')
 p.evaluate('''()=>{for(const id of ['C04','C10','C18','C30'])document.querySelector('[data-id='+id+']').click()}''')
 p.evaluate('window.mappedDraws=0')
 frame('try')
 p.wait_for_timeout(900)
 frame('outfit')
 p.set_viewport_size(dict(width=390,height=844))
 frame('closet')
 assert p.evaluate('window.mappedDraws')>0, 'No garment drawn with its embedded map'
 assert p.evaluate('''()=>Array.from(document.querySelectorAll('#rack button')).every(b=>b.scrollHeight<=b.clientHeight+1)''')
 tap('#cancel')
 assert saved()==[chair if q['id']=='chair' else q for q in old]
 assert not errors,errors
 print('PASS')
 b.close()
