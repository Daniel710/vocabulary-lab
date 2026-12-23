"""Exercise the bundled Supabase client against a simulated REST endpoint."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect
import json


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"))
    base = f"http://127.0.0.1:{server.server_port}"
    remote = {}
    errors = []

    def endpoint(route):
        request = route.request
        if request.method == "GET":
            route.fulfill(json=[remote] if remote else [])
        else:
            data = request.post_data_json
            if request.method == "PATCH":
                assert "revision=eq." + str(remote["revision"]) in request.url
            remote.update(data)
            route.fulfill(json={"revision": remote["revision"]})

    def device():
        page = browser.new_page(service_workers="block", viewport={"width": 320, "height": 568})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/cloud-config.js", lambda r: r.fulfill(content_type="application/javascript",
            body="const cloudConfig={url:location.origin,publishableKey:'test'}"))
        page.route("**/auth/v1/user", lambda r:r.fulfill(json={"id":"player","email":"test@example.org"}))
        page.route("**/rest/v1/player_progress*", endpoint)
        page.goto(base + "/account.html")
        expect(page.locator("#login")).to_be_visible()
        page.evaluate("""()=>{
          localStorage.hunterBest='45'
          localStorage['lab-session']=JSON.stringify({access_token:'test',refresh_token:'test',
            expires_at:Date.now()/1000+3600,user:{id:'player',email:'test@example.org'}})
        }""")
        page.reload()
        expect(page.locator("#status")).to_have_text("Synced")
        return page

    a = device()
    assert not remote
    a.click("#import")
    expect(a.locator("#import")).to_be_hidden()
    a.wait_for_function("JSON.parse(localStorage['lab-player-player']).revision===1")
    b = device()
    assert b.evaluate("playerStore.getItem('hunterBest')") == "45"
    b.context.set_offline(True)
    b.evaluate("playerStore.setItem('hunterBest', 80)")
    a.evaluate("playerStore.setItem('hunterBest', 90)")
    a.wait_for_function("JSON.parse(localStorage['lab-player-player']).revision===2")
    b.context.set_offline(False)
    expect(b.locator("#conflict")).to_be_visible()
    b.on("dialog", lambda dialog: dialog.accept())
    b.click("#cloud")
    expect(b.locator("#conflict")).to_be_hidden()
    assert b.evaluate("playerStore.getItem('hunterBest')") == "90"
    assert b.evaluate("localStorage.hunterBest") == "45"
    assert not errors, errors
    browser.close()
