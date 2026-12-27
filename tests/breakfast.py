"""Six mornings, both routes, saved choices and rereading in a narrow viewport."""
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for route in ['121212','212121']:
        page = browser.new_page(viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('''{
          const raf=requestAnimationFrame.bind(window)
          window.requestAnimationFrame=f=>f.name==='frame'?(window.nextFrame=f,1):raf(f)
        }''')
        page.goto('http://localhost:8765/midnight.html')
        def tap(action):
            page.locator('[data-h="'+action+'"]').first.tap(timeout=45000)
        def enter():
            page.tap('#living-start',timeout=60000)
            tap('tab7')
            tap('breakfast')
        enter()
        page.screenshot(path='/tmp/first-cup.png')
        tap('pour'+route[0])
        assert page.locator('[data-h=morning1]').count()==0
        tap('rise')
        # Unlock the five existing chapters without changing breakfast choices.
        page.evaluate("""()=>{
          const key='moth-midnight-v1', data=JSON.parse(localStorage[key])
          data.midnight.hollow.life.chapter=5
          window.restoringHollow=true
          localStorage[key]=JSON.stringify(data)
        }""")
        page.reload()
        enter()
        for i in range(1,6):
            if i>1:tap('morning'+str(i))
            if i==2:
                assert not page.locator('[data-h=pour1]').count()
                for row in [2,0,1]:tap('count'+str(row))
                assert '12. Моль' in page.locator('.roll').inner_text()
                page.screenshot(path='/tmp/roll.png')
            if i==1:
                assert ('у окна' if route[0]=='1' else 'у двери') in page.locator('.breakfast').inner_text()
            tap('pour'+route[i])
            assert page.locator('.reply').count()==1
            assert page.locator('.breakfast').evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert 'Можно, я завтра' in page.locator('.breakfast').inner_text()
        page.screenshot(path='/tmp/tea'+route[0]+'.png')
        tap('morning4')
        assert not page.locator('[data-h=pour1]').count()
        tap('rise')
        page.reload()
        enter()
        assert page.locator('.porcelain').count()==3
        assert json.loads(page.evaluate("localStorage['moth-midnight-v1']"))['midnight']['hollow']['life']['breakfast']==route
        tap('rise')
        tap('tab0')
        tap('go3')
        page.evaluate('nextFrame(performance.now())')
        tap('door')
        page.evaluate('''()=>{
            const noop=()=>{}
            for(let i=1;i<=35&&!document.querySelector('[data-h=work]');i++)
                hollowFrame(noop,noop,10,7,performance.now()+i*165,noop,noop)
        }''')
        assert ('у печки' if route[5]=='2' else 'на моём стуле') in page.locator('#hollow').inner_text()
        tap('breakfast')
        tap('rise')
        assert page.locator('[data-h=work]').count()==1
        assert not errors,errors
        print('PASS', route, flush=True)
        page.close()
    browser.close()
