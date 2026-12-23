"""Exercise the account UI with the bundled client and simulated auth responses."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"))
    p = browser.new_page(service_workers="block", viewport={"width":390,"height":844})
    p.route("**/cloud-config.js", lambda r: r.fulfill(content_type="application/javascript",
        body="const cloudConfig={url:location.origin,publishableKey:'test'}"))
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))

    active = {}
    def auth(route):
        if route.request.url.endswith("/user"):
            return route.fulfill(json=active)
        if "/settings" in route.request.url:
            return route.fulfill(json={"external": {"google": True}})
        if "logout" in route.request.url:
            return route.fulfill(status=204)
        data = route.request.post_data_json
        user = dict(email=data["email"], id=data["email"].split("@")[0])
        if "signup" in route.request.url:
            return route.fulfill(json=user)
        if data["password"] == "wrong":
            return route.fulfill(status=400,json={"code":"invalid_credentials","message":"Invalid"})
        active.update(user)
        route.fulfill(json=dict(access_token="test",refresh_token="test",expires_in=3600,
                                token_type="bearer",user=user))

    def progress(route):
        score = "12" if "eq.one" in route.request.url else "57"
        route.fulfill(json=[dict(revision=1,saves=dict(hunterBest=score,
            hunterMeetings1='{"0":5,"1":2}',vocabLab2='{"known":{"test":true}}'))])

    p.route("**/auth/v1/**",auth)
    p.route("**/rest/v1/player_progress*",progress)
    base = f"http://127.0.0.1:{server.server_port}/"
    for path in ("","index.html","hunter.html#B2/meetings","words.html#charge"):
        p.goto(base+path)
        p.wait_for_url("**/account.html")
        expect(p.locator("#login")).to_be_visible()
        assert not p.locator("#app,#menu,#list").count()
    p.locator("#login").wait_for()
    p.screenshot(path="/tmp/signin.png")
    assert p.locator("#guest").count() == 0
    expect(p.locator("#google")).to_be_visible()
    p.click("#signup")
    expect(p.locator("#google")).to_be_visible()
    p.fill("#email","one@example.org")
    p.fill("#password","temporary-test")
    p.click("#show")
    assert p.get_attribute("#password","type")=="text"
    p.click("#submitAuth")
    expect(p.locator("#status")).to_contain_text("confirm")
    p.fill("#password","wrong")
    p.click("#submitAuth")
    expect(p.locator("#status")).to_contain_text("password")
    for name,xp in [("one","12"),("two","57")]:
        p.fill("#email",name+"@example.org")
        p.fill("#password","temporary-test")
        p.click("#submitAuth")
        expect(p.locator("#xp")).to_have_text(xp)
        expect(p.locator("#levels")).to_have_text("1")
        expect(p.locator("#saved")).to_have_text("1")
        p.set_viewport_size({"width":320,"height":568})
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.screenshot(path="/tmp/signed.png",full_page=True)
        p.click(".primary[href]")
        p.locator("#hunter").wait_for()
        p.click("#profile")
        expect(p.locator("#xp")).to_have_text(xp)
        p.click("#logout")
        p.locator("#login").wait_for()
    p.goto(base+"hunter.html")
    expect(p.locator("#login")).to_be_visible()
    # A locally edited player id must not grant access to another account.
    p.evaluate("""localStorage['lab-session']=JSON.stringify({access_token:'test',refresh_token:'test',
      expires_at:Date.now()/1000+3600,user:{id:'other',email:'other@example.org'}})""")
    p.goto(base+"words.html")
    expect(p.locator("#login")).to_be_visible()
    assert not errors,errors
    browser.close()
