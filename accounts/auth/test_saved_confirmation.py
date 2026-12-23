"""Exercise address-specific unit confirmation with the offline My Account fixture."""
import os
from datetime import datetime

from playwright.sync_api import expect, sync_playwright

import test_client as t


def exercise(browser, width):
    store = t.MockStore(browser, width)
    p = store.page
    form = p.locator("form[data-key=address]")
    unit = form.locator("[data-unit]")
    t.fill(p, username="tester", password=t.PASSWORD)
    t.submit(p, "login")
    expect(p.locator(".banner")).to_be_visible()
    t.action(p, "addresses")

    def writes():
        return [r for r in store.calls("/rest/v1/addresses") if r[0] in ("PATCH", "POST")]

    def requires_confirmation():
        expect(unit).to_be_visible()
        expect(unit).not_to_be_checked()
        before = len(writes())
        t.submit(p, "address")
        expect(form).to_be_visible()
        assert not unit.evaluate("el=>el.validity.valid")
        assert len(writes()) == before

    def save():
        before = len(writes())
        t.submit(p, "address")
        expect(p.locator(".address")).to_have_count(2)
        assert len(writes()) == before + 1
        t.fits(p)

    # The existing Home row predates the confirmation field. Create a separate
    # address and confirm only that one, then read it back after a fresh load.
    t.action(p, "addaddr")
    t.fill(p, label="Work", line1="2 Second St", city="New York", state="NY", zip="10002")
    requires_confirmation()
    unit.check()
    save()
    home, work = store.addresses
    stamp = work["no_unit_confirmed_at"]
    assert isinstance(stamp, str) and datetime.fromisoformat(stamp.replace("Z", "+00:00")).tzinfo
    assert work["address_revision"] == 0 and not home["no_unit_confirmed_at"]
    p.reload()
    expect(p.locator(".banner")).to_be_visible()
    t.action(p, "addresses")
    t.action(p, "edit", 0)
    requires_confirmation()
    form.locator("button[data-act=addresses]").click()
    t.action(p, "edit", 1)
    expect(unit).to_be_hidden()
    before=len(writes())
    t.fill(p, label="Office", phone="954555014")
    t.submit(p,"address")
    expect(form.locator("[role=alert]")).to_contain_text("You entered 9 digits")
    assert len(writes())==before
    t.fill(p,phone="1954555014")
    t.submit(p,"address")
    expect(form.locator("[role=alert]")).to_contain_text("country code 1 does not count")
    assert len(writes())==before
    t.fill(p,phone="(954) 555-0141")
    expect(form.locator("[role=alert]")).to_be_empty()
    expect(form.locator("[name=label]")).to_have_value("Office")
    expect(unit).to_be_hidden()
    save()
    assert work["label"] == "Office" and work["phone"] == "(954) 555-0141"
    assert work["no_unit_confirmed_at"] == stamp and work["address_revision"] == 0

    # Reset for every geographic field, even when the editor is reopened.
    for field, value in [("city", "Buffalo"), ("zip", "10003"), ("state", "NJ"),
                         ("country", "CA"), ("line1", "3 Third St")]:
        t.action(p, "edit", 1)
        expect(unit).to_be_hidden()
        t.fill(p, **{field: value})
        requires_confirmation()
        if field != "line1":
            form.locator("button[data-act=addresses]").click()
    unit.check()
    save()
    assert work["address_revision"] == 1 and work["no_unit_confirmed_at"]
    assert work["no_unit_confirmed_at"] != stamp

    # Entering an actual unit clears any prior confirmation. Removing it
    # later requires a new, explicit choice for the blank line.
    t.action(p, "edit", 1)
    t.fill(p, line2="Unit 4B")
    expect(unit).to_be_hidden()
    save()
    assert work["line2"] == "Unit 4B" and work["no_unit_confirmed_at"] is None
    t.action(p, "edit", 1)
    expect(unit).to_be_hidden()
    t.fill(p, line2="")
    requires_confirmation()
    unit.check()
    save()
    assert work["line2"] == "" and work["no_unit_confirmed_at"]
    assert home["no_unit_confirmed_at"] is None
    store.close()
    print("PASS saved address confirmation, reload, edits, unit changes and separate addresses", width)


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                               args=["--host-resolver-rules=MAP * ~NOTFOUND"])
        for width in (390, 1280):
            exercise(b, width)
        b.close()
