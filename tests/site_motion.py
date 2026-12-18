"""Check the shared motion setting on the public preview or a local build."""

import os

from playwright.sync_api import expect, sync_playwright


base = os.getenv("CONCEPT_URL", "http://127.0.0.1:4391")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome", args=["--disable-webgl"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page.goto(f"{base}/portfolio", wait_until="domcontentloaded")
    expect(page.locator("[data-portfolio-intro]")).to_have_attribute("data-animated", "")
    gallery = page.get_by_role("group", name="Project previews")
    next_project = page.get_by_role("button", name="Next project")
    next_project.scroll_into_view_if_needed()
    expect(next_project).not_to_have_css("transition-duration", "0s")
    next_project.click()
    incoming = gallery.locator('[data-active="true"]')
    assert incoming.evaluate("el => Number(el.style.getPropertyValue('--orbit-offset'))") > 0
    expect(incoming).to_have_css("--orbit-offset", "0")

    page.goto(f"{base}/?preview=motion", wait_until="domcontentloaded")
    expect(page.locator("[data-opening-screen]")).to_have_count(0, timeout=10000)
    expect(page.locator(".screen-well")).to_have_attribute("data-ready", "")
    expect(page.locator("#services")).to_have_attribute("data-animated", "")
    expect(page.get_by_role("region", name="Our stack and capabilities")).to_have_attribute("data-motion", "")
    expect(page.locator("#contact")).to_have_attribute("data-motion", "")
    page.get_by_role("button", name="Menu").click()
    expect(page.locator("#primary-links").get_by_role("link", name="Services")).not_to_have_css("animation-name", "none")
    page.keyboard.press("Escape")
    page.get_by_role("button", name="Get in touch").click()
    expect(page.get_by_role("dialog")).not_to_have_css("transition-duration", "0s")

    page.goto(f"{base}/products/trivio", wait_until="domcontentloaded")
    expect(page.locator('main header[data-reveal="gallery"]')).not_to_have_css("animation-name", "none")
    page.wait_for_function("document.querySelector('[data-segment]')?.style.transform.length > 0")

    page.goto(f"{base}/portfolio?motion=off", wait_until="domcontentloaded")
    expect(page.locator("html")).to_have_attribute("data-site-motion", "off")
    expect(page.locator("[data-portfolio-intro]")).to_be_hidden()
    expect(next_project).to_have_css("transition-duration", "0s")
    project = gallery.get_attribute("data-project")
    next_project.click()
    expect(gallery).not_to_have_attribute("data-project", project)
    expect(incoming).to_have_css("--orbit-offset", "0")

    page.goto(f"{base}/products/trivio", wait_until="domcontentloaded")
    expect(page.locator("html")).to_have_attribute("data-site-motion", "off")
    expect(page.locator('main header[data-reveal="gallery"]')).to_have_css("animation-name", "none")
    page.goto(f"{base}/portfolio?motion=on", wait_until="domcontentloaded")
    expect(page.locator("[data-portfolio-intro]")).to_have_attribute("data-animated", "")
    browser.close()
    print("Gallery orbit, controls, homepage, product motion, and the explicit calm setting passed.")
