"""Capture the post office at desktop and mobile breakpoints."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.environ.get('SHOTS','/tmp/vesper'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1366,height=768),device_scale_factor=.5)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(120000)
    page.goto(os.environ.get('HOLLOW_URL','http://localhost:8765/midnight.html'))
    page.click('#living-start')
    page.wait_for_selector('[data-h=door]',state='attached')
    assert page.locator('.plates button').count()==5
    assert page.evaluate('Array.from(document.querySelectorAll(".plates img")).every(x=>x.naturalWidth)')
    page.wait_for_timeout(1700)
    page.screenshot(path=str(out/'square.jpg'),quality=96)
    page.set_viewport_size(dict(width=390,height=844))
    page.wait_for_timeout(1500)
    page.screenshot(path=str(out/'mobile.jpg'),quality=96)
    page.set_viewport_size(dict(width=1366,height=768))
    for _ in range(3):
        page.locator('[data-h=closer]').evaluate('e=>e.click()')
    page.wait_for_timeout(1600)
    page.screenshot(path=str(out/'close.jpg'),quality=98)
    def click(key):page.locator('[data-h='+key+']').click()
    for key in ['nearby','door','work','tab7','read','leaf1']:
        click(key)
    assert 'Письмо подписано моей рукой. На нём завтрашнее число.' in page.locator('.letterleaf').inner_text()
    assert page.evaluate("JSON.parse(localStorage['moth-midnight-v1']).midnight.hollow.life.chapter")==1
    assert not errors,errors
    browser.close()
