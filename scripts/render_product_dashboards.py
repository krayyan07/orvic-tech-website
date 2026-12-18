"""Render branded portfolio dashboard captures and dashboard studies."""

from base64 import b64decode, b64encode
from pathlib import Path

from playwright.sync_api import sync_playwright

SOURCES = Path(__file__).resolve().parent / "dashboard-sources"
ASSETS = SOURCES.parents[1] / "public" / "assets"
WIDTH, HEIGHT = 1280, 800
ORVIC_MARK = "data:image/svg+xml;base64," + b64encode((ASSETS / "orvic-lime-mark.svg").read_bytes()).decode()

DRAW_ORVIC = """
async (ctx, source, x, y, size, tint) => {
    const mark = new Image();
    mark.src = source;
    await mark.decode();
    const layer = document.createElement('canvas');
    layer.width = size;
    layer.height = Math.round(size*742/974);
    const art = layer.getContext('2d');
    art.drawImage(mark, 0, 0, layer.width, layer.height);
    if (tint) {
        art.globalCompositeOperation = 'source-in';
        art.fillStyle = tint;
        art.fillRect(0, 0, layer.width, layer.height);
    }
    ctx.drawImage(layer, x, y+(size-layer.height)/2);
}
"""

EMAIL = '''
<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}
:root{--edge:#292e26;--card:#161914;--ink:#eff2e9;--quiet:#aeb8a6;--accent:#bff052}
body{margin:0;background:#080a07;color:var(--ink);font:18px/1.35 'Segoe UI',sans-serif;font-variant-numeric:tabular-nums}
header{height:109px;padding:21px 24px 16px;display:flex;align-items:center;gap:36px}
.brand,.tab,.bubble,.account{display:inline-flex;align-items:center;background:#1b1f18;border:1px solid #272c24;border-radius:40px}
.brand{padding:8px 14px 8px 10px;gap:9px;font-size:15px;font-weight:650;white-space:nowrap}
.brand img{width:39px;height:30px;object-fit:contain}
nav{display:flex;gap:8px}
.tab{padding:12px 19px;font-size:14px;color:#e0e6d9;white-space:nowrap}
.tab.active{background:#303b25}
.utility{margin-left:auto;display:flex;gap:11px;align-items:center}
.bubble{gap:9px;padding:6px 10px;color:#cfd9c8}
.bubble svg{width:26px;height:26px;padding:4px;background:#292f24;border-radius:50%}
.account{gap:9px;padding:6px 13px 6px 7px;font-size:13px;color:#dfe6d8}
.account b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#35422a;color:#e5efdd}
.workspace{display:grid;grid-template-columns:96px minmax(0,1fr) 350px;gap:21px;padding:2px 24px 26px}
.rail{height:836px;margin-top:51px;border-radius:48px;display:flex;align-items:center;flex-direction:column;padding:20px 0;gap:23px;background:#161a13}
.rail span{width:45px;height:45px;display:grid;place-items:center;color:#bac5b4}
.rail .active{background:#37492a;color:#d8efca;border-radius:50%}
.rail .exit{margin-top:auto}
.rail svg{width:22px;height:22px}
h1,h2,p,dl,dd,figure{margin:0}
h1{font-size:29px;font-weight:630;line-height:1.15}
h2{font-size:19px;font-weight:620}
p,dt,small{color:var(--quiet)}
.heading{height:94px;display:flex;align-items:flex-start;justify-content:space-between;padding:3px 0 0}
.heading p{font-size:16px;margin-top:7px}
.heading .tab{padding:10px 16px}
.overview{display:grid;grid-template-columns:31% minmax(0,1fr);gap:19px}
.lower{display:grid;grid-template-columns:59% minmax(0,1fr);gap:19px;margin-top:21px}
.panel{border-radius:25px;background:var(--card);border:1px solid #292f25;min-width:0}
.overview .panel{height:361px}
.lower .panel{height:405px}
.balance,.trend,.goals,.outcome,.card,.limit,.recent{padding:20px}
.balance strong,.trend strong{display:block;font-size:37px;line-height:1.1;margin-top:10px;letter-spacing:-.035em}
.quick{margin-top:16px;display:flex;flex-wrap:wrap;gap:6px}
.quick .tab{padding:8px 10px;font-size:12px}
.quick .focus{background:#bff052;color:#263323}
.balance dl{border-top:1px solid #343c2f;margin-top:20px;padding-top:15px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.balance dt,.limit p{font-size:13px}
.balance dd,.audience-number{font-size:23px;font-weight:650;margin-top:3px}
.segments{height:8px;margin:16px 0 8px;border-radius:10px;background:#32392d;overflow:hidden}
.segments span{display:block;height:100%;width:94.2%;background:#bff052}
.balance .foot{font-size:12px;display:flex;justify-content:space-between;gap:5px}
.trend{position:relative}
.trend .head,.goals .head,.outcome .head,.recent .head{display:flex;justify-content:space-between;gap:8px;align-items:center}
.trend .period{background:#262d22;border-radius:20px;padding:5px 10px;font-size:12px}
.legend{display:flex;gap:12px;justify-content:flex-end;font-size:12px;line-height:1;margin-top:-9px}
.legend span::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--dot);margin-right:5px}
.chart{margin-top:16px;width:100%;height:188px;display:block}
.series-note{position:absolute;bottom:12px;font-size:11px;color:var(--quiet)}
.goals dl,.recent dl{margin-top:14px}
.goals dl div{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:12px;align-items:center;border-bottom:1px solid #2e3629;padding:12px 0}
.goals dl div:last-child{border:0}
.goals dd{font-weight:650}
.goal{width:37px;height:37px;border-radius:50%;background:conic-gradient(var(--tone) 0 var(--pct),#31382b var(--pct));display:grid;place-items:center}
.goal::after{content:'';width:30px;height:30px;background:var(--card);border-radius:50%}
.outcome figure{margin:19px auto 8px;position:relative;display:grid;place-items:center}
.outcome svg{width:100%;height:198px}
.outcome figure div{position:absolute;text-align:center;font-size:25px;font-weight:650}
.outcome figure small{display:block;font-size:12px;font-weight:450}
.outcome .legend{justify-content:center;flex-wrap:wrap;margin-top:9px}
.right{display:grid;grid-template-rows:332px 138px 365px;gap:18px}
.card h2 small{display:block;font-size:12px;font-weight:450;margin-top:4px}
.audience{position:relative;overflow:hidden;height:188px;margin-top:15px;border-radius:17px;background:linear-gradient(136deg,#38462e,#1b2118 68%);padding:17px 15px;color:#f0f5ea}
.audience svg{position:absolute;inset:38px 0 auto;width:100%;height:79px}
.audience div{position:absolute;bottom:16px;font-size:26px;font-weight:650}
.audience small{display:block;font-size:12px;font-weight:500;color:#cad8c1}
.limit .segments{margin-top:14px}
.limit p{display:flex;justify-content:space-between}
.recent dl div{border-radius:13px;background:#242b20;padding:10px;display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;font-size:14px;gap:8px}
.recent dt{display:flex;gap:8px;align-items:center;color:#e8eee1}
.recent dd{font-weight:650}
.recent dt::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--accent)}
</style>
<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="0" height="0" style="position:absolute">
<symbol id="grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></symbol>
<symbol id="mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>
<symbol id="stats" viewBox="0 0 24 24"><path d="M4 5v15h16M9 16v-4m5 4V8m5 8v-6"/></symbol>
<symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></symbol>
<symbol id="book" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/></symbol>
<symbol id="tune" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/></symbol>
<symbol id="exit" viewBox="0 0 24 24"><path d="M10 5H5v14h5m4-11 4 4-4 4m-6-4h10"/></symbol>
<symbol id="search" viewBox="0 0 24 24"><circle cx="10" cy="10" r="5"/><path d="m14 14 4 4"/></symbol>
<symbol id="bell" viewBox="0 0 24 24"><path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3m5 3h4"/></symbol>
</svg>
<header>
  <div class="brand"><img src="__ORVIC_MARK__" alt="Orvic Tech logo">Customer Engagement Platform (CEP)</div>
  <nav aria-label="Workspace"><span class="tab active">Overview</span><span class="tab">Activity</span><span class="tab">Manage</span><span class="tab">Campaigns</span><span class="tab">Audience</span></nav>
  <div class="utility"><div class="bubble"><svg><use href="#search"/></svg><svg><use href="#bell"/></svg><svg><use href="#tune"/></svg></div><span class="account"><b>QA</b>QA Workspace</span></div>
</header>
<div class="workspace">
  <div class="rail" aria-hidden="true"><span class="active"><svg><use href="#grid"/></svg></span><span><svg><use href="#mail"/></svg></span><span><svg><use href="#stats"/></svg></span><span><svg><use href="#person"/></svg></span><span><svg><use href="#book"/></svg></span><span><svg><use href="#tune"/></svg></span><span class="exit"><svg><use href="#exit"/></svg></span></div>
  <main>
    <div class="heading"><div><h1>Dashboard</h1><p>Manage campaign delivery and recipient activity.</p></div><span class="tab">New campaign</span></div>
    <div class="overview">
      <section class="panel balance"><h2>Messages sent</h2><strong>6,245</strong><div class="quick"><span class="tab">Campaigns</span><span class="tab focus">View report</span></div><dl><div><dt>Delivered</dt><dd>5,884</dd></div><div><dt>Bounce rate</dt><dd>2.4%</dd></div></dl><div class="segments"><span></span></div><p class="foot"><span>Delivery rate</span><b>94.2%</b></p></section>
      <section class="panel trend"><div class="head"><h2>Campaign performance</h2><span class="period">Month to date</span></div><strong>5,884</strong><div class="legend"><span style="--dot:#bff052">Messages sent</span><span style="--dot:#a6b8a0">Delivered</span></div>
        <svg class="chart" viewBox="0 0 560 195" preserveAspectRatio="none" aria-label="Illustrative daily trend for sent and delivered messages">
          <defs><linearGradient id="lime-area" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#addb45" stop-opacity=".48"/><stop offset="1" stop-color="#addb45" stop-opacity="0"/></linearGradient></defs>
          <path d="M37 22H550M37 61H550M37 100H550M37 139H550M37 174H550" fill="none" stroke="#434c3b" stroke-dasharray="4 4"/>
          <path d="M37 150C53 151 60 126 76 127S96 154 114 146 136 117 154 125 173 137 190 118 213 82 230 95 252 122 270 109 288 64 306 77 323 83 340 56 359 13 380 30 393 67 414 55 445 36 464 48 485 79 505 65 533 44 550 49V174H37Z" fill="url(#lime-area)"/>
          <path d="M37 150C53 151 60 126 76 127S96 154 114 146 136 117 154 125 173 137 190 118 213 82 230 95 252 122 270 109 288 64 306 77 323 83 340 56 359 13 380 30 393 67 414 55 445 36 464 48 485 79 505 65 533 44 550 49" fill="none" stroke="#bff052" stroke-width="2.6"/>
          <path d="M37 166C54 167 64 153 80 152S105 164 121 157 141 143 157 147 174 156 191 145 210 118 229 129 254 155 275 137 293 112 314 120 333 133 353 116 376 88 397 98 416 118 437 108 458 84 478 95 495 119 518 104 536 90 550 95" fill="none" stroke="#a6b8a0" stroke-width="2.2"/>
          <path d="M306 28V174" stroke="#a2c852" stroke-dasharray="4 5" opacity=".75"/><circle cx="306" cy="77" r="5" fill="#bff052" stroke="#e6efdc" stroke-width="2"/>
          <g fill="#aeb8a6" font-size="10"><text x="45" y="190">W1</text><text x="188" y="190">W2</text><text x="329" y="190">W3</text><text x="493" y="190">W4</text></g>
        </svg><small class="series-note">Illustrative trend, QA totals above</small>
      </section>
    </div>
    <div class="lower">
      <section class="panel goals"><div class="head"><h2>Engagement benchmarks</h2></div><dl>
      <div><i class="goal" style="--tone:#bff052;--pct:26.3%"></i><dt>Opened</dt><dd>26.3%</dd></div>
      <div><i class="goal" style="--tone:#b1bd9e;--pct:7%"></i><dt>Clicked</dt><dd>7.0%</dd></div>
      <div><i class="goal" style="--tone:#e6b58e;--pct:.8%"></i><dt>Opted out</dt><dd>0.8%</dd></div>
      <div><i class="goal" style="--tone:#c3ada8;--pct:.2%"></i><dt>Complaints</dt><dd>0.2%</dd></div>
      </dl></section>
      <section class="panel outcome"><div class="head"><h2>Delivery outcomes</h2></div>
        <figure><svg viewBox="0 0 216 216" aria-label="Delivery rate 94.2%, bounces 2.4%, other outcomes 3.4%">
          <circle cx="108" cy="108" r="72" fill="none" stroke="#32392d" stroke-width="24"/>
          <g transform="rotate(-90 108 108)" fill="none" stroke-width="24">
            <circle cx="108" cy="108" r="72" pathLength="100" stroke="#bff052" stroke-dasharray="93.4 6.6"/>
            <circle cx="108" cy="108" r="72" pathLength="100" stroke="#e6b58e" stroke-dasharray="1.7 98.3" stroke-dashoffset="-94.6"/>
            <circle cx="108" cy="108" r="72" pathLength="100" stroke="#a9b6a0" stroke-dasharray="2.6 97.4" stroke-dashoffset="-97.1"/>
          </g></svg><div><small>Delivered</small>94.2%</div></figure>
        <div class="legend"><span style="--dot:#bff052">Delivered</span><span style="--dot:#e6b58e">Bounces</span><span style="--dot:#a9b6a0">Other</span></div>
      </section>
    </div>
  </main>
  <aside class="right">
    <section class="panel card"><h2>Audience<small>QA workspace</small></h2><div class="audience">
      <small>All-time reach</small>
      <svg viewBox="0 0 300 79" preserveAspectRatio="none" aria-hidden="true"><path d="M0 68C22 64 32 41 50 47S81 60 103 34 131 6 155 27 178 64 206 43 240 11 259 25 281 51 300 43" fill="none" stroke="#c1e582" stroke-width="4"/></svg>
      <div>50,000<small>Audience contacts</small></div></div></section>
    <section class="panel limit"><h2>Delivery health</h2><div class="segments"><span></span></div><p><span>Messages delivered</span><b>94.2%</b></p></section>
    <section class="panel recent"><div class="head"><h2>Audience activity</h2></div><dl>
      <div><dt>Subscribed</dt><dd>1,709</dd></div><div><dt>Unsubscribed</dt><dd>205</dd></div>
      <div><dt>All-time messages</dt><dd>82,500</dd></div><div><dt>Country unrecorded</dt><dd>505</dd></div>
    </dl></section>
  </aside>
</div>
<style>svg use{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}</style>
'''


