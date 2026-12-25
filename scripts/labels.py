"""List chart labels that touch each other, cross their frame or leave their box, at rest and with every slider and button moved.

Run with the dev server up: uv run --with playwright scripts/labels.py http://localhost:5173 1440,768,390,320 [slug ...]
"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

JS = r"""
(only) => {
  const out = [], T = (e) => e.textContent.trim().slice(0, 44);
  document.querySelectorAll('.ar-body .box, .ar-body figure.fig').forEach((box, b) => {
    if (only != null && b !== only) return;
    const B = box.getBoundingClientRect(), name = (box.querySelector('.box-h') || box).textContent.trim().slice(0, 40);
    box.querySelectorAll('svg').forEach((svg) => {
      if (svg.closest('.maplibregl-map')) return;
      const S = svg.getBoundingClientRect(); if (S.width < 60) return;
      const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden' && +getComputedStyle(t).opacity > 0.05);
      const R = texts.map((t) => t.getBoundingClientRect());
      texts.forEach((t, i) => {
        const r = R[i];
        if (r.left < B.left + 1 || r.right > B.right - 1) out.push([b, name, 'LEAVES BOX', T(t), Math.round(Math.max(B.left - r.left, r.right - B.right)) + 'px']);
        else if ((r.left < S.left - 1 || r.right > S.right + 1) && getComputedStyle(svg).overflow === 'hidden') out.push([b, name, 'CLIPPED', T(t), Math.round(Math.max(S.left - r.left, r.right - S.right)) + 'px']);
        if ((r.top < S.top - 3 || r.bottom > S.bottom + 3) && getComputedStyle(svg).overflow === 'hidden') out.push([b, name, 'CUT', T(t), Math.round(Math.max(S.top - r.top, r.bottom - S.bottom)) + 'px']);
        for (let j = i + 1; j < texts.length; j++) {
          const q = R[j], w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
          if (w > 1.5 && h > 4) out.push([b, name, 'TOUCH', T(t) + '  ×  ' + T(texts[j]), Math.round(w) + '×' + Math.round(h)]);
        }
        // a label's own ink is about 3px inside its line box
        if (t.classList.contains('qt-lab')) svg.querySelectorAll('.qt-frame').forEach((f) => { const q = f.getBoundingClientRect(); if (r.right < q.left || r.left > q.right) return;
          [[q.top, 1], [q.bottom, -1]].forEach(([y, s]) => { if (r.top + 3 < y && r.bottom - 3 > y) out.push([b, name, 'CROSSES FRAME', T(t), Math.round(s > 0 ? y - r.top : r.bottom - y) + 'px']); else if (s < 0 && r.bottom - 3 > y - 5 && r.bottom - 3 <= y) out.push([b, name, 'ON TICKS', T(t), Math.round(r.bottom - y) + 'px']); else if (s > 0 && r.top + 3 < y + 5 && r.top + 3 >= y) out.push([b, name, 'ON TICKS', T(t), 'top']); });
          [q.left, q.right].forEach((x) => { if (r.left + 1 < x && r.right - 1 > x) out.push([b, name, 'CROSSES FRAME', T(t), 'side']); }); });
      });
    });
    box.querySelectorAll('table, p, ul, button').forEach((e) => { const r = e.getBoundingClientRect(); if (e.closest('.dtable-wrap') || e.closest('.sr-only')) return; if (r.width && r.right > B.right + 0.5) out.push([b, name, 'LEAVES BOX', e.tagName + ' ' + T(e), Math.round(r.right - B.right) + 'px']); });
  });
  return out;
}
"""
BASE = sys.argv[1].rstrip("/"); widths = [int(w) for w in sys.argv[2].split(",")]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slugs = sys.argv[3:] or sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(ROOT + "/src/articles/*/meta.ts"))
STEP = """([b, k, f]) => { const s = document.querySelectorAll('.ar-body .box, .ar-body figure.fig')[b].querySelectorAll('input[type=range]')[k], lo = +s.min, hi = +s.max, st = +s.step || 1;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(s, lo + Math.round((hi - lo) / st * f) * st); s.dispatchEvent(new Event('input', { bubbles: true })); return s.getAttribute('aria-valuetext') || s.value; }"""
def go(slug):
    try: return scan(slug)
    except Exception as e: return [f'{slug}: FAILED {str(e).splitlines()[0]}']
def scan(slug):
    lines = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for w in widths:
            pg = b.new_page(viewport={"width": w, "height": 900}, reduced_motion="reduce")
            pg.goto(f"{BASE}/{slug}"); pg.wait_for_selector(".ar-body"); pg.wait_for_timeout(700)
            pg.evaluate("async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } }"); pg.wait_for_timeout(300)
            seen = set()
            def look(only, state):
                for r in pg.evaluate(JS, only):
                    k = (r[0], r[2], r[3])
                    if k not in seen: seen.add(k); lines.append(f"{slug} {w} [{r[0]}]{state} {r[2]}: {r[3]} ({r[4]})")
            look(None, "")
            for i, (ranges, chips) in enumerate(pg.evaluate("() => [...document.querySelectorAll('.ar-body .box, .ar-body figure.fig')].map((e) => [e.querySelectorAll('input[type=range]').length, e.querySelectorAll('button.chip').length])")):
                box = pg.locator(".ar-body .box, .ar-body figure.fig").nth(i)
                for c in range(-1, chips if chips <= 6 else 0):   # as it came, then each button
                    if c < 0 and chips and ranges: continue
                    name = ""
                    if c >= 0:
                        q = box.locator("button.chip").nth(c)
                        # a button can open something over the ones after it
                        try: q.click(timeout=1500)
                        except Exception: continue
                        pg.wait_for_timeout(120); name = q.inner_text()[:20]; look(i, f" {name}")
                    for k in range(ranges):
                        for f in (0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1): v = pg.evaluate(STEP, [i, k, f]); pg.wait_for_timeout(45); look(i, f" {name} at {v}")
            pg.close()
        b.close()
    return lines
with ThreadPoolExecutor(4) as ex:
    for ls in ex.map(go, slugs): print("\n".join(ls)) if ls else None
print("done", len(slugs), "articles")
