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
    p.click('a[href="words.html"]')
    p.fill('#search','innovation')
    p.locator('details[open] button').first.wait_for()
    p.screenshot(path='/tmp/innovation.png',full_page=True)
    p.get_by_role("button",name="Listen to innovative",exact=True).click()
    assert p.evaluate('lines.at(-1)')=='innovative'
    p.fill('#search','eat')
    assert 'food' in p.inner_text('details[open]')
    p.click('#reset')
    for chapter in range(1,11):
        p.select_option('#chapter',str(chapter))
        assert p.inner_text('#count')=='100 results'
    p.select_option('#chapter','6')
    p.fill('#search','charge')
    assert 'To ask' in p.inner_text('.currentMeaning')
    assert 'battery' in p.inner_text('.otherMeanings')
    assert 'crime' in p.inner_text('.otherMeanings')
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.click('#reset')
    p.select_option('#chapter','1')
    assert p.inner_text('#count')=='100 results'
    p.evaluate("""()=>{
      if(new Set(wordData.map(r=>r.term)).size!==1002)throw Error('size')
      for(const r of wordData){
        if(!r['Similar meaning']?.length)throw Error(r.term)
        const content=wordRelations.content(r,true)
        if(!r.definition?.trim() || !content.querySelector('.currentMeaning').textContent.includes(r.definition)) throw Error(r.term)
        for(const sense of r.senses || []){
          if(!r.example || !sense.type || !sense.definition || !sense.example)throw Error(r.term)
        }
        for(const button of content.querySelectorAll('button')){
          button.click()
          if(lines.at(-1)!==button.textContent)throw Error(r.term)
        }
      }
    }""")
    p.click('a')
    p.click('[data-topic="Work"]')
    p.click('.familyPanel summary')
    p.locator('.familyPanel button').first.click()
    p.click('#quiz')
    assert not p.locator('.familyPanel').count()
    p.click('#home')
    p.click('a[href*="meetings"]')
    p.click('.currentLevel')
    p.locator('.wordcard > summary').first.click()
    p.locator('.familyPanel summary').first.click()
    p.locator('.familyPanel button').first.click()
    assert p.evaluate("lines.at(-1)")=="kickoff"
    assert not errors,errors
    browser.close()
