"""Verify Agency and Quote motion, chapter links, and planner access."""
import os
import sys
from playwright.sync_api import expect, sync_playwright


def check_underline(page):
    page.wait_for_function("""() => {
        const label = document.querySelector('[data-deliverable-label][aria-current]');
        const rule = document.querySelector('[data-deliverable-rule]').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = Array.from(range.getClientRects()).at(-1);
        return text && Math.abs(rule.left - text.left) < 1 && Math.abs(rule.right - text.right) < 1;
    }""", timeout=2500)


def verify(base, browser):
    page = browser.new_page(viewport={"width":1440,"height":850}, reduced_motion="no-preference")
    page.goto(base + "/#agency")
    book = page.locator("[data-split]")
    book.wait_for()
    intro = book.locator("[data-intro]:not([inert])")
    detail = book.locator("[data-detail]:not([inert])")
    deliverable = book.locator("[data-deliverable]:not([inert])")
    page.wait_for_function("Math.abs(document.querySelector('#agency').getBoundingClientRect().top - 80) < 3")
    expect(page.locator('.site-header a[href="/#agency"], .site-header a[href="/#pricing"]')).to_have_count(0)
    expect(page.locator('#contact')).to_have_count(1)
    assert book.locator("section").count() == 0
    assert book.locator("nav").count() == 1
    assert intro.locator("h2").inner_text().replace("\n", "") == "One team from first sketch to launch."
    assert deliverable.count() == 1
    assert deliverable.locator("h3").inner_text() == "Brand direction"
    check_underline(page)
    assert detail.evaluate("""el => {
        const bounds = selector => el.querySelector(selector).getBoundingClientRect();
        return bounds('[data-deliverable-label]').top - bounds('small').bottom >= 16 &&
            bounds('[data-deliverable]:not([inert]) h3').top - bounds('[data-deliverable-label]').bottom >= 16 &&
            bounds('.agency-actions').top - bounds('[data-deliverable]:not([inert]) p').bottom >= 16;
    }""")
    if len(sys.argv) > 2:
        page.screenshot(path=sys.argv[2])
    page.mouse.move(860,410)
    for name in ("Working build", "Launch handoff"):
        page.mouse.wheel(0,24)
        page.wait_for_function("name => document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === name",arg=name)
        assert deliverable.count() == 1
        active = book.locator('[data-deliverable-label][aria-current="step"]')
        assert active.inner_text() == name
        check_underline(page)
    for direction,i,j,stationary in [(1,0,1,intro),(1,1,1,detail),(-1,0,1,detail),(-1,0,0,intro)]:
        before = stationary.bounding_box()
        page.mouse.wheel(0, direction * 24)
        page.wait_for_function("""([i,j]) => {
            const node = document.querySelector('section[data-split]');
            return node && !node.querySelectorAll('[data-intro]')[i].inert && !node.querySelectorAll('[data-detail]')[j].inert;
        }""",arg=[i,j])
        assert stationary.evaluate("e => !e.getAnimations().length")
        for key in ("x","y"):
            assert abs(before[key] - stationary.bounding_box()[key]) < 2
        page.wait_for_function("""([i,j]) => [...document.querySelectorAll('[data-track]')].every((rail,k) =>
            Math.abs(new DOMMatrix(getComputedStyle(rail).transform).m42 + [i,j][k]*rail.getBoundingClientRect().height) < .1)""",arg=[i,j])
        assert abs(before["y"] - stationary.bounding_box()["y"]) < 2
    quote = book.locator('nav a[href="#pricing"]')
    quote.focus()
    page.keyboard.press("Enter")
    expect(quote).to_have_attribute("aria-current", "location")
    page.get_by_role("button", name="Build my quote brief").click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator('#agency-information')).not_to_have_attribute('data-split', '')
    assert page.locator("#agency-information [data-detail]:not([inert])").count() == 2
    page.close()
    for width,height in ((390,844),(390,600),(320,568),(740,390),(768,600),(1366,550)):
        mobile = browser.new_page(viewport={"width":width,"height":height}, reduced_motion="no-preference")
        mobile.goto(base + "/#pricing")
        mobile.locator("section[data-split]").wait_for()
        expect(mobile.locator('[data-split] nav a[href="#pricing"]')).to_have_attribute("aria-current", "location")
        for fragment in ("agency","pricing"):
            mobile.locator(f'[data-split] nav a[href="#{fragment}"]').click()
            mobile.wait_for_function("""id => {
                const panel = document.getElementById(id+'-title').parentElement;
                return !panel.inert && Math.abs(panel.getBoundingClientRect().top -
                    panel.closest('[data-track]').parentElement.getBoundingClientRect().top)<1;
            }""",arg=fragment)
            for panel in mobile.locator('[data-split] [tabindex="-1"]:not([inert])').all():
                assert panel.evaluate("e => e.scrollHeight <= e.clientHeight + 1"), (width,height,fragment,panel.get_attribute("class"),panel.evaluate("e => [e.scrollHeight,e.clientHeight]"))
        mobile.locator('[data-split] nav a[href="#agency"]').click()
        mobile.wait_for_function("""() => {
            const start = document.getElementById('agency');
            return Math.abs(start.getBoundingClientRect().top - parseFloat(getComputedStyle(start).scrollMarginTop)) < 2;
        }""")
        mobile.wait_for_function("document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === 'Brand direction'")
        box = mobile.locator('[data-track="right"]').locator('..').bounding_box()
        mobile.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        for name in ("Working build","Launch handoff"):
            # Keep the emulated inputs outside the production wheel-tail threshold.
            mobile.wait_for_timeout(180)
            mobile.mouse.wheel(0,24)
            try:
                mobile.wait_for_function("name => document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === name",arg=name,timeout=5000)
            except Exception as error:
                raise AssertionError((width,height,name,mobile.evaluate("""() => {
                    const anchor = document.getElementById('agency');
                    return [anchor.getBoundingClientRect().top, getComputedStyle(anchor).scrollMarginTop,
                        document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent];
                }"""))) from error
            check_underline(mobile)
            assert mobile.locator('[data-deliverable]:not([inert])').evaluate("e => e.scrollHeight <= e.clientHeight + 1"), (width,height,name)
        mobile.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.environ.get("CONCEPT_BROWSER", "chrome"))
    verify(sys.argv[1].rstrip("/"),browser)
    browser.close()
print("Agency and Quote split panels, reverse scroll, planner, mobile and reduced motion passed.")
