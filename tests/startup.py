"""Run with python tests/startup.py [webkit] to test stalled account startup."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright, expect


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = (pw.webkit.launch() if "webkit" in argv else
               pw.chromium.launch(executable_path=which("chromium")))
    p = browser.new_page(viewport={"width":390,"height":844}, is_mobile=True,
                         service_workers="block")
    url = f"http://127.0.0.1:{server.server_port}/account.html"
    p.route("**/auth/v1/settings",lambda r:r.fulfill(json={"external":{}}))
    p.goto(url)
    expect(p.locator("#login")).to_be_visible()
    p.route("**/access.js",lambda r:r.abort())
    p.reload()
    expect(p.locator("#reloadAccount")).to_be_visible()
    p.unroute("**/access.js")
    p.click("#reloadAccount")
    expect(p.locator("#login")).to_be_visible()
    p.evaluate("""()=>{
      localStorage.setItem('lab-session',JSON.stringify({access_token:'fixture',
        refresh_token:'fixture',expires_at:Date.now()/1000+3600,user:{id:'test'}}))
      localStorage.setItem('lab-player-test','unchanged')
    }""")
    p.add_init_script("""const originalFetch = window.fetch.bind(window);
      window.fetch = (url,opts) => String(url).includes("/auth/v1/user")
        ? new Promise(()=>{}) : originalFetch(url,opts);""")
    p.reload()
    expect(p.locator("#login")).to_be_visible(timeout=12000)
    expect(p.locator("#signed")).to_be_hidden()
    expect(p.locator("#status")).to_contain_text("sign in again")
    assert p.evaluate("localStorage.getItem('lab-player-test')")=="unchanged"
    browser.close()