# Existing screenshot coordinates for brand labels and reference-derived accent hues. Multiple lines fit narrow sidebar slots.
ORIGINALS = [
    ("distributor-erp", "orvic-erp-dashboard.webp", 41, 81, (.014, .029, .022), "DE", [0, 1, 0],
     [(74, 32, 91, 34, 13, "#f1f2f8", 650, ["Distributor", "ERP"]),
     ]),
    ("talent-acquisition", "candidate-sourcing-dashboard.webp", 145, 203, (.012, .032, .026), "RS", None,
     [(89, 37, 191, 59, 23, "#20354d", 650, ["Talent Acquisition", "Platform"]),
      (328, 25, 266, 28, 20, "#263b55", 400, ["Talent Acquisition Platform"])]),
    ("content-management", "backlink-automation-dashboard.webp", 234, 81, (.013, .030, .027), "BP", [0, 1, 0],
     [(89, 36, 192, 58, 23, "#eff7ff", 650, ["Content", "Management System"]),
      (328, 25, 267, 28, 20, "#e3edf5", 400, ["Content Management System"])] +
     [(814, 603 + 66 * index, 286, 27, 21, "#eff7ff", 600, [label])
      for index, label in enumerate(["Design research newsletter", "Creative operations blog",
                                     "Product management journal", "Technology magazine",
                                     "B2B software review", "Design systems digest"])] +
     [(1452, 603 + 66 * index, 162, 27, 21, "#eff7ff", 400, [label])
      for index, label in enumerate(["Hosted CMS", "Self-hosted CMS", "Hosted CMS",
                                     "Self-hosted CMS", "Custom", "Hosted CMS"])]),
    ("release-management", "portfolio/cloud-work-study.webp", 222, 203, (.020, .015, .030), "RM", [0, 1, 0],
     [(90, 10, 143, 44, 14, "#f8f6f4", 650, ["Release", "Management"]),
      (1203, 731, 310, 19, 14, "#f8f6f4", 400, ["Pulling image: billing-api:7af31d8"])]),
]


