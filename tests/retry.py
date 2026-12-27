"""Simulate a lost script and both game data paths in isolated profiles."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for lost in [('midnight-loader.js',),('core.bin','index.html')]:
        p=browser.new_page()
        p.set_default_timeout(45000)
        p.route('**/*',lambda r:r.abort() if any(name in r.request.url for name in lost) else r.continue_())
        p.goto('http://localhost:8765/midnight.html')
        p.get_by_role('button',name='Повторить загрузку').wait_for()
        p.unroute('**/*')
        p.get_by_role('button',name='Повторить загрузку').click()
        p.wait_for_selector('#living-start')
        print('Recovered',lost)
        p.close()
    browser.close()
