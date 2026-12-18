"""Check the running Website Concept preview with Python Playwright and Edge."""

import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


URL = os.environ.get('CONCEPT_URL', 'http://127.0.0.1:4391')
CAPTURES = os.environ.get('CONCEPT_CAPTURES')
BROWSER = os.environ.get('CONCEPT_BROWSER', 'msedge')


def capture(page, filename):
    if CAPTURES:
        directory = Path(CAPTURES)
        directory.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=directory / filename)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=BROWSER, headless=True,
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.add_init_script("localStorage.setItem('orvic-concept-motion-v2', 'off')")
    pending_covers = []
    page.route('**/assets/covers/*', lambda route: pending_covers.append(route), times=1)
    shader_errors = []
    page.on('console', lambda message: shader_errors.append(message.text)
            if message.type == 'error' and 'WebGLProgram' in message.text else None)
    page.goto(URL, wait_until='domcontentloaded')
    loader = page.locator('[data-opening-screen="loading"]')
    expect(loader).to_be_visible()
    expect(loader.locator('img')).to_have_attribute('src', '/assets/orvic-lime-mark.svg')
    expect(loader.locator('i')).to_have_count(3)
    assert loader.locator('i').evaluate_all('dots => dots.every(dot => dot.getAnimations().length === 1)')
    expect(page.locator('.screen-well')).to_have_attribute('data-ready', '')
    tunnel = page.locator('.well-webgl')
    expect(tunnel.locator('canvas')).to_have_count(1)
    expect(tunnel).not_to_have_attribute('data-rendering', '')
    capture(page, 'opening-screen.png')
    pending_covers[0].continue_()
    expect(tunnel).to_have_attribute('data-rendering', '', timeout=12000)
    expect(page.locator('[data-opening-screen]')).to_have_count(0)
    expect(page.get_by_role('heading', name='Your digital agency from brand to launch.')).to_be_visible()
    expect(page.get_by_text('We design brands, build websites and apps, and help businesses grow after launch.')).to_be_visible()
    expect(page.locator('button', has_text='Pause motion')).to_have_count(0)
    stage = page.locator('.well-stage')
    before = tunnel.locator('canvas').screenshot()
    page.mouse.move(340, 235, steps=12)
    page.mouse.move(520, 315, steps=12)
    expect(tunnel).to_have_attribute('data-interaction', 'screens')
    expect(page.get_by_text('Scroll to explore', exact=True)).to_be_visible()
    expect(page.get_by_role('link', name='Start the dive')).to_have_count(0)
    page.evaluate("scrollTo({top: innerHeight * 1.15, behavior: 'instant'})")
    expect(stage).to_have_attribute('data-chapter', '1')
    expect(stage.locator('[data-active="true"]')).to_contain_text('Give your brand a clear direction.')
    expect(stage.locator('[data-active="true"] .well-chapter-number')).to_have_text('01')
    page.mouse.move(650, 420)
    page.mouse.wheel(0, 1400)
    expect(stage).to_have_attribute('data-chapter', '2')
    expect(stage.locator('[data-active="true"]')).to_contain_text('Build around the people who use it.')
    expect(stage.locator('[data-active="true"] .well-chapter-number')).to_have_text('02')
    assert abs(stage.bounding_box()['y']) < 2
    assert tunnel.locator('canvas').screenshot() != before
    capture(page, 'desktop-tunnel.png')
    stage.evaluate("el => scrollTo({top:innerHeight * 3.87,behavior:'instant'})")
    expect(stage.locator('[data-active="true"] .well-chapter-number')).to_have_text('03')
    stage.evaluate("el => scrollTo({top:innerHeight * 5.06,behavior:'instant'})")
    expect(stage).to_have_attribute('data-chapter', '4')
    expect(tunnel).to_have_attribute('data-logo', '')
    page.mouse.move(720, 450, steps=15)
    expect(tunnel).to_have_attribute('data-interaction', 'particles')
    page.mouse.down()
    page.mouse.move(765, 425, steps=8)
    expect(tunnel).to_have_attribute('data-interaction', 'dragging')
    page.mouse.up()
    capture(page, 'desktop-floor.png')
    assert not shader_errors, shader_errors
    page.evaluate('scrollTo(0, innerHeight * 5.98)')
    expect(page.locator('.screen-well')).to_have_attribute('data-blackout', '')
    expect(stage.locator('.well-blackout')).to_have_css('opacity', '1')
    expect(page.locator('.site-header')).to_have_css('opacity', '0')
    capture(page, 'desktop-blackout.png')
    page.mouse.wheel(0, -6200)
    expect(stage).to_have_attribute('data-chapter', '0')
    expect(stage.locator('.well-blackout')).to_have_css('opacity', '0')
    page.wait_for_function("getComputedStyle(document.querySelector('.well-intro')).opacity === '1'")
    capture(page, 'desktop-hero.png')
    services = page.locator('#services')
    expect(services).to_have_attribute('data-animated', '')
    expect(services).to_have_css('background-color', 'rgb(0, 0, 0)')
    services.get_by_role('button', name='Browse all services').click()
    expect(services.get_by_text('Responsive websites, content management and forms', exact=False)).to_be_visible()
    capture(page, 'desktop-services.png')
    services.get_by_role('button', name='Back to animation').click()
    expect(services).to_have_attribute('data-animated', '')

    technologies = page.get_by_role('region', name='Our stack and capabilities')
    expect(technologies).to_have_attribute('data-motion', '')
    track = technologies.get_by_role('list', name='Technology stack').locator('..')
    technologies.hover()
    transform = track.evaluate('el => getComputedStyle(el).transform')
    page.wait_for_function('([el, before]) => getComputedStyle(el).transform !== before',
                           arg=[track.element_handle(), transform])
    expect(technologies.get_by_role('list', name='Technology stack').get_by_text('Next.js', exact=True)).to_have_count(1)
    expect(technologies.get_by_role('list', name='Services')).to_contain_text('Web Development')
    page.locator('.concept-reel').evaluate("el => scrollTo(0, scrollY + el.getBoundingClientRect().top)")
    reel = page.locator('.reel-caption')
    expect(reel.get_by_role('heading', name='Trivio')).to_be_visible()
    reel_screens = page.locator('.reel-screens')
    expect(reel_screens).to_have_attribute('data-webgl', '', timeout=15000)
    page.mouse.move(20, 15)
    capture(page, 'desktop-products.png')
    clip = {'x': 275, 'y': 270, 'width': 400, 'height': 275}
    settled = page.screenshot(clip=clip)
    page.locator('.concept-reel').evaluate(
        '(el) => scrollTo({top: scrollY + el.getBoundingClientRect().top + innerHeight * .5, behavior: "instant"})'
    )
    page.wait_for_function("Math.abs(document.querySelector('.concept-reel').getBoundingClientRect().top + innerHeight * .5) < 2")
    ruler = page.get_by_role('navigation', name='Project progress')
    page.wait_for_function("""el =>
        parseFloat(getComputedStyle(el).getPropertyValue('--reel-progress')) > .09
    """, arg=ruler.element_handle())
    page.wait_for_timeout(300)
    assert page.screenshot(clip=clip) != settled
    capture(page, 'desktop-products-in-motion.png')
    erp_stop = ruler.get_by_role('button', name='Orvic Tech ERP')
    erp_stop.focus()
    page.keyboard.press('Enter')
    expect(erp_stop).to_have_attribute('aria-current', 'step')
    expect(reel.get_by_role('link', name='View project')).to_have_attribute('href', '/products/erp')
    ruler.get_by_role('button', name='Trivio').click()
    expect(reel.get_by_role('heading', name='Trivio')).to_be_visible()
    reel.get_by_role('button', name='Next').click()
    expect(reel.get_by_role('heading', name='Sav Live')).to_be_visible()
    reel.get_by_role('button', name='Previous').click()
    expect(reel.get_by_role('heading', name='Trivio')).to_be_visible()
    reel.get_by_role('button', name='Next').click()
    expect(reel.get_by_role('heading', name='Sav Live')).to_be_visible()
    assert not shader_errors, shader_errors
    reel.get_by_role('link', name='View project').click()
    expect(page).to_have_url(f'{URL}/products/sav-live')
    assert 'Instrument Serif' in page.locator('h1').evaluate('h => getComputedStyle(h).fontFamily')
    page.goto(f'{URL}/portfolio/serein-identity')
    expect(page.locator('h1')).to_contain_text('Serein Brand Identity')
    expect(page.locator('button', has_text='Pause motion')).to_have_count(0)
    page.locator('[data-contact]').first.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.goto(f'{URL}/#contact')
    contact = page.locator('#contact')
    expect(contact).to_have_attribute('data-motion', '')
    expect(contact).to_have_attribute('data-reflecting', '')
    mark = contact.locator('.water-mark')
    reflection = contact.locator('.water-live-reflection')
    def scrub_contact(fraction):
        contact.evaluate("""(root, fraction) => {
            const room = root.querySelector('.contact-water');
            const hold = parseFloat(getComputedStyle(room).top);
            scrollTo({top: scrollY + root.getBoundingClientRect().top - hold +
                (root.clientHeight - room.clientHeight) * fraction, behavior: 'instant'});
        }""", fraction)
        page.wait_for_function("""([mark, target]) => {
            const animation = mark.getAnimations()[0];
            return animation?.playState === 'paused' && Math.abs(animation.currentTime - target) < 12;
        }""", arg=[mark.element_handle(), fraction * 3200])

    scrub_contact(.10)
    early = reflection.evaluate('canvas => canvas.toDataURL()')
    scrub_contact(.35)
    wave = reflection.evaluate('canvas => canvas.toDataURL()')
    assert wave != early
    page.wait_for_timeout(200)
    assert reflection.evaluate('canvas => canvas.toDataURL()') == wave
    scrub_contact(.10)
    assert reflection.evaluate('canvas => canvas.toDataURL()') == early
    scrub_contact(.90)
    assert mark.evaluate("""mark => {
        const submerged = mark.getBoundingClientRect().bottom - mark.parentElement.getBoundingClientRect().bottom;
        return submerged / mark.offsetHeight > .04 && submerged / mark.offsetHeight < .07 &&
            mark.offsetWidth / mark.closest('.contact-water').clientWidth < .36;
    }""")
    capture(page, 'desktop-contact.png')
    contact.get_by_label('Your name').fill('Concept Reviewer')
    contact.get_by_label('Email address').fill('reviewer@example.test')
    contact.get_by_role('button', name='Continue to project brief').click()
    dialog = page.get_by_role('dialog')
    expect(dialog.get_by_label('Your name')).to_have_value('Concept Reviewer')
    expect(dialog.get_by_label('Email address')).to_have_value('reviewer@example.test')

    phone_context = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', has_touch=True, is_mobile=True)
    phone = phone_context.new_page()
    phone.goto(URL, wait_until='domcontentloaded')
    expect(phone.locator('[data-opening-screen="loading"]')).to_be_visible()
    assert phone.locator('[data-loading-orbits] i').evaluate_all(
        'dots => dots.length === 3 && dots.every(dot => dot.getAnimations().length === 1)')
    expect(phone.locator('.screen-well')).to_have_attribute('data-ready', '')
    expect(phone.locator('.well-webgl')).to_have_attribute('data-rendering', '', timeout=12000)
    expect(phone.get_by_text('Scroll to explore', exact=True)).to_be_visible()
    expect(phone.locator('[data-opening-screen]')).to_have_count(0)
    assert phone.locator('.screen-well').bounding_box()['height'] > 3000
    expect(phone.locator('.well-blackout')).to_have_css('opacity', '0')
    assert phone.evaluate('document.documentElement.scrollWidth === innerWidth')
    phone.wait_for_function("Array.from(document.querySelectorAll('.well-screen img')).every(img => img.complete && img.naturalWidth > 0)")
    capture(phone, 'mobile-hero.png')
    phone.evaluate("scrollTo({top: innerHeight * 1.15, behavior: 'instant'})")
    expect(phone.locator('.well-stage')).to_have_attribute('data-chapter', '1')
    phone.goto(f'{URL}/#contact')
    expect(phone.locator('#contact').get_by_role('button', name='Continue to project brief')).to_be_visible()
    expect(phone.locator('#contact')).to_have_attribute('data-reflecting', '')
    expect(phone.locator('#contact')).to_have_attribute('data-motion', '')
    assert phone.locator('.water-mark').evaluate('mark => mark.getAnimations().length') == 1
    expect(phone.get_by_role('button', name='Pause motion')).to_have_count(0)
    browser.close()
    print('Concept scroll, project links, inquiry dialog and reduced-motion mobile checks passed.')