# Frame fill areas and panel placements use native screenshot pixels. Moving the
# complete panels preserves every chart value, row and alert inside each panel.
LAYOUTS = {
    "distributor-erp": (
        (190, 0, 1730, 950, "#161914"),
        [(228, 132, 1640, 106, 228, 26), (194, 532, 1706, 348, 194, 153),
         (194, 258, 1706, 264, 194, 526)],
    ),
    "talent-acquisition": (
        (326, 435, 1565, 667, "#eaf2f7"),
        [(1338, 440, 551, 656, 328, 440), (328, 440, 990, 656, 898, 440)],
    ),
    "content-management": (
        (326, 437, 1568, 544, "#151912"),
        [(797, 440, 1093, 539, 328, 440), (328, 440, 450, 539, 1440, 440)],
    ),
    "release-management": (
        (231, 269, 1299, 684, "#161914"),
        [(1043, 271, 482, 337, 233, 271), (233, 271, 793, 337, 731, 271),
         (1043, 628, 482, 320, 233, 628), (233, 628, 793, 320, 731, 628)],
    ),
}


RESTYLE = """async ([source, from, to, logo, mark, shadow, labels, layout, brand]) => {
    const image = new Image();
    image.src = 'data:image/webp;base64,' + source;
    await image.decode();
    const canvas = document.createElement('canvas');
    const w = canvas.width = image.width, h = canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < pixels.data.length; i += 4) {
        const [r, g, b] = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
        const max = Math.max(r,g,b), min = Math.min(r,g,b), chroma = max-min;
        if (shadow && max < 77 && chroma < 38) {
            const weight = Math.min(1, (38-chroma) / 14) * Math.min(1, (77-max) / 24);
            const shade = (r * .21 + g * .72 + b * .07) * .9;
            for (let c = 0; c < 3; c++) {
                pixels.data[i+c] += (shade + shadow[c] - pixels.data[i+c]) * weight;
            }
            continue;
        }
        if (!shadow && min > 212 && chroma < 22) {
            const weight = Math.min(1, (255 - min) / 20);
            pixels.data[i+1] += 2 * weight;
            pixels.data[i+2] += 3 * weight;
        }
        if (chroma < 9) continue;
        const rawHue = max === r ? (g-b)/chroma : max === g ? (b-r)/chroma + 2 : (r-g)/chroma + 4;
        const hue = (rawHue * 60 + 360) % 360;
        const distance = Math.abs((hue-from+540)%360-180);
        if (distance > 37) continue;
        const weight = Math.min(1,(37-distance)/14);
        const shifted = (hue + (to-from)*weight + 720)%360/60;
        const cross = chroma * (1-Math.abs(shifted%2-1));
        const palette = [[chroma,cross,0],[cross,chroma,0],[0,chroma,cross],[0,cross,chroma],[cross,0,chroma],[chroma,0,cross]];
        const color = palette[Math.floor(shifted)];
        const muted = weight * Math.max(0, (chroma - 95) / 160) * .25;
        const mapped = color.map(channel => min + channel * (1 - muted) + chroma * .5 * muted);
        const brightnessLoss = .21 * (r - mapped[0]) + .72 * (g - mapped[1]) + .07 * (b - mapped[2]);
        const lift = .45 * weight * Math.max(0, brightnessLoss);
        for (let c = 0; c < 3; c++) pixels.data[i+c] = mapped[c] + lift;
    }
    ctx.putImageData(pixels, 0, 0);
    for (const [left, top, width, height, size, ink, weight, lines] of labels) {
        // Continue the adjacent clean background through the previous wordmark.
        const background = ctx.getImageData(left + width, top, 1, height).data;
        const leading = top < 80 ? ctx.getImageData(left - 2, top, 1, height).data : null;
        for (let row = 0; row < height; row++) {
            const rgb = row * 4;
            const end = 'rgb(' + [...background.subarray(rgb,rgb+3)].join(',') + ')';
            if (leading) {
                const start = 'rgb(' + [...leading.subarray(rgb,rgb+3)].join(',') + ')';
                const continuation = ctx.createLinearGradient(left, 0, left+width, 0);
                continuation.addColorStop(0, start);
                continuation.addColorStop(1, end);
                ctx.fillStyle = continuation;
            } else {
                ctx.fillStyle = end;
            }
            ctx.fillRect(left, top + row, width, 1);
        }
        ctx.fillStyle = ink;
        ctx.font = `${weight} ${size}px Segoe UI, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const widestLine = Math.max(...lines.map(line => ctx.measureText(line).width));
        const fitSize = Math.min(size, Math.floor(size * (width - 2) / widestLine));
        if (fitSize < 12) throw Error('Brand label is too small: ' + lines.join(' '));
        ctx.font = weight + ' ' + fitSize + 'px Segoe UI, sans-serif';
        const lineHeight = fitSize * 1.04;
        for (const [index, line] of lines.entries()) {
            const center = top + height / 2 + (index - (lines.length - 1) / 2) * lineHeight;
            ctx.fillText(line, left + 1, center);
        }
    }
    const original = document.createElement('canvas');
    original.width = w;
    original.height = h;
    original.getContext('2d').drawImage(canvas, 0, 0);
    const [[areaX, areaY, areaWidth, areaHeight, fill], panels] = layout;
    ctx.fillStyle = fill;
    ctx.fillRect(areaX, areaY, areaWidth, areaHeight);
    for (const [left, top, width, height, x, y] of panels) {
        if (left + width > w || top + height > h || x + width > w || y + height > h) {
            throw Error('Panel extends past the screenshot');
        }
        ctx.drawImage(original, left, top, width, height, x, y, width, height);
    }
    if (mark === 'RM') {
        const preview = ctx.getImageData(0, 0, w, h);
        for (let i = 0; i < preview.data.length; i += 4) {
            const r = preview.data[i], g = preview.data[i+1], b = preview.data[i+2];
            const chroma = Math.max(r,g,b) - Math.min(r,g,b);
            const intensity = r * .21 + g * .72 + b * .07;
            const paper = 269 - intensity * 1.01;
            const weight = Math.min(1, chroma / 134);
            const green = g - r > 21 && g - b > 9;
            const red = r - g > 22 && r - b > 18;
            const tint = green ? [-50, 0, -37] : red ? [7, -68, -43] : [-42, -9, 0];
            for (let channel = 0; channel < 3; channel++) {
                preview.data[i+channel] = paper + tint[channel] * weight;
            }
        }
        ctx.putImageData(preview, 0, 0);
    }
    const [left, top, width] = logo;
    const x = Math.round(left*w), y = Math.round(top*h), size = Math.round(width*w);
    const bg = ctx.getImageData(Math.max(0,x-3), y, 1, 1).data;
    ctx.fillStyle = 'rgb(' + [...bg.subarray(0,3)].join(',') + ')';
    ctx.fillRect(x, y, size, size);
    const drawBrand = """ + DRAW_ORVIC + """;
    const tint = bg[0]+bg[1]+bg[2] > 540 ? '#155a86' : null;
    await drawBrand(ctx, brand, x + Math.round(size*.06), y, Math.round(size*.88), tint);
    return [canvas.toDataURL('image/png').split(',')[1], w, h];
}"""


