"""Play the three sounds and verify wrong answers, one-time reward and silence."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.add_init_script("""window.clips=[];window.Audio=class extends Audio{
  constructor(src){super(src);clips.push(this)}
 }""")
 p.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
 p.wait_for_selector('#living-start')
 p.evaluate("""()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)}""")
 p.tap('#living-start')
 p.wait_for_function('!!window.nextFrame')
 def act(k):p.locator('[data-h="'+k+'"]').first.tap()
 def state():return p.evaluate('midnightTest.state().midnight')
 def snap(name):
  p.evaluate('nextFrame(performance.now())')
  p.screenshot(path='/tmp/'+name+'.jpg')
 def hear(name):
  p.wait_for_function('name=>clips.at(-1)?.src.endsWith(name+".mp3")&&clips.at(-1).currentTime>0',arg=name,timeout=10000)
  print(name,flush=True)
 act('lessonskip')
 act('tab7')
 act('mirror')
 assert not p.evaluate('clips.length')
 act('echoaudio')
 hear('knock')
 act('answer00')
 assert p.locator('.mirror [role=status]').count()
 snap('echo107')
 act('answer01')
 hear('toll')
 act('answer12')
 hear('hinge')
 p.set_viewport_size(dict(width=1200,height=740))
 snap('guest107')
 act('echoaudio')
 assert p.evaluate('clips.every(c=>c.paused)')
 dust=state()['dust']
 act('answer20')
 assert state()['dust']==dust+3
 act('tab7')
 act('mirror')
 assert state()['hollow']['seals']==3 and not p.locator('[data-h^=answer]').count()
 act('tab0')
 act('go5')
 snap('grave107')
 p.keyboard.down('ArrowUp')
 p.evaluate('''()=>{const noop=()=>{};for(let i=1;i<=6;i++)hollowFrame(noop,noop,10,7,performance.now()+i*100,noop,noop)}''')
 p.keyboard.up('ArrowUp')
 assert 'твоё имя' in p.inner_text('#hollow output')
 assert not errors,errors
 print('PASS')
 b.close()
