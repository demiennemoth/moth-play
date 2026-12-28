"""Fresh Chromium profile. Serve the repository root at localhost:8765."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
out = Path(os.environ.get('SHOTS', '/tmp/lantern'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':390,'height':844})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(120000)
    page.goto(os.getenv('HOLLOW_URL','http://localhost:8765/midnight.html'))
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('moth-midnight-v1')).midnight.hollow")
    def act(key):
        page.locator('[data-h="'+key+'"]').first.click()
        print(key,flush=True)
    page.click('#living-start')
    page.wait_for_selector('[data-h=door]',state='attached')
    page.click('.watch summary')
    act('closer')
    assert '118%' in page.inner_text('.exposure small')
    act('resetview')
    assert '100%' in page.inner_text('.exposure small')
    page.keyboard.press('Escape')
    assert page.is_visible('.walking') and not page.is_visible('.exposure')
    act('tab2')
    seeds = state()['bag']['P01']
    page.click('.bed-list summary')
    act('plot0')
    act('itemP01')
    act('plant')
    assert state()['bag']['P01']==seeds-1 and state()['plots'][0]['id']=='P01'
    if not state()['plots'][0]['wet']:
        page.click('.bed-list summary')
        act('plot0')
    assert state()['plots'][0]['wet']
    assert page.locator('.beds').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.screenshot(path=str(out/'planted.jpg'))
    page.reload()
    page.click('#portal7')
    act('tab2')
    assert state()['plots'][0]['id']=='P01' and state()['bag']['P01']==seeds-1
    page.wait_for_selector('[data-h=gather]:enabled')
    act('gather')
    assert state()['plots'][0] is None and state()['stock']>=2
    assert not errors,errors
    print('PASS')
    browser.close()
