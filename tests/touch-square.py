"""Start in portrait with real touch events, rotate, resize, enter and leave the post office."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('SHOTS','/tmp/touch-square'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(is_mobile=True,has_touch=True,device_scale_factor=float(os.getenv('DPR','1')),viewport=dict(width=360,height=800))
    page.set_default_timeout(150000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script('''{window.depthCopies=0; const proto=WebGL2RenderingContext.prototype, copy=proto.blitFramebuffer; proto.blitFramebuffer=function(...args){if(args[8] & this.DEPTH_BUFFER_BIT)window.depthCopies++;return copy.apply(this,args)}}''')
    page.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
    page.tap('#living-start')
    page.wait_for_selector('[data-h=door]',state='attached')
    def tap(k):page.tap('[data-h='+k+']')
    def snap(k):
        page.wait_for_timeout(1450)
        page.screenshot(path=str(out/(k+'.jpg')),quality=95)
        assert page.evaluate('''() => {let g=document.querySelector("#canvas").getContext("webgl2");return g&&!g.isContextLost()&&!g.getError()}''')
        print(k,flush=True)
    snap('start')
    page.touchscreen.tap(118,430)
    page.wait_for_timeout(240)
    page.screenshot(path=str(out/'walk.jpg'),quality=95)
    page.tap('.watch summary')
    tap('right')
    tap('closer')
    page.tap('.watch summary')
    snap('right')
    page.set_viewport_size(dict(width=800,height=360))
    snap('wide')
    tap('nearby')
    boxes=page.locator('.markers button:visible').evaluate_all('els=>els.map(e=>e.getBoundingClientRect().toJSON())')
    for i,a in enumerate(boxes):
        for b in boxes[:i]:
            assert a['right']<=b['left'] or b['right']<=a['left'] or a['bottom']<=b['top'] or b['bottom']<=a['top'],boxes
    page.set_viewport_size(dict(width=360,height=800))
    page.tap('.watch summary')
    tap('resetview')
    page.tap('.watch summary')
    if not page.is_visible('[data-h=door]'):tap('nearby')
    tap('door')
    page.wait_for_selector('[data-h=work]')
    tap('back')
    snap('return')
    print('Depth copies',page.evaluate('window.depthCopies'))
    assert page.evaluate('window.depthCopies')==0
    assert not errors,errors
    browser.close()
