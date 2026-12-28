"""Check actual browser playback, muting and the shared ambience context."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.goto('http://localhost:8765/living.js')
    page.add_script_tag(url='/living.js')
    page.evaluate("""() => {
        window.clips = []
        window.Audio = class extends Audio {
            constructor(src) { super(src); clips.push(this) }
        }
        Living.play({sound:true}, 'work')
        Living.ambience(true, 'Дождь', true)
    }""")
    page.wait_for_function("Living.play.ctx.state === 'running'")
    for name in ['knock', 'hinge', 'toll']:
        page.evaluate("name => Living.effect({sound:true}, name)", name)
        page.wait_for_function("clips.at(-1).currentTime > 0")
        page.evaluate('Living.ambience(false)')
        assert page.evaluate('clips.every(clip => clip.paused && !clip.error)')
    page.evaluate("Living.effect({sound:false}, 'knock')")
    assert page.evaluate('clips.length') == 3
    browser.close()
