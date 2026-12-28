"""Follow the first letter with touch controls in a fresh profile."""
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
  p.evaluate('nextFrame(performance.now())')
  p.wait_for_timeout(250)
  p.screenshot(path=str(out/(name+'.jpg')),quality=95)
  print(name,errors,flush=True)
 frame('phone')
 p.set_viewport_size(dict(width=1366,height=768))
 frame('desktop')
 p.set_viewport_size(dict(width=390,height=844))
 p.evaluate('nextFrame(performance.now())')
 print('Furniture before door',sorted(furniture),flush=True)
 p.locator('[data-h=deliver]').tap(timeout=10000)
 p.evaluate("""()=>{
  const noop=()=>{}
  for(let i=1;i<=35&&!document.querySelector('[data-h=work]');i++)
   hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
 }""")
 p.evaluate("""()=>{
  const gl=document.querySelector('#canvas').getContext('webgl2')
  const upload=gl.uniform4fv.bind(gl)
  gl.uniform4fv=(loc,values,...args)=>{
   if(values.length===4 && values[0]===Math.fround(-5.2)){
    window.checkVigil={gl,loc,program:gl.getParameter(gl.CURRENT_PROGRAM)}
   }
   upload(loc,values,...args)
  }
  nextFrame(performance.now())
 }""")
 # Inspect the first pass with the console present, even on a slow cold load.
 p.evaluate("""async()=>{
  for(let i=0;i<120;i++){
   const drawn=[],noop=()=>{}
   hollowFrame(id=>drawn.push(id),noop,10,7,performance.now(),noop,noop)
   if(drawn.includes('hollow-G10')){
    if(!drawn.includes('hollow-D10'))throw Error('Console visible without the inkstand')
    return
   }
   await new Promise(resolve=>setTimeout(resolve,100))
  }
  throw Error('Post office console did not load')
 }""")
 frame('post')
 assert p.evaluate('''()=>{
  const {gl,program,loc}=window.checkVigil
  return gl.getUniform(program,loc).every(x=>x===0)
 }'''), 'Lighting leaked outside the room pass'
 def tap(key):
  p.locator('[data-h="'+key+'"]').first.tap(timeout=10000)
 tap('work')
 tap('back')
 assert not p.locator('.money,.cut-coin,.cut-dust,#mh-wallet img').count()
 assert p.evaluate('midnightTest.state().coins') == 42
 tap('tab7')
 tap('read')
 tap('back')
 assert p.evaluate('midnightTest.state().coins') == 67
 assert not p.locator('[data-h=deliver],[data-h=journalroute]').count()
 print('Letter and journal OK')
 assert not errors,errors
 b.close()
