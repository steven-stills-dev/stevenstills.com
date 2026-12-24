"""Save a 1200x630 link-preview image for each article: its title beside its picture, on the charcoal panel.

Run with the dev server up: uv run --with playwright scripts/og_images.py [slug ...]
Writes public/img/og/<slug>.jpg. Run it again after a title or a picture changes.
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "img" / "og"
BASE = "http://localhost:5173"
CARD = """() => {
  const art = document.querySelector('.ar-pic .art'), title = document.querySelector('.ar-head .h1').textContent, sec = document.querySelector('.ar-meta a').textContent;
  const el = document.createElement('div');
  el.className = 'dark'; el.id = 'og';
  el.style.cssText = 'position:fixed;inset:0;width:1200px;height:630px;z-index:99;display:grid;grid-template-columns:560px 1fr;gap:40px;align-items:center;padding:64px;';
  el.innerHTML = '<div style="align-self:stretch;display:flex;flex-direction:column;justify-content:space-between"><p style="font-size:26px;opacity:.75"></p><h1 style="font-weight:600;letter-spacing:-.035em;line-height:1.06;text-wrap:balance"></h1><p style="font-size:26px;font-weight:600">Steven Stills</p></div><div style="height:430px"></div>';
  el.querySelector('p').textContent = sec; const h = el.querySelector('h1'); h.textContent = title; h.style.fontSize = title.length > 60 ? '52px' : '62px';
  if (art) el.lastElementChild.append(art.cloneNode(true));
  document.body.append(el);
}"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    slugs = sys.argv[1:] or sorted(p.parent.name for p in (ROOT / "src/articles").glob("*/meta.ts"))
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1200, "height": 630}, reduced_motion="reduce")
        for slug in slugs:
            page.goto(f"{BASE}/{slug}")
            page.wait_for_selector(".ar-pic .art")
            page.evaluate("document.fonts.ready")
            page.evaluate(CARD)
            page.locator("#og").screenshot(path=str(OUT / f"{slug}.jpg"), type="jpeg", quality=84)
            assert (OUT / f"{slug}.jpg").stat().st_size > 5000, slug
            print(slug)
        browser.close()


if __name__ == "__main__":
    main()
