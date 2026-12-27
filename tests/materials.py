"""Render well and gallery materials with an isolated yard save and a touch camera."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.environ.get('SHOTS','/tmp/materials'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=440,height=830),device_scale_factor=1,has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(120000)
 p.goto(os.environ.get('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 p.evaluate("""()=>{
 const save=JSON.parse(localStorage['moth-midnight-v1'])
 save.location='yard';save.positions.yard={x:11,y:-24,rot:180}
 sessionStorage.garden=JSON.stringify(save)
 }""")
 p.add_init_script("""{
 localStorage['moth-midnight-v1']=sessionStorage.garden
 const original=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):original(f)
 }""")
 p.reload()
 p.wait_for_function('!!window.nextFrame && window.Reliquary?.ready')
 p.evaluate("""async()=>{
  document.querySelector('#mh-cover').close()
  await Promise.all(['damask','relief','livery'].map(name=>{const img=new Image();img.src='engraving/'+name+'.webp';return img.decode()}))
  document.querySelector('#focus').click()
  nextFrame(performance.now())
 }""")
 p.screenshot(path=str(out/'well.jpg'),quality=96)
 assert p.evaluate("""()=>{let gl=document.querySelector('#canvas').getContext('webgl2')
 return !gl.isContextLost()&&!gl.getError()&&farmTest.plotCount===80}""")
 assert not errors,errors
 print('PASS well',flush=True)
 b.close()
