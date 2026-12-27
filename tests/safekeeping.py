"""Run against localhost:8765 with a disposable Chromium profile."""
from playwright.sync_api import sync_playwright

key = 'moth-midnight-v1'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for case in ('broken', 'quota', 'conflict'):
        context = browser.new_context(viewport=dict(width=360, height=740), accept_downloads=True)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("""{
            const raf = requestAnimationFrame.bind(window)
            window.requestAnimationFrame = f => f.name === 'frame' ? 1 : raf(f)
        }""")
        if case == 'broken':
            page.add_init_script("localStorage.setItem('moth-midnight-v1','{broken')")
        if case == 'quota':
            page.add_init_script("Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}")
        page.goto('http://localhost:8765/midnight.html?cpu')
        page.wait_for_selector('#living-start')
        if case == 'conflict':
            other = page.context.new_page()
            other.goto('http://localhost:8765/midnight.webmanifest')
            other.evaluate("key=>localStorage.setItem(key,'newer')", key)
            other.close()
        page.locator('#living-start').evaluate('el=>el.click()')
        warning = page.locator('#save-warning')
        warning.wait_for()
        assert warning.evaluate('el=>el.scrollWidth<=el.clientWidth')
        assert page.evaluate('key=>localStorage.getItem(key)', key) == {
            'broken': '{broken', 'quota': None, 'conflict': 'newer'}[case]
        with page.expect_download() as download:
            warning.locator('button').first.click()
        assert download.value.path().stat().st_size > 1000
        if case == 'broken':
            with page.expect_download() as original:
                warning.locator('button').nth(1).click()
            assert original.value.path().read_text() == '{broken'
        assert not errors, errors
        print('PASS', case, flush=True)
        page.context.close()
    browser.close()
