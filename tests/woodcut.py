"""Run with python tests/woodcut.py while serving the game on port 8765."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.environ.get('SHOTS','/tmp/woodcut'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1366,height=768),device_scale_factor=.5)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(120000)
    page.goto(os.environ.get('HOLLOW_URL','http://localhost:8765/midnight.html'))
    manual=os.getenv('STEP_GL')=='1'
    if manual:
        page.wait_for_selector('#living-start')
        page.evaluate('''()=>{
            const raf=requestAnimationFrame.bind(window)
            window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
            document.querySelector('#living-start').click()
        }''')
        page.wait_for_function('!!window.nextFrame')
        page.evaluate('nextFrame(performance.now())')
    else:
        page.click('#living-start')
    page.wait_for_selector('[data-h=door]',state='attached')
    assert page.locator('.plates button').count()==5
    assert page.evaluate('Array.from(document.querySelectorAll(".plates img")).every(x=>x.naturalWidth)')
    def act(k):
        page.locator('[data-h="'+k+'"]').first.evaluate('(e)=>e.click()')
        print(k,flush=True)
    act('right')
    page.wait_for_timeout(1300)
    if manual:page.evaluate('nextFrame(performance.now())')
    page.screenshot(path=str(out/'turn.jpg'))
    act('left')
    act('closer')
    act('farther')
    for tab in [8,7,4,2,1,0]:
        act('tab'+str(tab))
        assert not page.locator('#hollow.walking').count()
        act('back')
        page.wait_for_selector('#hollow.walking')
    act('exit')
    page.wait_for_selector('#mh-nav')
    if manual:page.evaluate('nextFrame(performance.now())')
    page.screenshot(path=str(out/'shelter.jpg'))
    assert page.evaluate("!!localStorage.getItem('moth-midnight-v1')")
    assert not errors,errors
    print('PASS')
    browser.close()