def write_images(page, filename, screenshot, width, height, detail_only=False):
    variants = [("", width)]
    if not detail_only:
        variants.extend([("walls", 480), ("covers", 896), ("gallery", 1120)])
    for directory, size in variants:
        encoded = page.evaluate("""async ([source, width, height]) => {
            const image = new Image();
            image.src = 'data:image/png;base64,' + source;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const drawing = canvas.getContext('2d');
            drawing.imageSmoothingQuality = 'high';
            drawing.drawImage(image, 0, 0, width, height);
            return canvas.toDataURL('image/webp', .98);
        }""", [screenshot, size, round(size * height / width)])
        assert encoded.startswith("data:image/webp;"), filename
        (ASSETS / directory / f"{filename}.webp").write_bytes(b64decode(encoded.split(",", 1)[1]))


def render_inventory(page):
    # Work from the native ERP captures with synthetic records.
    for dark in (False, True):
        suffix = "-dark" if dark else ""
        source = ASSETS / f"inventory-management-native{suffix}.webp"
        screenshot = page.evaluate("""async ([source, dark, brand]) => {
            const image = new Image();
            image.src = 'data:image/webp;base64,' + source;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(image, 0, 0);
            const colors = ctx.getImageData(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < colors.data.length; i += 4) {
                const [r,g,b] = colors.data.subarray(i,i+3);
                if (dark && g-r > 7 && b >= r && Math.abs(b-g) < 37) {
                    const strength = Math.min(1, (g-r-7)/24) * Math.min(1, (37-Math.abs(b-g))/16);
                    colors.data[i] += (g-r) * strength * .55;
                    colors.data[i+2] += (r-b) * strength;
                }
            }
            ctx.putImageData(colors, 0, 0);
            const fill = ctx.getImageData(245, 21, 1, 1).data;
            ctx.fillStyle = 'rgb(' + [...fill.subarray(0,3)].join(',') + ')';
            ctx.fillRect(102, 18, 268, 32);
            ctx.fillStyle = dark ? '#eef2e9' : '#20384a';
            ctx.font = '700 22px Segoe UI, sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Inventory Management', 105, 34);
            ctx.fillStyle = dark ? '#171717' : '#fdfdfd';
            ctx.beginPath();
            ctx.arc(40, 45, 20, 0, 2*Math.PI);
            ctx.fill();
            const drawBrand = """ + DRAW_ORVIC + """;
            await drawBrand(ctx, brand, 24, 29, 32, dark ? "#bff052" : "#155a86");
            return canvas.toDataURL('image/png').split(',')[1];
        }""", [b64encode(source.read_bytes()).decode(), dark, ORVIC_MARK])
        theme = "lime-dark" if dark else "blue"
        write_images(page, f"inventory-management-dashboard-integrated-{theme}", screenshot, 1536, 1024, detail_only=dark)


