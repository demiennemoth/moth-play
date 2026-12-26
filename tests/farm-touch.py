"""Fresh touch profile. Verify the greenhouse, picking, persisted progress and GPU state."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('SHOTS','/tmp/farm-touch'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,device_scale_factor=.7,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(180000)
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 p.evaluate("""() => {
   document.querySelector('#mh-cover').close()
   const gl=document.querySelector('#canvas').getContext('webgl2')
   window.calls=0
   for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const draw=gl[fn].bind(gl)
     gl[fn]=(...args)=>{window.calls++;return draw(...args)}
   }
 }""")
 def snap(k):
  p.wait_for_timeout(1200)
  p.screenshot(path=str(out/(k+'.jpg')),quality=95)
  print(k,errors,flush=True)
 snap('yard')
 print(p.evaluate('''async()=> {
   const frame=()=>new Promise(requestAnimationFrame)
   await frame()
   const start=performance.now(), before=window.calls
   for(let i=0;i<4;i++)await frame()
   const gl=document.querySelector('#canvas').getContext('webgl2')
   return {draws:(window.calls-before)/4,ms:(performance.now()-start)/4,error:gl.getError()}
 }'''),flush=True)
 assert p.evaluate('farmTest.plotCount')==80
 assert p.evaluate('farmTest.renderer')=='webgl2'
 def tap(x,y): p.touchscreen.tap(x,y)
 # The first visit is now a close view of the cottage. Switch to the overview for distant facilities.
 p.locator('#top').tap()
 p.wait_for_timeout(500)
 # Project world coordinates using two actual plot centres to account for the HUD.
 pos=p.evaluate("""()=>{
  const a=farmTest.point('P01'),b=farmTest.point('P80')
  const l={plots:Array.from({length:80},(_,i)=>({id:i}))}
  Orchard.layout(l)
  const [u,v]=[l.plots[0],l.plots[79]]
  return [a.x+(6.9-u.x)*(b.x-a.x)/(v.x-u.x),a.y+(-19-u.y)*(b.y-a.y)/(v.y-u.y)]
 }""")
 tap(*pos)
 p.wait_for_selector('#mh-panel[data-book=farm][open]')
 snap('seeds')
 p.evaluate("document.getElementById('mh-panel').close()")
 p.set_viewport_size(dict(width=1280,height=800))
 snap('desktop')
 before=p.evaluate("farmTest.state().plots")
 p.reload()
 p.wait_for_function("!!window.farmTest")
 assert p.evaluate("farmTest.state().plots")==before
 assert not errors,errors
 b.close()
