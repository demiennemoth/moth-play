"""Touch objects in a mobile profile. Accelerate walking and crop time."""
import os,time
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
 page.wait_for_selector('#living-start',timeout=90000)
 page.evaluate("""()=>{const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)}""")
 start=time.monotonic()
 page.tap('#living-start')
 def act(key):
  print(round(time.monotonic()-start),key,flush=True)
  page.locator('[data-h='+key+']').first.tap(timeout=18000)
 def arrive():
  page.evaluate('''()=>{
   window.ticks??=performance.now()
   const noop=()=>{}
   for(let n=0;n<60;n++)hollowFrame(noop,noop,8,6,window.ticks+=50,noop,noop)
  }''')
 def snap(n):
  page.wait_for_function('!!window.nextFrame')
  for i in range(2):
   page.evaluate('nextFrame(performance.now())')
   page.wait_for_timeout(500)
  page.screenshot(path='/tmp/'+os.getenv('V','world')+n+'.png')
  print(n,page.locator('#canvas').bounding_box(),flush=True)
 def state():return page.evaluate('midnightTest.state().midnight.hollow')
 tap=page.touchscreen.tap
 snap('walk')
 for width in [320,360]:
  page.set_viewport_size(dict(width=width,height=800))
  page.tap('.watch summary')
  boxes=page.locator('.exposure button').evaluate_all('els=>els.map(e=>e.getBoundingClientRect().toJSON())')
  assert len(boxes)==6
  for i,a in enumerate(boxes):
   assert a['left']>=0 and a['right']<=width and a['height']>=44
   for b in boxes[:i]:
    assert a['right']<=b['left'] or b['right']<=a['left'] or a['bottom']<=b['top'] or b['bottom']<=a['top']
  page.tap('.watch summary')
 snap('street')
 tap(259,275)
 arrive()
 snap('post')
 assert page.locator('[data-h=work]').is_visible()
 tap(58,398)
 tap(180,398)
 assert state()['life']['curios']==[0,2]
 snap('picked')
 tap(198,302)
 assert state()['life']['letter']
 act('back')
 act('tab0')
 act('go3')
 snap('lesson')
 assert page.locator('.plates [data-h=tab7]').count()==1
 assert not page.locator('.lesson [data-h=tab7]').count()
 page.tap('.watch summary')
 act('right')
 act('closer')
 assert '118%' in page.locator('.exposure small').text_content()
 snap('camera')
 act('resetview')
 page.tap('.watch summary')
 act('tab7')
 act('read')
 act('tab2')
 snap('garden')
 tap(90,212)
 assert state()['plots'][0]['id']=='P01'
 tap(150,212)
 tap(41,249)
 assert all(p['wet'] for p in state()['plots'][:2])
 page.evaluate('()=>{const t=Date.now();Date.now=()=>t+600000}')
 tap(90,212)
 assert state()['stock'] and not state()['plots'][0]
 act('tab12')
 act('seekfile0')
 arrive()
 snap('seal')
 tap(100,311)
 assert state()['life']['inquest'][0]==1
 act('tab1')
 snap('hall')
 tap(282,190)
 assert 'Кусачий конверт' in page.locator('#hollow').text_content()
 tap(41,114)
 assert page.locator('.neighbors [data-h=neighbor0]').count()==1
 act('back')
 assert page.locator('#hollow.interior').count()
 assert not errors,errors
 print('PASS world')
 browser.close()
