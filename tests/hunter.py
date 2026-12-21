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
    print(errors)
    p.click("#pause")
    p.click("#start")
    for i in range(5):
        p.evaluate("""()=>{
        const start=lines.length
        let count=0
        if(choices.length>1) [...field.children].find(b=>b.textContent!==label(words[0])).click()
        while(!done && count++<100){
        document.querySelector('#hint').click()
        document.querySelector('.clue').click()
        }
        if(!done || lines.at(-1)!==missions[round] || lines.length-start!==words.length+1)throw Error('speech')
        }""")
        p.click("#next")
    assert "MISSION COMPLETE" in p.inner_text("#tag")
    assert int(p.evaluate("localStorage.hunterBest"))>0
    p.evaluate("""()=>{
        let count=0
        for(const lvl of Object.values(DATA)) for(const topicWords of Object.values(lvl)){
          for(const entry of topicWords)for(const sentence of [entry[3],entry[5],entry[6]]){
            missions=[sentence]
            round=0
            loadRound()
            for(const word of tokens(sentence)){
              const target=[...field.children].find(b=>b.textContent===label(word))
              if(!target)throw Error(sentence)
              target.click()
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
