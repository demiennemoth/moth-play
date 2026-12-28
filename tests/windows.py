"""Touch test from an older profile through a saved decision and a second visit."""
import os,time
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{
  const save=midnightTest.state(),h=save.midnight.hollow
  delete h.life.bonds
  Object.assign(h,{stock:2,tea:2,lessons:false})
  Object.assign(h.life,{chapter:5,letter:true,curtain:[1,1,2,2]})
  sessionStorage.seed=JSON.stringify(save)
 }""")
 page.add_init_script("""if(sessionStorage.seed){
 localStorage['moth-midnight-v1']=sessionStorage.seed
 delete sessionStorage.seed
 }""")
 def resume():
  page.reload()
  page.wait_for_selector('#living-start',timeout=90000)
  page.evaluate("""()=>{const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)}""")
  page.tap('#living-start')
 start=time.monotonic()
 resume()
 def act(key):
  print(round(time.monotonic()-start),key,flush=True)
  page.locator('[data-h='+key+']').first.tap(timeout=18000)
 def arrive():
  page.evaluate('''()=>{
   window.ticks??=performance.now()
   const noop=()=>{}
   for(let n=0;n<60;n++)hollowFrame(noop,noop,8,6,window.ticks+=50,noop,noop)
  }''')
 def state():return page.evaluate('midnightTest.state().midnight.hollow')
 act('tab7')
 act('tab13')
 act('neighbor0')
 arrive()
 page.screenshot(path='/tmp/visitor115.png')
 act('greet')
 act('order')
 act('order')
 act('promise0')
 act('neighbor0')
 arrive()
 page.screenshot(path='/tmp/scene115.png')
 act('decide0')
 assert state()['tea']==0
 resume()
 act('tab7')
 act('tab13')
 act('neighbor0')
 arrive()
 act('reply0')
 assert state()['life']['bonds'][0]==4
 assert state()['affection']['0']>=3
 act('tab13')
 page.screenshot(path='/tmp/windows115.png')
 act('back')
 assert page.locator('.codex').count()
 act('tab13')
 page.tap('.neighbors summary')
 act('invite0')
 act('guest')
 assert state()['life']['invitee']==0
 assert 'Эдгар снимает' in page.locator('#hollow').inner_text()
 page.wait_for_function('!!window.nextFrame')
 page.evaluate('nextFrame(performance.now())')
 page.wait_for_timeout(500)
 page.screenshot(path='/tmp/hall115.png')
 assert page.evaluate('document.querySelector("#canvas").getContext("webgl2").getError()===0')
 assert not errors,errors
 print('PASS windows')
 browser.close()
