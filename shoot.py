#!/usr/bin/env python3
"""Serve LAKEDEBT, take the 4 ?shot= screenshots, smoke a full catch loop."""
import functools, http.server, threading
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/makefun/fishing-20261213-work/repo"
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8951), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
shots = [("1-cover.jpg", "cover"), ("2-fight.jpg", "fight"),
         ("3-shop.jpg", "shop"), ("4-night.jpg", "night")]
errors = []
with sync_playwright() as pw:
    exe = "/home/hatch/.cache/puppeteer/chrome-headless-shell/linux-157.0.8103.78/chrome-headless-shell-linux64/chrome-headless-shell"
    browser = pw.chromium.launch(executable_path=exe, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    for name, shot in shots:
        page.goto(f"http://127.0.0.1:8951/game/index.html?shot={shot}")
        page.wait_for_timeout(800)
        page.screenshot(path=f"{ROOT}/screenshots/{name}", type="jpeg", quality=82)
        print("shot", name)
    # smoke: title -> cast -> wait -> bite -> hook -> fight ticks -> keep path
    page.goto("http://127.0.0.1:8951/game/index.html")
    page.wait_for_timeout(500)
    result = page.evaluate("""async () => {
      const m = window.__lakedebt, G = m.G;
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      m.resetGame();
      const before = {screen: G.screen, coins: G.coins, debt: G.debt, bait: G.baitStock[0]};
      m.beginCast(); G.castPower = 72; m.releaseCast();
      const cast = {screen: G.screen, dist: G.castDist, depth: G.depthM};
      G.biteT = 0.01; await sleep(120);
      const bite = G.screen;
      m.hookFish();
      const hooked = {screen: G.screen, fish: G.fish && G.fish.species.name, kg: G.fish && G.fish.kg};
      // force a quick land, then keep: debt must rise, coins must rise
      G.fish.stamina = 0.01; G.fish.dist = 1.0; await sleep(160);
      const landed = {screen: G.screen, value: G.fish && G.fish.value};
      m.keepFish();
      const kept = {screen: G.screen, coins: G.coins, debt: G.debt, catches: G.catchCount, log: G.catches.length};
      return {before, cast, bite, hooked, landed, kept};
    }""")
    print("smoke", result)
    browser.close()
print("console errors:", errors)
srv.shutdown()
