"""Offline Playwright exercises for the built customer-account.js UI.

Run with python test_client.py. All requests are fulfilled or rejected locally.
CHROMIUM_PATH optionally selects an existing browser binary.
"""
import base64
import json
import os
import re
import time
import uuid
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright, expect

ORIGIN = "https://www.magmahookah.com"
ACCOUNT = ORIGIN + "/online-store/account"
SUPABASE = "idvyepvlxvipngpxkpox.supabase.co"
UID = "5f159144-3cad-4b8c-b0ec-81ca4b616c5e"
EMAIL = "local@example.invalid"
PASSWORD = "Example-only-123"
USER = dict(id=UID, email=EMAIL, email_confirmed_at="2026-01-01T00:00:00Z",
            aud="authenticated", role="authenticated", user_metadata={"requested_username": "tester"},
            app_metadata={"provider": "email", "providers": ["email"]})
BUNDLE = Path(__file__).with_name("customer-account.js").read_text()
HTML = """<!doctype html><meta name="viewport" content="width=device-width">
<style>body{background:#000;color:white}</style><main id="mount"></main>
<script src="/customer-account.js"></script><script>
window.cart=[];window.native=[];
window.account=MagmaAccounts.mountCustomerArea(document.querySelector('main'),{
  products:{42:{name:'Test Product'}},
  openStore(name){native.push(name)},
  useAddress(a,email){cart.push([a,email])}
});
</script>"""
CORS = {"access-control-allow-origin": ORIGIN,
        "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "access-control-allow-headers": "apikey,authorization,content-type,x-client-info,prefer,accept-profile,content-profile,x-supabase-api-version"}


def encode(val):
    return base64.urlsafe_b64encode(json.dumps(val).encode()).decode().rstrip("=")


def session():
    now = int(time.time())
    jwt = ".".join([encode(dict(typ="JWT", alg="HS256")),
                    encode(dict(sub=UID, role="authenticated", exp=now + 3600, iat=now)), "ZmFrZQ"])
    return dict(access_token=jwt, refresh_token="fake-refresh", expires_in=3600, token_type="bearer")


class MockStore:
    def __init__(self, browser, width, google=False, touch=False):
        self.context = browser.new_context(viewport={"width": width, "height": 880}, is_mobile=touch, has_touch=touch, service_workers="block")
        self.google = google
        self.history = []
        self.reset_checkout()
        self.errors = []
        self.profile = dict(id=UID, username="tester", first_name="Test", last_name="Shopper",
                            display_name="Test Person", instagram="tester", phone="2125550100")
        self.addresses = [dict(id="11111111-1111-4111-8111-111111111111", user_id=UID,
                               label="Home", recipient="Test Shopper", line1="1 First St", line2="",
                               city="New York", state="NY", zip="10001", country="US",
                               phone="2125550100", is_default=True, address_revision=0, no_unit_confirmed_at=None)]
        self.saved = [dict(product_id=42)]
        self.context.route("**/*", self.mock)
        self.context.on("page", lambda p: p.on("pageerror", lambda err: self.errors.append(str(err))))
        self.page = self.context.new_page()
        self.page.on("dialog", lambda dialog: dialog.accept())
        self.context.set_default_timeout(3200)
        self.page.goto(ACCOUNT)

    def reset_checkout(self, scenario="", auth=None):
        self.scenario = scenario
        self.bearer = "Bearer " + auth["access_token"] if auth else None
        self.start = None
        self.ticket = None
        self.checks = 0

    def mock(self, route):
        req = route.request
        url = urlsplit(req.url)
        path, verb, query = url.path, req.method, parse_qs(url.query)
        if req.url.split("?")[0] == ACCOUNT:
            return route.fulfill(content_type="text/html", body=HTML)
        if req.url == ORIGIN + "/customer-account.js":
            return route.fulfill(content_type="application/javascript", body=BUNDLE)
        if url.hostname != SUPABASE:
            self.errors.append((url.hostname, path))
            return route.abort()
        if verb == "OPTIONS":
            return route.fulfill(status=204, headers=CORS)
        body = req.post_data_json if req.post_data else {}
        self.history.append((verb, path, body, query))
        def send(data, status=200):
            return route.fulfill(status=status, headers=CORS, json=data)
        if path == "/auth/v1/settings":
            return send({"external": {"google": self.google, "email": True}})
        if path == "/functions/v1/username-login":
            if body.get("password") != PASSWORD:
                return send({"error": "Invalid login"}, 401)
            return send(session())
        if path == "/auth/v1/signup":
            return send({**USER, "email_confirmed_at": None, "identities": []})
        if path == "/auth/v1/recover":
            return send({})
        if path == "/auth/v1/authorize":
            return route.fulfill(content_type="text/html", body="<p>Mock provider</p>")
        if path == "/auth/v1/token":
            return send(dict(**session(), user=USER))
        if path == "/auth/v1/logout":
            return route.fulfill(status=204, headers=CORS)
        if not req.headers.get("authorization", "").startswith("Bearer ey"):
            self.errors.append(("missing user token", path))
            return send({}, 401)
        if path == "/auth/v1/user":
            return send(USER)
        if path == "/rest/v1/rpc/preview_loyalty_preference":
            assert verb == "POST" and body["p_member"] == UID
            if self.scenario == "loyalty-error":
                return send({"message": "Offline"}, 503)
            if body["p_opted_in"] is not None:
                assert type(body["p_opted_in"]) is bool
                self.promotions = body["p_opted_in"]
            return send(getattr(self, "promotions", False))
        if path == "/functions/v1/preview-link":
            assert verb == "POST" and body == {} and not query
            if getattr(self, "link_failure", False):
                return send({"status": "unavailable"}, 503)
            return send({"status": "accepted"})
        if path == "/functions/v1/order-history":
            if self.scenario == "pending":
                return send(dict(status="pending"))
            order = dict(number="A123", createdAt="2026-01-01", fulfillmentStatus="DELIVERED", total=30.99,
                         currency="USD", items=[{"name": "Example order", "quantity": 1,"productId":123}])
            return send(dict(status="ready",total=1, orders=[order]))
        if path == "/rest/v1/profiles":
            if verb == "GET":
                return send([self.profile] if self.profile else [])
            self.profile = {**(self.profile or {}), **body}
            return send({"id": UID})
        if path == "/rest/v1/addresses":
            def selected(row):
                fields = query.get("select", ["*"])[0]
                return row if fields == "*" else {k: row.get(k) for k in fields.split(",")}
            def matches(row):
                for key, filters in query.items():
                    if key == "select":
                        continue
                    value = row.get(key, {"user_id": UID, "address_revision": 0}.get(key))
                    expected = "is.null" if value is None else "eq." + str(value)
                    if any(f != expected for f in filters):
                        return False
                return True
            singular = "application/vnd.pgrst.object+json" in req.headers.get("accept", "")
            if verb == "POST":
                row = dict(**body, id="22222222-2222-4222-8222-222222222222", is_default=not self.addresses)
                row.setdefault("address_revision", 0)
                row.setdefault("no_unit_confirmed_at", None)
                self.addresses.append(row)
                return send(selected(row) if singular else [selected(row)], 201)
            if "id" in query:
                row = next((a for a in self.addresses if matches(a)), None)
                if row is None:
                    return send({"code": "PGRST116"}, 406) if singular else send([])
                if verb == "DELETE":
                    self.addresses.remove(row)
                    return route.fulfill(status=204, headers=CORS)
                if verb == "PATCH":
                    def normalized(value):
                        return value.strip().lower()
                    stamp = row.get("no_unit_confirmed_at")
                    moved = any(k in body and normalized(row[k]) != normalized(body[k])
                                for k in ("line1", "line2", "city", "state", "zip", "country"))
                    row.update(body)
                    if moved:
                        row["address_revision"] = row.get("address_revision", 0) + 1
                    if row["line2"].strip() or (moved and row.get("no_unit_confirmed_at") == stamp):
                        row["no_unit_confirmed_at"] = None
                return send(selected(row) if singular else [selected(row)])
            return send(self.addresses)
        # The checkout endpoints take only two opaque comparisons and either
        # a saved address reference or a ticket. Never accept an email as proof.
        if path.startswith("/rest/v1/rpc/preview_checkout_"):
            assert verb == "POST" and not query
            assert not self.bearer or req.headers.get("authorization") == self.bearer
            if path == "/rest/v1/rpc/preview_checkout_start":
                assert set(body) == {"p_address","p_revision","p_cart","p_receipt"}
                row = next(r for r in self.addresses if r["id"] == body["p_address"])
                assert body["p_revision"] == row["address_revision"]
                assert row["line2"] or row["no_unit_confirmed_at"]
                assert all(re.fullmatch("[a-f0-9]{64}", body[k]) for k in ("p_cart","p_receipt"))
                assert body["p_cart"] != body["p_receipt"]
                self.start = body
                if self.scenario == "start-error":
                    return send({"message":"Simulated backend outage"}, 503)
                if self.scenario == "start-null":
                    return route.fulfill(content_type="application/json", headers=CORS, body="null")
                self.ticket = str(uuid.uuid4())
                return send(self.ticket)
            assert path == "/rest/v1/rpc/preview_checkout_check" and self.ticket
            assert body == dict(p_ticket=self.ticket,p_cart=self.start["p_cart"],p_receipt=self.start["p_receipt"])
            self.checks += 1
            if self.scenario == "check-error":
                return send({"message":"Simulated backend outage"}, 503)
            if self.scenario == "final-denied" and self.checks >= 2:
                return send(False)
            return send(self.scenario != "check-denied")
        if path == "/rest/v1/rpc/set_default_address":
            for a in self.addresses:
                a["is_default"] = a["id"] == body["p_id"]
            self.addresses.sort(key=lambda a: not a["is_default"])
            return route.fulfill(status=204, headers=CORS)
        if path == "/rest/v1/wishlist":
            if verb == "POST":
                self.saved.insert(0,body)
                return route.fulfill(status=201,headers=CORS)
            if verb == "DELETE":
                self.saved.clear()
                return route.fulfill(status=204, headers=CORS)
            return send(self.saved)
        self.errors.append((verb, path))
        route.abort()

    def calls(self, path):
        return [call for call in self.history if call[1] == path]

    def close(self):
        self.context.close()
        assert not self.errors, self.errors


def fill(page, **fields):
    for name, value in fields.items():
        page.locator("input[name=" + name + "]").fill(value)


def action(page, name, index=0):
    page.locator("button[data-act=" + name + "]:visible").nth(index).click()


def submit(page, form):
    page.locator("form[data-key=" + form + "] button[type=submit]").click()


def fits(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def exercise_login(browser, width, google=False):
    mock = MockStore(browser, width, google=google)
    p = mock.page
    form = p.locator("form[data-key=login]")
    expect(form).to_be_visible()
    expect(form.locator("input[name=username]:required")).to_have_count(1)
    expect(form.locator("input[name=password]:required")).to_have_count(1)
    expect(form.locator("input[type=email]")).to_have_count(0)
    expect(form.locator("button[data-act=google]")).to_have_count(int(google))
    fits(p)
    fill(p, password=PASSWORD)
    submit(p, "login")
    fill(p, username=EMAIL)
    submit(p, "login")
    assert not mock.calls("/functions/v1/username-login")
    fill(p, username="tester", password="wrong")
    submit(p, "login")
    expect(form.locator("[role=alert]")).to_contain_text("Could not sign in")
    fill(p, password=PASSWORD)
    submit(p, "login")
    expect(p.locator(".banner")).to_contain_text("Test Person")
    assert mock.calls("/functions/v1/username-login")[-1][2] == dict(username="tester", password=PASSWORD)
    assert not mock.calls("/auth/v1/token")
    fits(p)
    p.reload()
    expect(p.locator(".banner")).to_contain_text("Test Person")
    action(p, "details")
    expect(p.locator("input[name=email]")).to_have_value(EMAIL)
    expect(p.locator("input[name=instagram]")).to_have_value("tester")
    fill(p, display_name="Saved Name", instagram="test_edited")
    submit(p, "profile")
    expect(p.locator(".ident")).to_contain_text("Saved Name")
    assert mock.profile["instagram"] == "test_edited"
    fits(p)
    if p.locator("form[data-key=email] .fold").is_visible():
        p.locator("form[data-key=email] .fold").click()
    fill(p, email="updated@example.invalid")
    submit(p, "email")
    expect(p.locator("[role=status]")).to_contain_text("Check both email accounts")
    assert any(m == "PUT" and data.get("email") == "updated@example.invalid"
               for m, _, data, _ in mock.calls("/auth/v1/user"))
    if p.locator("form[data-key=password] .fold").is_visible():
        p.locator("form[data-key=password] .fold").click()
    fill(p, password=PASSWORD, next=PASSWORD + "x", repeat=PASSWORD + "x")
    submit(p, "password")
    expect(p.locator("[role=status]")).to_contain_text("Password updated")
    assert any(m == "PUT" and data.get("password") == PASSWORD + "x" and data.get("current_password") == PASSWORD
               for m, _, data, _ in mock.calls("/auth/v1/user"))
    action(p, "addresses")
    expect(p.locator(".address")).to_contain_text("1 First St")
    action(p, "addaddr")
    expect(p.locator("input[name=recipient]")).to_have_value("Test Shopper")
    fill(p, label="Work", line1="2 Second St", city="New York", state="NY", zip="10002")
    p.locator("input[name=makeDefault]").check()
    p.locator("[data-unit]").check()
    submit(p, "address")
    expect(p.locator(".address")).to_have_count(2)
    expect(p.locator(".address").first).to_contain_text("2 Second St")
    fits(p)
    action(p, "use")
    expect(p.locator("[role=status]")).to_contain_text("Review your shipping address")
    assert p.evaluate("cart") == [[mock.addresses[0], EMAIL]]
    action(p, "wishlist")
    expect(p.locator(".well")).to_contain_text("Test Product")
    action(p, "unwish")
    expect(p.locator(".well")).not_to_contain_text("Test Product")
    action(p, "orders")
    expect(p.locator(".well")).to_contain_text("Example order")
    fits(p)
    action(p, "nativeOrders")
    assert p.evaluate("native") == ["orders"]
    action(p, "logout")
    expect(form).to_be_visible()
    expect(form.locator("button[data-act=google]")).to_have_count(int(google))
    assert mock.calls("/auth/v1/logout")
    assert p.evaluate("!sessionStorage.getItem('mh-auth-v1')")
    p.reload()
    expect(form).to_be_visible()
    mock.close()
    print("PASS login, reload, profile, address, cart handoff, wishlist, orders, signout", width)


def exercise_signup(browser):
    mock = MockStore(browser, 390)
    mock.profile = None
    mock.addresses = []
    p = mock.page
    action(p, "register")
    expect(p.locator("[data-act=google]")).to_have_count(0)
    fill(p, username="tester", email=EMAIL, next=PASSWORD, repeat=PASSWORD + "x")
    submit(p, "register")
    expect(p.locator("[role=alert]")).to_contain_text("matching passwords")
    assert not mock.calls("/auth/v1/signup")
    fill(p, repeat=PASSWORD)
    submit(p, "register")
    expect(p.locator("h2")).to_have_text("Check Your Inbox")
    _, _, body, query = mock.calls("/auth/v1/signup")[0]
    assert body["email"] == EMAIL and body["data"]["requested_username"] == "tester"
    assert body["code_challenge"] and query["redirect_to"] == [ACCOUNT]
    action(p, "finish")
    fill(p, email=EMAIL, password=PASSWORD)
    submit(p, "finish")
    expect(p.locator("input[name=username]")).to_have_value("tester")
    expect(p.locator("input[name=instagram]")).to_have_count(0)
    fill(p, first_name="Test", last_name="Shopper", display_name="Test")
    submit(p,"profile")
    assert mock.profile is None
    fill(p, phone="2125550100")
    submit(p, "profile")
    expect(p.locator("input[name=recipient]")).to_have_value("Test Shopper")
    action(p,"skipShipping")
    expect(p.locator(".banner")).to_contain_text("Test")
    assert not mock.addresses
    assert mock.profile["id"] == UID
    mock.close()
    print("PASS signup, password confirmation, finish setup, new profile")


def exercise_google(browser):
    mock = MockStore(browser, 390, google=True)
    p = mock.page
    expect(p.locator("[data-act=google]")).to_be_visible()
    action(p, "register")
    action(p, "google")
    expect(p.locator("p")).to_contain_text("Mock provider")
    query = mock.calls("/auth/v1/authorize")[0][3]
    assert query["provider"] == ["google"] and query["redirect_to"] == [ACCOUNT]
    assert query["code_challenge"] and query["code_challenge_method"] == ["s256"]
    p.goto(ACCOUNT + "?code=mock-provider")
    expect(p.locator(".banner")).to_contain_text("Test Person")
    assert p.url == ACCOUNT
    assert mock.calls("/auth/v1/token")[0][2]["code_verifier"]
    action(p, "logout")
    expect(p.locator("[data-act=google]")).to_be_visible()
    mock.close()
    print("PASS Google availability, OAuth redirect, PKCE callback and post-signout button")


def exercise_google_setup(browser):
    mock = MockStore(browser, 390, google=True)
    p = mock.page
    p.goto(ACCOUNT + "?error=access_denied&error_description=untrusted")
    expect(p.locator("[role=status]")).to_contain_text("not completed")
    assert p.url == ACCOUNT
    before = USER["app_metadata"]
    try:
        USER["app_metadata"] = {"provider":"google", "providers":["google"]}
        action(p,"google")
        expect(p.locator("p")).to_contain_text("Mock provider")
        p.goto(ACCOUNT + "?code=google-setup")
        action(p,"details")
        expect(p.locator("input[name=password]")).to_have_count(0)
        action(p,"setupPassword")
        expect(p.locator("[role=status]")).to_contain_text("Check your inbox")
        assert mock.calls("/auth/v1/recover")[0][2]["email"] == EMAIL
        assert not mock.calls("/auth/v1/user")[-1][0] == "PUT"
    finally:
        USER["app_metadata"] = before
        mock.close()
    print("PASS Google cancellation and optional password setup")

def exercise_recovery(browser, new_tab=False):
    mock = MockStore(browser, 390)
    p = mock.page
    action(p, "forgot")
    fill(p, email=EMAIL)
    submit(p, "forgot")
    expect(p.locator("[role=status]")).to_contain_text("check your inbox")
    _, _, body, query = mock.calls("/auth/v1/recover")[0]
    assert body["email"] == EMAIL and body["code_challenge"] and query["redirect_to"] == [ACCOUNT]
    if new_tab:
        p = mock.context.new_page()
    p.goto(ACCOUNT + "?code=local-only")
    expect(p.locator("form[data-key=recovery]")).to_be_visible()
    assert p.url == ACCOUNT
    assert p.evaluate("!localStorage.getItem('mh-auth-v1-code-verifier') && !localStorage.getItem('mh-auth-v1')")
    fill(p, next=PASSWORD, repeat=PASSWORD)
    submit(p, "recovery")
    expect(p.locator("[role=status]")).to_contain_text("Password updated")
    assert any(m == "PUT" and body.get("password") == PASSWORD for m, _, body, _ in mock.calls("/auth/v1/user"))
    mock.close()
    print("PASS password reset and recovery callback", "new tab" if new_tab else "same tab")


if __name__ == "__main__":
    expect.set_options(timeout=3200)
    with sync_playwright() as pw:
        binary = os.environ.get("CHROMIUM_PATH", "/tmp/chromium")
        b = pw.chromium.launch(executable_path=binary if Path(binary).is_file() else None,
                               args=["--host-resolver-rules=MAP * ~NOTFOUND"])
        exercise_login(b, 1200)
        exercise_login(b, 320, google=True)
        exercise_signup(b)
        exercise_google(b)
        exercise_google_setup(b)
        exercise_recovery(b)
        exercise_recovery(b, new_tab=True)
        b.close()