def render(only=None):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1.5)
        if not only or only == "project-management":
            markup = (SOURCES / "project-management-overview.html").read_text(encoding="utf-8")
            page.set_content(markup.replace("__ORVIC_MARK__", ORVIC_MARK))
            assert page.locator(".metrics dd").all_text_contents() == ["24", "2", "5", "3"]
            assert page.locator(".total strong").inner_text() == "312"
            assert page.locator(".chart .value").all_text_contents() == ["142", "170"]
            assert page.locator(".trend-line").evaluate("""line => [...line.parentNode.querySelectorAll('circle')].every(
                (point, i) => ['x', 'y'].every(axis => line.getAttribute(axis + (i + 1)) === point.getAttribute('c' + axis)))""")
            assert page.locator(".mark").evaluate("el => getComputedStyle(el).maskImage.startsWith('url(')")
            assert page.evaluate("document.documentElement.scrollHeight === innerHeight && document.documentElement.scrollWidth === innerWidth")
            capture = b64encode(page.screenshot()).decode()
            write_images(page, "project-management-dashboard-trend-blue", capture, 1920, 1200)
        if not only or only == "live-chat-support":
            markup = (SOURCES / "live-chat-inbox.html").read_text(encoding="utf-8")
            page.set_content(markup.replace("__ORVIC_MARK__", ORVIC_MARK))
            assert page.locator("main > *").evaluate_all("panes => panes.map(el => el.className)") == ["sidebar", "inbox", "chat"]
            assert page.locator(".threads li").count() == 6 and page.locator(".message").count() == 4
            assert page.evaluate("document.documentElement.scrollHeight === innerHeight && document.documentElement.scrollWidth === innerWidth")
            capture = b64encode(page.screenshot()).decode()
            write_images(page, "conversational-messaging-dashboard-blue", capture, 1920, 1200)
        if not only or only == "visual-recognition":
            vision = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=2.25)
            markup = (SOURCES / "visual-recognition-cameras.html").read_text(encoding="utf-8")
            sample = SOURCES.parent / "portfolio-sources" / "visual-recognition-camera-samples.png"
            photo = "data:image/png;base64," + b64encode(sample.read_bytes()).decode()
            vision.set_content(markup.replace("__ORVIC_MARK__", ORVIC_MARK).replace("__VISION_IMAGE__", photo))
            vision.evaluate("Promise.all([...document.images].map(img => img.decode()))")
            assert vision.locator(".detection").count() == 2 and vision.locator("tbody tr").count() == 4
            assert vision.evaluate("document.documentElement.scrollHeight === innerHeight && document.documentElement.scrollWidth === innerWidth")
            capture = b64encode(vision.screenshot()).decode()
            write_images(vision, "visual-recognition-camera-review", capture, 2880, 1800)
            vision.close()
        for filename, original, before, after, logo, mark, shadow, labels in ORIGINALS:
            if only and filename != only:
                continue
            image = b64encode((SOURCES / original).read_bytes()).decode()
            capture, width, height = page.evaluate(RESTYLE, [
                image, before, after, logo, mark, shadow, labels, LAYOUTS[filename], ORVIC_MARK,
            ])
            theme = "blue" if filename in ("talent-acquisition", "release-management") else "lime"
            write_images(page, f"{filename}-dashboard-integrated-{theme}", capture, width, height)
            print(filename, width, height, flush=True)
        if not only or only == "email-marketing":
            page.set_viewport_size({"width":1440, "height":1024})
            page.set_content(EMAIL.replace("__ORVIC_MARK__", ORVIC_MARK))
            page.get_by_alt_text("Orvic Tech logo").evaluate("img=>img.decode()")
            page.get_by_role("heading", name="Dashboard", exact=True).wait_for()
            assert page.locator(".balance dd").all_text_contents() == ["5,884", "2.4%"]
            assert page.locator(".recent dd").all_text_contents() == ["1,709", "205", "82,500", "505"]
            assert page.evaluate("document.documentElement.scrollHeight === innerHeight && document.documentElement.scrollWidth === innerWidth")
            screenshot = b64encode(page.screenshot()).decode()
            write_images(page, "customer-engagement-dashboard-lime", screenshot, 2160, 1536)
        if not only or only == "inventory-management":
            render_inventory(page)
        browser.close()


if __name__ == "__main__":
    render()
