"""Render original website studies to the sizes used by the portfolio gallery."""
from base64 import b64encode
from pathlib import Path

from playwright.sync_api import sync_playwright

from render_product_dashboards import ASSETS, write_images

SOURCES = Path(__file__).with_name("portfolio-sources")


def image(path):
    mime = "png" if path.suffix == ".png" else "webp"
    return f"data:image/{mime};base64,{b64encode(path.read_bytes()).decode()}"


def font(name):
    encoded = b64encode((ASSETS / name).read_bytes()).decode()
    return f"url(data:font/woff2;base64,{encoded})"


CSS = """
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden}
body{color:var(--ink);background:var(--ground);font:21px/1.36 Work,sans-serif}
header,.bar{display:flex;align-items:center;justify-content:space-between;padding-inline:64px}
header{height:88px;border-bottom:1px solid var(--line);font-size:20px}
header strong{font-size:31px}
nav{display:flex;gap:44px}
.button{display:inline-block;padding:16px 24px;background:var(--action);color:var(--on-action);font-weight:650}
h1,h2,p{margin:0}
h1{font-size:100px;font-weight:550;letter-spacing:-.04em;line-height:.97}
h2{font-size:41px;font-weight:550;line-height:1;letter-spacing:-.025em}
p{max-width:37ch}
.serif{font-family:Editorial,serif;font-weight:400}
ul{padding:0;margin:0;list-style:none}
.photo{width:100%;height:100%;object-fit:cover;display:block}
.tone{color:var(--detail)}
.bar{min-height:110px;border-top:1px solid var(--line);background:var(--ground)}
.bar div{display:grid;gap:5px}
.bar small{font-size:15px;color:var(--detail)}
.race{--ground:#111923;--ink:#f7fbfe;--line:#36434f;--action:#def3ff;--on-action:#103252;--detail:#c3d2de}
.race header strong{font-family:Track,sans-serif;letter-spacing:.04em;font-size:42px}
.race .feature{height:700px;position:relative;display:flex;align-items:end;padding:0 64px 64px}
.race .feature img,.race .feature::after{position:absolute;inset:0}
.race .feature::after{content:"";background:linear-gradient(90deg,#091321eb 0%,#091321a6 27%,transparent 68%),linear-gradient(0deg,#091321bb,transparent 52%)}
.race .statement{z-index:1}
.race h1{font:150px/.75 Track,sans-serif;text-transform:uppercase}
.race p{margin:28px 0 22px}
.race .bar{min-height:236px;align-items:flex-start;padding-top:39px;justify-content:start;gap:164px}
.fieldwork{--ground:#e4ebef;--ink:#182737;--line:#bdccd9;--detail:#455c70;--action:#e9eef0;--on-action:#182737}
.fieldwork .feature{height:700px;position:relative;display:flex;align-items:end;padding:0 60px 60px;color:#f6f8fa;background:#313a4a}
.fieldwork .feature img,.fieldwork .feature::after{position:absolute;inset:0}
.fieldwork .feature::after{content:"";background:linear-gradient(90deg,#142536e8 0%,#142536a8 33%,transparent 68%),linear-gradient(0deg,#142536ad,transparent 45%)}
.fieldwork .statement{z-index:1}
.fieldwork h1{font-size:120px}
.fieldwork p{margin:18px 0 26px}
.fieldwork .bar{height:236px}
.hotel{--ground:#ece6df;--ink:#17293a;--line:#b9bec0;--detail:#485764;--action:#142638;--on-action:#fffaf4}
.hotel header strong{font:37px Editorial,serif}
.hotel .feature{display:grid;grid-template-columns:33% 67%;height:664px;padding:30px 44px 20px;gap:0}
.hotel .statement{align-self:center;padding:0 28px 0 23px}
.hotel h1{font-size:111px}
.hotel p{margin:22px 0 30px}
.hotel .bar{background:#142638;color:#f3eee8;height:244px;padding-top:10px}
.hotel .bar small{color:#c6d3dc}
.hotel .bar h2{max-width:17ch;font-size:52px}
.roof{--ground:#f0eee6;--ink:#22281d;--line:#c8ccbe;--detail:#4c5948;--action:#cbe675;--on-action:#232a1b}
.roof .feature{display:grid;grid-template-columns:42% 58%;height:640px;background:#253126;color:#eef1e7}
.roof .statement{align-self:center;padding-inline:64px 35px}
.roof h1{font-size:92px}
.roof .statement p{margin:22px 0 28px;color:#d5ddcd}
.roof .bar{height:296px;align-items:start;padding-top:48px}
.roof .bar li{padding:13px 0;border-bottom:1px solid var(--line);min-width:278px}
.shop{--ground:#f1e9de;--ink:#2c2521;--line:#c9baad;--detail:#5d544d;--action:#3f6073;--on-action:#fff5e8}
.shop .feature{display:grid;grid-template-columns:61% 39%;height:722px;padding:24px 40px}
.shop .statement{padding:50px 24px 24px 50px}
.shop h1{font-size:87px}
.shop .price{font-size:35px;margin:16px 0}
.shop .purchase,.shop-detail .purchase{display:flex;justify-content:space-between;align-items:center;gap:24px}
.shop .purchase{margin-top:34px}
.shop .finishes{display:flex;gap:23px;margin-top:18px;font-size:16px}
.shop .finishes i{display:block;width:54px;height:27px;background:var(--wood);margin-bottom:5px}
.shop .bar{height:214px;align-items:start;padding-top:32px}
.brand{--ground:#e5d2b6;--ink:#481b20;--line:#b99b85;--detail:#654138;--action:#481b20;--on-action:#e5d2b6}
.brand .feature{display:grid;grid-template-columns:40% 60%;height:100%}
.brand .statement{padding:68px 44px 50px 56px;display:flex;flex-direction:column;justify-content:space-between}
.brand h1{font-size:119px}
.brand h2{font-size:42px;margin:12px 0}
.brand .colors{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;font-size:16px}
.brand .colors i{display:block;height:70px;background:var(--swatch);border:1px solid #7e5748;margin-bottom:8px}
.brand .photo{object-position:54% center}
.serein{--ground:#e7e5d4;--ink:#293322;--line:#c6c9b5;--detail:#465340;--action:#293322;--on-action:#f3f0e5}
.serein h1{font-size:108px}
.serein .photo{object-position:5% center}
.archive{--ground:#22201e;--ink:#fcf0e5;--line:#554842;--detail:#e0c5b8;--action:#f5a88a;--on-action:#2b1e18}
.archive h1{font-size:100px;max-width:8ch}
.archive .feature::after{background:linear-gradient(90deg,#161312ee 0%,#161312bb 31%,transparent 64%)}
.mobileStudy{display:grid;grid-template-columns:39% minmax(0,1fr);align-items:center;height:100%;padding:64px;gap:12px}
.mobileStudy .statement{padding-right:1rem}
.mobileStudy h1{font-size:104px}
.mobileStudy p{margin-top:22px}
.screens{display:flex;align-items:center;justify-content:center;gap:24px}
.phoneStudy{width:352px;min-height:720px;background:var(--phone);color:var(--phone-ink);border:8px solid #101c26;border-radius:37px;padding:29px 23px;display:flex;flex-direction:column;gap:16px}
.phoneStudy:nth-child(2){translate:0 27px}
.phoneStudy .barHead{display:flex;justify-content:space-between;gap:6px;font-size:15px;font-weight:650;margin-bottom:12px}
.phoneStudy h2{font-size:34px}
.phoneStudy p{margin:0;font-size:17px}
.phoneStudy .slot{padding:15px 12px;border-bottom:1px solid var(--phone-edge);font-size:17px}
.phoneStudy .slot strong{display:block;font-size:21px}
.phoneStudy .slot small{font-size:14px}
.phoneStudy .button{text-align:center;margin-top:auto;font-size:16px}
.energyStudy{--ground:#12262b;--ink:#eff8f5;--action:#105660;--on-action:#f5fffd;--phone:#edf8f6;--phone-ink:#143439;--phone-edge:#c2ddd7}
.energyStudy .phoneStudy:nth-child(2){--phone:#e2f2ed}
.libraryStudy{--ground:#ece4f0;--ink:#31243d;--action:#623a72;--on-action:#fff5ff;--phone:#fdf7ff;--phone-ink:#3d2a47;--phone-edge:#dfcfe7}
.libraryStudy .phoneStudy:nth-child(2){--phone:#f3e7f7}
.phoneStudy .usageBars{height:120px;display:flex;align-items:end;gap:10px;padding:0 8px 8px;border-bottom:1px solid var(--phone-edge)}
.phoneStudy .usageBars span{flex:1;height:var(--usage);background:var(--action);border-radius:5px 5px 0 0}
.phoneStudy .loan{display:grid;grid-template-columns:46px 1fr;gap:10px;align-items:center}
.phoneStudy .book{display:grid;place-items:center;width:46px;height:58px;background:#623a72;color:#fff5ff;border-radius:4px;font:24px Editorial,serif}
.phoneStudy .book:nth-child(even){background:#444a73}
.shop .quantity{display:flex;align-items:center;justify-content:space-between;margin-top:1.1rem;padding-bottom:.5rem;border-bottom:1px solid var(--line)}
.shop .statement{padding-top:32px}
.shop .purchase{margin-top:22px}
.shop-detail .feature{height:936px;grid-template-columns:54% 46%;padding:32px}
.shop-detail .purchase{position:static;width:auto;height:auto;border-radius:0;padding:16px 24px;background:var(--action);color:var(--on-action);font-size:21px}
.shop-detail .photo{position:static}
.shop-detail .statement{padding-top:75px}
"""


