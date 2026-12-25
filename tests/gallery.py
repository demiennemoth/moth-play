from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
page=browser.new_page(viewport={'width':1050,'height':750})
page.on('pageerror',lambda e: print('ERR',e))
page.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
from pathlib import Path
import base64
src=Path('hollow.js').read_text().replace('angle+t/52','18').replace('gate.onclick=open',"""gate.onclick=open
 window.sample=async id=>{await ensure(id);pick=id;return bounds[id]}
 window.testAction=action""")
page.route('**/hollow.js*',lambda route:route.fulfill(body=src,content_type='application/javascript'))
import os
page.goto(os.getenv('HOLLOW_URL','http://127.0.0.1:8765/midnight.html'))
page.wait_for_function('!!window.sample',timeout=90000)
page.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close());document.querySelector('#portal7').click()")
page.set_viewport_size({'width':320,'height':480})
Path(os.getenv('ICON_DIR','icons')).mkdir(exist_ok=True)
for id in page.evaluate('Atelier.items.map(a=>a.id)'):
 data=page.evaluate("""async id=>{
 const dims=await sample(id)
 if(!dims.every(n=>n>0&&Number.isFinite(n)))throw Error(id)
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const c=document.querySelector('#canvas'),icon=document.createElement('canvas')
 icon.width=icon.height=112
 const ctx=icon.getContext('2d')
 ctx.drawImage(c,0,0,112,112)
 if(c.getContext('webgl2').getError())throw Error(id)
 return icon.toDataURL('image/webp',.87).split(',')[1]
 }""",id)
 (Path(os.getenv('ICON_DIR','icons'))/(id+'.webp')).write_bytes(base64.b64decode(data))
print('PASS 150')
browser.close()
