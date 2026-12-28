"""Fresh mobile profile, accelerated clock, persisted overnight vigil."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=844), device_scale_factor=.65, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(60000)
    page.add_init_script("""const realNow=Date.now;
        Date.now=()=>realNow()+Number(sessionStorage.shift||0)""")
    page.goto('http://localhost:8765/midnight.html')

    def act(key):
        page.locator('[data-h="'+key+'"]').first.tap()
        print(key, flush=True)

    def state():
        return page.evaluate('midnightTest.state().midnight')

    page.click('#living-start')
    act('tab2')
    page.click('.bed-list summary')
    act('plot0')
    act('itemP01')
    act('plant')
    page.evaluate('sessionStorage.shift=60000')
    page.click('.bed-list summary')
    act('plot0')
    act('tab7')
    act('kindle')
    assert state()['hollow']['vigil']['until']
    assert not page.locator('[data-h=unseal]').count()
    page.evaluate('sessionStorage.shift=9*3600000')
    page.reload()
    page.click('#living-start')
    act('tab7')
    page.screenshot(path='/tmp/vigil.jpg')
    dust = state()['dust']
    act('unseal')
    assert state()['dust'] == dust+2
    assert state()['hollow']['vigil']['panes'] == 1
    assert not page.locator('[data-h=unseal]').count()
    page.set_viewport_size(dict(width=1200,height=740))
    act('tab1')
    page.wait_for_timeout(2400)
    page.screenshot(path='/tmp/hall.jpg')
    assert not errors, errors
    browser.close()