def header(brand, menu, action=""):
    labels = "".join(f"<span>{item}</span>" for item in menu)
    button = f'<span class="button">{action}</span>' if action else ""
    return f"<header><strong>{brand}</strong><nav>{labels}</nav>{button}</header>"


def photo(path, alt):
    return f'<img class="photo" src="{image(path)}" alt="{alt}">'


def studies():
    racing = photo(SOURCES / "race.png", "GT endurance car in a floodlit garage")
    hotel = photo(SOURCES / "hotel.png", "Limestone pool terrace above the Mediterranean")
    roof = photo(SOURCES / "roof.png", "Standing-seam metal roof on a modern home")
    serein = photo(SOURCES / "serein-hand-care.png", "Olive glass bottle, hand balm and Serein packaging")
    exhibition = photo(SOURCES / "archive-exhibition.png", "Orange suspended steel arches in an exhibition hall")
    lamp = photo(SOURCES / "solstice-table-lamp.png", "Solstice table lamp with opal glass globe and moss ceramic base")
    return [
        ("motorsport-driver-study", "race", header("LUCAS MOREAU", ("Driver", "Calendar", "Partners"), "Media kit") +
         f'<main class="feature">{racing}<div class="statement"><h1>Made for the<br>long run.</h1><p>GT endurance driver. Racing through the night, one stint at a time.</p><b class="button">View race calendar</b></div></main>'
         '<div class="bar"><div><small>Series</small><h2>GT Endurance</h2></div><div><small>Race weekend</small><h2>4–6 September</h2></div><div><small>Driver resources</small><h2>Media & partners</h2></div></div>'),
        ("archive-exhibition-website", "fieldwork archive", header("ARCHIVE STUDIO", ("Exhibitions", "Visit", "Journal"), "Plan your visit") +
         f'<main class="feature">{exhibition}<div class="statement"><h1 class="serif">The Shape of Sound</h1><p>An exhibition of resonant objects, suspended forms and spatial listening.</p><b class="button">Explore the exhibition</b></div></main>' +
         '<div class="bar"><div><small>Exhibition dates</small><h2>6 May &ndash; 30 Aug</h2></div><div><small>Venue</small><h2>Gallery Two</h2></div><div><small>Entry</small><h2>Free admission</h2></div></div>'),
        ("coastal-hotel", "hotel", header("Casa Maré", ("Suites", "The coast", "Dining"), "Check availability") +
         f'<main class="feature"><div class="statement"><h1 class="serif">Stay close<br>to the sea.</h1><p>Quiet rooms and long afternoons above the Mediterranean.</p><b class="button">Explore the suites</b></div>{hotel}</main>'
         '<div class="bar"><h2 class="serif">Make room for a slower morning.</h2><div><small>Check in</small><strong>Choose a date</strong></div><div><small>Check out</small><strong>Choose a date</strong></div><div><small>Guests</small><strong>2 adults</strong></div><b class="button" style="background:#e7ddd0;color:#142638">Find a room</b></div>'),
        ("roofing-website", "roof", header("RIDGELINE", ("Services", "Recent work", "Service area"), "Request an estimate") +
         f'<main class="feature"><div class="statement"><h1>Built for the next storm.</h1><p>Roof inspections, repairs and replacements for homes in the foothills.</p><b class="button">Request an estimate</b></div>{roof}</main>'
         '<div class="bar"><div><h2>Find the right repair.</h2><p class="tone">Start with the issue you can see.</p></div><ul><li>01 &nbsp; Roof inspection</li><li>02 &nbsp; Storm damage repair</li><li>03 &nbsp; Roof replacement</li></ul><div><small>Featured material</small><h2>Standing-seam steel</h2></div></div>'),
        ("solstice-lamp-storefront", "shop", header("Object Store", ("Lighting", "Objects", "Materials"), "Cart (1)") +
         f'<main class="feature">{lamp}<div class="statement"><h1 class="serif">Solstice Table Lamp</h1><p class="price">$185</p><p>Opal glass shade on a fluted ceramic base.<br>28 &times; 28 &times; 41 cm</p>'
         '<div class="finishes"><span><i style="--wood:#4f5d43"></i>Moss</span><span><i style="--wood:#c8b099"></i>Sand</span><span><i style="--wood:#3c3c3e"></i>Charcoal</span></div>'
         '<b class="button purchase"><span>Add to Cart</span><span>$185</span></b></div></main>'
         '<div class="bar"><h2 class="serif">Lighting for the evening.</h2><div><small>Shade</small><strong>Opal glass</strong></div><div><small>Base</small><strong>Fluted ceramic</strong></div><div><small>Finishes</small><strong>Moss, Sand, Charcoal</strong></div></div>'),
        ("solstice-lamp-purchase", "shop shop-detail", header("Object Store", ("Lighting", "Objects", "Materials"), "Cart (1)") +
         f'<main class="feature">{lamp}<div class="statement"><h1 class="serif">Solstice Table Lamp</h1><p class="price">$185</p><p>Finish: Moss ceramic</p><div class="quantity"><span>Quantity</span><b>1</b></div><b class="button purchase"><span>Add to Cart</span><span>$185</span></b></div></main>'),
        ("serein-brand-identity", "brand serein", '<main class="feature"><div class="statement"><div><h1 class="serif">Serein</h1><p>Hand care</p></div><div>'
         '<h2 class="serif">A wash and a balm.</h2><p>A shared wordmark connects the glass bottle, balm tube and carton.</p></div><div class="colors">'
         '<span><i style="--swatch:#40513a"></i>Olive</span><span><i style="--swatch:#e7e5d4"></i>Limestone</span><span><i style="--swatch:#293322"></i>Ink</span></div>'
         f'</div>{serein}</main>'),
        ("meter-energy-app", "energyStudy", '<main class="mobileStudy"><div class="statement"><h1 class="serif">Meter</h1><p>Check home energy use, compare the week and set a monthly budget.</p></div><div class="screens">'
         '<section class="phoneStudy"><div class="barHead"><span>Meter / Home</span><span>09:41</span></div><h2>Energy this week</h2><p>10&ndash;16 June</p><div class="slot"><strong>47.2 kWh</strong><small>Weekly household use</small></div><div class="usageBars" aria-label="Illustrative daily use"><span style="--usage:66%"></span><span style="--usage:49%"></span><span style="--usage:85%"></span><span style="--usage:73%"></span><span style="--usage:59%"></span><span style="--usage:92%"></span><span style="--usage:67%"></span></div><div class="slot"><strong>6.7 kWh</strong><small>Daily average</small></div><b class="button">View usage by day</b></section>'
         '<section class="phoneStudy"><div class="barHead"><span>Meter / Budget</span><span>09:41</span></div><h2>Monthly budget</h2><p>June spending estimate</p><div class="slot"><strong>$42 of $65</strong><small>Estimated this month</small></div><div class="slot"><strong>$23 remaining</strong><small>Against the current target</small></div><div class="slot"><strong>Budget reminders</strong><small>At 80% of the monthly target</small></div><b class="button">Edit energy budget</b></section></div></main>'),
        ("tern-library-app", "libraryStudy", '<main class="mobileStudy"><div class="statement"><h1 class="serif">Tern</h1><p>See what is checked out, when it is due and what can be renewed.</p></div><div class="screens">'
         '<section class="phoneStudy"><div class="barHead"><span>Tern / Library</span><span>09:41</span></div><h2>Your loans</h2><p>2 books checked out</p><div class="slot loan"><i class="book">T</i><div><strong>Tide Atlas</strong><small>Due 21 June</small></div></div><div class="slot loan"><i class="book">Q</i><div><strong>Quiet Streets</strong><small>Due 26 June</small></div></div><div class="slot"><strong>1 hold ready</strong><small>Pickup at Central Library</small></div><b class="button">Browse catalog</b></section>'
         '<section class="phoneStudy"><div class="barHead"><span>Tern / Loan details</span><span>09:41</span></div><h2>Tide Atlas</h2><p>Print edition</p><div class="slot"><strong>21 June</strong><small>Current due date</small></div><div class="slot"><strong>5 July</strong><small>New due date if renewed</small></div><div class="slot"><strong>Central Library</strong><small>Return at any branch</small></div><b class="button">Renew for 14 days</b></section></div></main>'),
    ]


