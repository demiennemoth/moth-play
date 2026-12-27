"""Fresh mobile profile, direct movement, save continuity and rollback."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:(print(d.type,d.message,flush=True),d.accept()))
 p.set_default_timeout(45000)
 p.add_init_script("""const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)""")
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 def title(new):
  p.wait_for_selector('#living-start')
  assert ('Начать' if new else 'Продолжить') in p.inner_text('#living-start')
  assert p.is_visible('#mh-new')!=new
  p.screenshot(path='/tmp/'+('new' if new else 'continue')+'106.jpg')
 def start():
  p.tap('#living-start')
  p.wait_for_selector('[data-h=deliver]')
  p.evaluate('nextFrame(performance.now())')
 def pos():
  return p.evaluate("""()=>{let player;const noop=()=>{}
   window.t=(window.t||performance.now())+55
   hollowFrame(noop,v=>player=v,6,8,t,noop,noop)
   return [player.x,player.y]}""")
 def act(k):p.locator('[data-h="'+k+'"]').first.tap()
 title(True)
 start()
 act('lessonskip')
 a=pos()
 touch=p.context.new_cdp_session(p)
 def finger(event,x):
  touch.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[dict(x=x,y=465)] if x else []))
 finger('touchStart',140)
 finger('touchMove',210)
 assert p.is_visible('.moth-stick')
 c=pos()
 assert c[0]>a[0],(a,c)
 p.evaluate('nextFrame(window.t+50)')
 p.screenshot(path='/tmp/stick106.jpg')
 finger('touchEnd',None)
 c=pos()
 assert pos()==c and not p.is_visible('.moth-stick')
 p.keyboard.down('ArrowLeft')
 d=pos()
 p.keyboard.up('ArrowLeft')
 assert d[0]<c[0] and pos()==d
 p.touchscreen.tap(232,456)
 assert pos()!=d
 print('Movement OK',flush=True)
 act('tab8')
 act('slot')
 p.reload()
 title(False)
 p.set_viewport_size(dict(width=1366,height=768))
 p.screenshot(path='/tmp/wide106.jpg')
 p.set_viewport_size(dict(width=390,height=844))
 with p.expect_navigation():p.tap('#mh-new')
 title(True)
 start()
 assert p.is_visible('.lesson')
 act('tab8')
 with p.expect_navigation():act('beforeNew')
 title(False)
 assert p.evaluate("!!localStorage['moth-slot-1'] && !midnightTest.state().midnight.hollow.lessons")
 assert not errors,errors
 print('PASS')
 b.close()
