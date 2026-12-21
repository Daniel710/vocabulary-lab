"""Run from repository root with Python Playwright and Chromium installed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"))
    context = browser.new_context(viewport={"width": 320, "height": 568},
                                  has_touch=True, is_mobile=True)
    p = context.new_page()
    p.set_default_timeout(4000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    p.add_init_script("""window.lines=[];speechSynthesis.speak=u=>lines.push(u.text);""")
    p.reload()
    context.set_offline(True)
    p.click("#hunter")
    p.screenshot(path='/tmp/lobby.png')
    p.click("#start")
    for w,h in [(390,844),(844,390),(1280,720),(568,320)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(200)
        p.screenshot(path=f'/tmp/game{w}.png')
        first=p.locator('.target').first.bounding_box()
        p.wait_for_timeout(450)
        assert first!=p.locator('.target').first.bounding_box()
        p.evaluate("""()=>{
          const boxes=Array.from(field.children,n=>n.getBoundingClientRect())
          for (const a of boxes) for (const b of boxes){
            if(a!==b && a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom)
              throw Error('Targets overlap')
          }
        }""")
    # Verify real touch events including left-thumb drag plus right-thumb fire.
    p.set_viewport_size(dict(width=844,height=390))
    p.wait_for_timeout(150)
    p.locator('.target').first.tap(force=True)
    assert p.evaluate("shots===0 && position===0")
    p.evaluate("aimAt(10,10)")
    p.tap('#fire')
    assert p.evaluate('shots===1 && position===0')
    p.evaluate('aimAt(422,195)')
    p.tap('#hint')
    box=p.locator('.clue').bounding_box()
    fire=p.locator('#fire').bounding_box()
    session=context.new_cdp_session(p)
    def touch(kind,*points):
        session.send("Input.dispatchTouchEvent",dict(type="touch"+kind,
            touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    touch("Start",(422,195))
    end=(422+(box['x']+box['width']/2-422)/1.45,195+(box['y']+box['height']/2-195)/1.45)
    touch("Move",end)
    touch("Move",end)
    p.wait_for_timeout(40)
    p.screenshot(path='/tmp/lock.png')
    assert p.evaluate("document.querySelector('.clue').classList.contains('locked')")
    touch("Start",end,(fire['x']+30,fire['y']+30))
    touch("End")
    assert p.evaluate("position===1 && shots===2")
    pad=p.locator('#pad').bounding_box()
    before=p.evaluate("x")
    touch("Start",(pad['x']+8,pad['y']+32))
    p.wait_for_timeout(200)
    touch("End")
    assert p.evaluate("x")<before
    p.evaluate("""void (window.hitNode=node=>{
        const rect=node.getBoundingClientRect()
        aimAt(rect.x+rect.width/2,rect.y+rect.height/2)
        shoot()
    })""")
    p.click("#pause")
    p.click("#start")
    for i in range(5):
        p.evaluate("""()=>{
        const start=lines.length-position
        let count=0
        if(choices.length>1) hitNode([...field.children].find(b=>b.textContent!==label(words[position])))
        while(!done && count++<100){
        document.querySelector('#hint').click()
        hitNode(document.querySelector('.clue'))
        }
        if(!done || lines.at(-1)!==missions[round] || lines.length-start!==words.length+1)throw Error('speech')
        }""")
        p.click("#next")
    assert "MISSION COMPLETE" in p.inner_text("#tag")
    assert int(p.evaluate("localStorage.hunterBest"))>0
    # Motion is tested above. Freeze effects for the exhaustive synchronous sweep.
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("()=>{effect=()=>{};impact=()=>{};arena.fire=()=>{}}")
    p.evaluate("""()=>{
        main.hidden=false
        let count=0
        for(const lvl of Object.values(DATA)) for(const topicWords of Object.values(lvl)){
          for(const entry of topicWords)for(const sentence of [entry[3],entry[5],entry[6]]){
            missions=[sentence]
            round=0
            loadRound()
            for(const word of tokens(sentence)){
              if(new Set(choices).size!==6 || choices.filter(w=>!words.map(label).includes(w)).length<3)throw Error('decoys')
              const target=[...field.children].find(b=>b.textContent===label(word))
              if(!target)throw Error(sentence)
              hitNode(target)
            }
            if(!done || lines.at(-1)!==sentence)throw Error(sentence)
            count++
          }
        }
        if(count!==450)throw Error(count)
    }""")
    p.click("#exit")
    assert p.inner_text(".active")=="B2"
    assert not errors, errors
    browser.close()
