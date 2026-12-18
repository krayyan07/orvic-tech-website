"""Verify the Services scroll sequence, directory navigation, and project timelines."""
import sys
from playwright.sync_api import expect, sync_playwright


def verify(browser, base, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="no-preference")
    page.goto(base + "/#services")
    section = page.locator("#services")
    scene = section.locator("[data-service-scene]")
    scene.wait_for(state="visible")
    names = section.locator("dt").all_text_contents()
    rail = scene.locator("[data-service-rail]")
    cards = rail.locator("article")
    traces = scene.locator("[data-service-lines] path")
    assert len(names) == 10
    assert cards.locator("h3").all_text_contents() == names
    assert section.locator("dl").get_attribute("inert") is not None
    assert traces.count() > 1
    assert traces.evaluate_all("""([trunk, ...branches]) => {
        const samples = Array.from({length: Math.ceil(trunk.getTotalLength())}, (_, i) => trunk.getPointAtLength(i));
        return branches.every(branch => {
            const start = branch.getPointAtLength(0);
            return samples.some(point => Math.hypot(start.x - point.x, start.y - point.y) < 1);
        });
    }""")
    expect(traces.first).to_have_css("stroke", "rgb(255, 255, 255)")
    expect(scene).to_have_css("background-color", "rgb(0, 0, 0)")

    def scroll_to(progress):
        section.evaluate("""(e, progress) => {
            const rect = e.getBoundingClientRect();
            const start = scrollY + rect.top - parseFloat(getComputedStyle(e).scrollMarginTop);
            const end = scrollY + rect.bottom - innerHeight;
            scrollTo({top:start + (end-start)*progress,behavior:'instant'});
        }""", progress)

    if width >= 768:
        word = scene.locator("[data-service-word]")
        fill = scene.locator("[data-service-fill]")
        assert word.text_content() == fill.text_content() == "services"
        assert "Teko" in word.evaluate("el => getComputedStyle(el).fontFamily")
        assert abs(word.evaluate("el => parseFloat(getComputedStyle(el).fontSize)") - width * .34) < 1
        scroll_to(.035)
        page.wait_for_function("""el => new DOMMatrix(getComputedStyle(el.lastElementChild).transform).m42 >
            new DOMMatrix(getComputedStyle(el.firstElementChild).transform).m42 + 15""", arg=word.element_handle())
        scroll_to(.4)
        page.wait_for_function("""el => [...getComputedStyle(el).clipPath.matchAll(/([\d.]+)(?:%|px)/g)]
            .every(match => Number(match[1]) < 6)""", arg=fill.element_handle())
        initial = rail.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).m41")
        if width == 1440:
            page.mouse.move(width / 2, height / 2)
            page.mouse.wheel(0, 520)
            page.wait_for_function("""el => {
                const movement = new DOMMatrix(getComputedStyle(el).transform);
                return Math.hypot(movement.m41, movement.m42) > .2;
            }""", arg=scene.element_handle(), timeout=5000)
            page.wait_for_function("""el =>
                Math.abs(new DOMMatrix(getComputedStyle(el).transform).m11 - 1) < .03
            """, arg=cards.first.element_handle())
        scroll_to(.85)
        page.wait_for_function("""() => [...document.querySelectorAll('[data-service-lines] path')]
            .some(line => Number.parseFloat(getComputedStyle(line).strokeDashoffset) < .65)""")
        page.wait_for_function("""([el, x]) =>
            new DOMMatrix(getComputedStyle(el).transform).m41 < x - innerWidth / 2
        """, arg=[rail.element_handle(), initial])
        later = rail.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).m41")
        scroll_to(.98)
        page.wait_for_function("""el =>
            new DOMMatrix(getComputedStyle(el.firstElementChild).transform).m42 < -100
        """, arg=word.element_handle())
        scroll_to(.998)
        page.wait_for_function("""() => [...document.querySelectorAll('[data-service-lines] path')]
            .every(line => Number.parseFloat(getComputedStyle(line).strokeDashoffset) < -.92)""")
        scroll_to(.4)
        page.wait_for_function("""([el, x]) =>
            new DOMMatrix(getComputedStyle(el).transform).m41 > x + 300
        """, arg=[rail.element_handle(), later])
    else:
        assert scene.locator("[data-service-word]").is_hidden()
        scroll_to(.55)
        page.wait_for_function("""() => [...document.querySelectorAll('[data-service-lines] path')]
            .some(line => Number.parseFloat(getComputedStyle(line).strokeDashoffset) < .65)""")
        page.wait_for_function("""el =>
            new DOMMatrix(getComputedStyle(el).transform).m42 < 100
        """, arg=cards.nth(4).element_handle())
        assert cards.last.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).m42 > 200")
        assert abs(cards.nth(4).bounding_box()["x"] - cards.first.bounding_box()["x"]) < 2
        scroll_to(.03)
        page.wait_for_function("""el =>
            new DOMMatrix(getComputedStyle(el).transform).m42 > 200
        """, arg=cards.nth(4).element_handle())

    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    page.emulate_media(reduced_motion="reduce")
    scene.wait_for(state="hidden")
    expect(section.locator("#service-directory")).to_be_visible()
    assert section.locator("dl").get_attribute("inert") is None
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    wheel_page = browser.new_page(viewport={"width": 1440, "height": 850}, reduced_motion="no-preference")
    wheel_page.goto(sys.argv[1].rstrip("/") + "/products/erp")
    wheel_page.wait_for_selector("html.edge-scroll", state="attached")
    wheel_page.mouse.move(700, 300)
    wheel_page.mouse.wheel(0, 280)
    wheel_page.wait_for_function("scrollY > 12 && scrollY < 260")
    wheel_page.wait_for_function("scrollY === 280")
    wheel_page.close()
    for width,height in ((1440,850),(768,600),(740,390),(390,850),(320,568)):
        verify(browser, sys.argv[1].rstrip("/"), width, height)
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.goto(sys.argv[1].rstrip("/") + "/#services")
    browse = page.get_by_role("button", name="Browse all services")
    browse.wait_for(state="visible")
    browse.focus()
    page.keyboard.press("Enter")
    assert page.locator("#services dl a:visible").count() == 10
    assert page.evaluate("document.activeElement.getAttribute('href')") == "/portfolio/archive-studio"
    first = page.locator("#service-directory dt").first
    assert 0 < first.bounding_box()["y"] < 480
    for service in ("E-book Design", "Animation & Motion Graphics"):
        page.locator("#service-directory").get_by_role("link", name=service, exact=True).click()
        planner = page.get_by_role("dialog")
        assert planner.locator('select[name="service"]').input_value() == service
        page.keyboard.press("Escape")
    first.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
    for image in page.locator("#service-directory img").all():
        image.scroll_into_view_if_needed()
        image.evaluate("el => el.decode()")
    page.get_by_role("button", name="Back to animation").click()
    browse.wait_for(state="visible")
    assert browse.evaluate("el => document.activeElement === el")
    assert page.locator("#service-directory").get_attribute("inert") is not None
    page.close()
    no_script = browser.new_context(java_script_enabled=False)
    page = no_script.new_page()
    page.goto(sys.argv[1].rstrip("/") + "/#services")
    assert page.locator("#services dl a:visible").count() == 10
    assert page.locator("#services [data-service-scene]:visible").count() == 0
    no_script.close()
    designs = ("serein-identity", "object-store", "meter-energy", "archive-studio", "tern-library", "release-pipeline")
    products = ("trivio", "erp", "vision", "sav-live", "candidate-sourcing", "backlink-automation")
    timelines = [(f"/portfolio/{slug}", ("details-heading", "design-heading")) for slug in designs]
    timelines.extend((f"/products/{slug}", ("workflow-title",)) for slug in products)
    for width in (390, 1440):
        page = browser.new_page(viewport={"width":width,"height":800})
        for path, headings in timelines:
            page.goto(sys.argv[1].rstrip("/") + path)
            for heading in headings:
                timeline = page.locator(f"section[aria-labelledby='{heading}']")
                nodes = timeline.locator("[data-node]")
                segments = timeline.locator("[data-segment]")
                assert nodes.count() >= 2 and segments.count() == nodes.count() - 1
                segment = segments.first
                for progress in (.48, .9, .18):
                    segment.evaluate("""(el,p) => {
                        const track = el.parentElement.getBoundingClientRect();
                        scrollTo({top:scrollY+track.top+track.height*p-innerHeight*.72,behavior:'instant'});
                    }""", progress)
                    page.wait_for_function("""([el,p]) =>
                        Math.abs(new DOMMatrix(getComputedStyle(el).transform).m22-p)<.06
                    """,arg=[segment.element_handle(), progress])
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("Array.from(document.querySelectorAll('[data-segment]')).every(el=>getComputedStyle(el).transform==='none')")
        page.close()
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.goto(sys.argv[1].rstrip("/") + "/services-preview/chapters")
    assert page.locator('[data-chapter]').count() == 10
    assert page.locator('[data-chapter]').last.locator('h3').inner_text() == 'Explain it in motion.'
    item = page.locator("[data-artwork]").first
    item.evaluate("""e => scrollTo({top:scrollY+e.getBoundingClientRect().top-innerHeight*.7,
        behavior:'instant'})""")
    page.wait_for_function("document.querySelector('[data-artwork]').closest('[data-chapter]').dataset.phase === '2'")
    page.close()
    browser.close()
print("Ten services at five viewport sizes, directory navigation, and scroll-linked dots across twelve project pages passed.")
