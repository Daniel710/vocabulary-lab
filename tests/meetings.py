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
    p.add_init_script("""window.lines=[];speechSynthesis.speak=u=>lines.push(u.text);""")
    p.reload()
    context.set_offline(True)
    p.click('a[href*="meetings"]')
    p.locator(".levelGrid").wait_for()
    assert p.locator(".levelGrid button:disabled").count()==19
    p.screenshot(path="/tmp/map.png")
    p.click(".currentLevel")
    p.locator("#chapterBody .wordcard > summary").first.click()
    assert p.locator("#chapterBody .wordcard").count()==5
    p.screenshot(path="/tmp/brief.png")
    p.locator("#chapterBody .go").first.click()
    p.set_viewport_size(dict(width=844,height=390))
    p.evaluate("""()=>{
      const items=chapter.flatMap(l=>l.items)
      if(items.length!==100||new Set(items.flatMap(i=>i.examples)).size!==1000)throw Error('counts')
      for(const item of items){
       if(item.examples.length!==10)throw Error(item.entry[0])
       for(const sentence of item.examples){
        const term=item.entry[0]
        if(!focusPositions(tokens(sentence),term).length)throw Error(term+' '+sentence)
       }
      }
      window.solve=()=>{
        let guard=40
        while(!done&&guard--){
          const b=[...field.children].find(b=>label(b.textContent)===label(words[position]))
          if(!b)throw Error('Missing answer '+words[position])
          const r=b.getBoundingClientRect()
          aimAt(r.x+r.width/2,r.y+r.height/2)
          shoot()
        }
        if(!done)throw Error('failed '+round)
        $('next').click()
      }
    }""")
    for i in range(7):
        if i in (1,5):
            p.screenshot(path=f"/tmp/mission{i}.png")
        p.evaluate("hint();solve()")
    assert p.evaluate("best[0]===0 && !unlocked(1)")
    p.click("#reportBack")
    p.evaluate("""()=>{
        for(let i=0;i<7;i++){if(i<2)hint();solve()}
        if(best[0]!==5||!unlocked(1))throw Error('threshold')
        startLevel(0)
        effect=()=>{};impact=()=>{};arena.fire=()=>{}
        for(let n=0;n<20;n++){
          if(!unlocked(n))throw Error('locked '+n)
          if(n)startLevel(n)
          if(plan.length!==7||plan[6].mixed.length<2)throw Error('final '+n)
          for(let i=0;i<7;i++)solve()
          if(best[n]!==7||results.length!==7||$('list').children.length!==5)throw Error('score '+n)
        }
    }""")
    assert "Chapter complete" in p.inner_text("#chapterResult")
    p.reload()
    assert p.locator(".levelGrid button:disabled").count()==0
    p.click("#leaveChapter")
    assert "20 of 20 levels complete" in p.inner_text("#meetings")
    assert p.locator("#chapters button:disabled").count()==9
    p.click("#library")
    p.select_option("#filterTopic","Meetings and Discussions")
    assert p.locator(".wordcard").count()==100
    assert not errors,errors
    browser.close()