def render(only=None):
    typefaces = "".join(f"@font-face{{font-family:{name};src:{font(filename)}}}" for name, filename in (
        ("Work", "inter-tight.woff2"), ("Editorial", "instrument-serif.woff2"), ("Track", "teko-bold.woff2")
    ))
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width":1536, "height":1024}, device_scale_factor=2)
        for filename, theme, markup in studies():
            if only and filename not in only:
                continue
            page.set_content(f'<!doctype html><meta charset="utf-8"><style>{typefaces}{CSS}</style><body class="{theme}">{markup}</body>')
            page.locator("h1").wait_for()
            page.evaluate("document.fonts.ready.then(()=>Promise.all([...document.images].map(img=>img.decode())))")
            assert page.evaluate("""() => [...document.querySelectorAll('h1,h2,header,.bar,.cases')].every(
              element => { const r = element.getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight; })
            """), filename
            hd = filename in {"solstice-lamp-storefront", "solstice-lamp-purchase", "meter-energy-app", "tern-library-app"}
            picture = b64encode(page.screenshot(scale="device" if hd else "css")).decode()
            write_images(page, filename, picture, 3072 if hd else 1536, 2048 if hd else 1024, detail_only=filename == "solstice-lamp-purchase")
            print(filename, flush=True)
        browser.close()


if __name__ == "__main__":
    render()
