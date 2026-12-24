"""Photograph a page in Chrome the way a reader meets it: the whole page, then each figure once it has been scrolled to.

Run with the dev server up: uv run --with playwright scripts/shoot.py <path> [width ...] [--reduce] [--base http://localhost:5173]
Widths are 1440, 390 and 320 unless given. Saves to review/<path>/, which git ignores, and prints any console error and
anything wider than the screen. The whole-page picture misses what a figure does as it scrolls in, so look at the figures too.
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
TOP = "e => scrollTo(0, e.getBoundingClientRect().top + scrollY - Math.max(90, (innerHeight - e.offsetHeight) / 2))"


async def shoot(browser, base, path, width, out, reduce):
    page = await browser.new_page(viewport={"width": width, "height": 1000}, reduced_motion="reduce" if reduce else "no-preference")
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    await page.goto(f"{base}/{path}", wait_until="load")
    await page.evaluate("document.fonts.ready")
    await page.wait_for_timeout(2500)
    figures = page.locator(".box")
    for i in range(await figures.count()):
        await figures.nth(i).evaluate(TOP)
        await page.wait_for_timeout(1600)
        await figures.nth(i).screenshot(path=out / f"{width}-{i + 1:02d}.png")
    await page.evaluate("scrollTo(0, 0)")
    await page.screenshot(path=out / f"{width}-page.png", full_page=True)
    over = await page.evaluate("document.documentElement.scrollWidth - innerWidth")
    print(f"{width}: {await figures.count()} figures, {max(0, over)} px too wide, errors: {errors[:5] or 'none'}")
    await page.close()


async def main():
    args = sys.argv[1:]
    base = args.pop(args.index("--base") + 1) if "--base" in args else "http://localhost:5173"
    names = [a for a in args if not a.startswith("--")]
    path, widths = names[0].strip("/"), [int(w) for w in names[1:]] or [1440, 390, 320]
    out = ROOT / "review" / (path or "home")
    out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome")
        await asyncio.gather(*[shoot(browser, base, path, w, out, "--reduce" in args) for w in widths])
        await browser.close()
    print(out)


asyncio.run(main())
