import asyncio, sys, pathlib
from playwright.async_api import async_playwright
svg = pathlib.Path(sys.argv[1]).read_text(); out = sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1800, 'height': 2296}, device_scale_factor=float(sys.argv[3]) if len(sys.argv) > 3 else 1.25)
        await pg.set_content('<html><body style="margin:0">' + svg + '</body></html>'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=out, clip={'x': 0, 'y': 0, 'width': 1800, 'height': 2296})
        await b.close()
asyncio.run(main())
