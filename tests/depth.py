"""Audit the street pass over eight bearings on a fresh WebGL2 context."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(os.environ.get('SHOTS','/tmp/depth'))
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
  const gl=document.querySelector('#canvas').getContext('webgl2')
  const original=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>fn.name==='frame'?(window.nextFrame=fn,1):original(fn)
  window.stats={copies:0,alpha:0,illegal:0}
  const blit=gl.blitFramebuffer.bind(gl),blend=gl.blendColor.bind(gl)
  gl.blitFramebuffer=(...args)=>{if(args[8]&gl.DEPTH_BUFFER_BIT)stats.copies++;blit(...args)}
  gl.blendColor=(...args)=>{
   if(args[3]>0){stats.alpha++;if(gl.getParameter(gl.DEPTH_WRITEMASK))stats.illegal++}
   blend(...args)
  }
  document.querySelector('#living-start').click()
 }""")
 p.wait_for_function('!!window.nextFrame')
 for i in range(9):
  result=p.evaluate("""i=>{
   if(i)document.querySelector('[data-h=right]').click()
   nextFrame(performance.now()+i*350)
   const g=document.querySelector('#canvas').getContext('webgl2')
   return [g.getError(),g.getParameter(g.DEPTH_WRITEMASK),g.isEnabled(g.DEPTH_TEST),g.isEnabled(g.BLEND)]
  }""",i)
  assert result==[0,True,True,False],result
  if i in (0,1,3,5,7,8):p.screenshot(path=str(out/(str(i)+'.jpg')),quality=95)
 stats=p.evaluate('window.stats')
 print(stats,errors)
 assert stats['alpha']>0 and stats['copies']==stats['illegal']==0 and not errors
 b.close()
