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
    from player_fixture import player
    player(p)
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.wait_for_selector("#hunter")
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    p.evaluate("""() => {
      playerStore.setItem('vocabLab2',JSON.stringify({
        custom:{'B2|Mine':[['tea','té','','I drink tea.']]},
        scores:{'B2|Mine':80},known:{'B2|Mine|tea':true}
      }))
    }""")
    context.set_offline(True)
    p.reload()
    p.click('[data-topic="Mine"]')
    assert "Saved" in p.inner_text("#mark")
    p.click("#edit")
    p.fill("#def", "A drink made from leaves.")
    p.fill("#ex2", "Tea is hot.")
    p.fill("#ex3", "Make some tea.")
    p.click("#form button")
    assert p.locator("li").count() == 3
    p.reload()
    assert "80 best" in p.inner_text('[data-topic="Mine"]')
    p.click('[data-topic="Human body"]')
    p.click("#next")
    assert p.inner_text(".word") == "veins"
    assert p.locator("svg path").count() >= 2
    for summary in p.locator('summary').all():
        summary.click()
    assert "venas" in p.inner_text("#notes")
    p.click("#mark")
    p.click("#prev")
    p.click("#next")
    assert not p.locator("details[open]").count()
    assert "Saved" in p.inner_text("#mark")
    p.evaluate("window.speak=(word,rate=1)=>window.spoken=[word,rate]")
    p.click("#slow")
    assert p.evaluate("spoken") == ["veins", .65]
    p.click("#quiz")
    for _ in range(10):
        assert not p.locator("#examples").is_visible()
        p.locator(".options button").first.click()
        assert p.locator("li").count() == 3
        p.click("#next")
    assert "correct" in p.inner_text(".card")
    p.click("#home")
    p.click("#add")
    for field, value in zip(["t","en","es","def","ex1","ex2","ex3"],
                            ["Mine","cat","gato","A small pet.","My cat sleeps.","I have a cat.","Feed the cat."]):
        p.fill("#"+field,value)
    p.click("#form button")
    p.reload()
    p.click('[data-topic="Mine"]')
    p.click("#next")
    assert p.inner_text(".meaning") == "A small pet."
    assert "gato" not in p.inner_text(".card")
    assert p.locator("li").count() == 3
    for width in [320, 390]:
        p.set_viewport_size(dict(width=width,height=844))
        print(width, p.evaluate("""() => {
          let count=0, pictures=0
          for(level of Object.keys(DATA)) for(topic of Object.keys(DATA[level])){
            start('learn')
            for(const [word,es,,a,d,b,c] of DATA[level][topic]){
              if(!d || ![a,b,c].every(s=>s.toLowerCase().includes(word)) ||
                 new Set([a,b,c]).size!==3 || document.querySelector('details[open]') ||
                 document.querySelector('.word').textContent!==word) throw Error(word)
              document.querySelectorAll('summary').forEach(el=>el.click())
              if(document.body.scrollWidth>innerWidth || document.querySelectorAll('li').length!==3)
                throw Error('layout '+word)
              if(document.querySelector('svg')) pictures++
              count++
              document.getElementById('next').click()
            }
          }
          if(count!==150) throw Error(count)
          return {count,pictures}
        }"""))
    assert not errors, errors
    browser.close()
