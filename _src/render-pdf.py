import asyncio, sys
from playwright.async_api import async_playwright
d=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page()
        await pg.route("**/*", lambda r: r.abort() if "fonts.g" in r.request.url else r.continue_())
        await pg.goto(f'file://{d}/fact-sheet.html'); await pg.wait_for_timeout(1500)
        await pg.emulate_media(media='print')
        await pg.pdf(path=f'{d}/Israel-Cheat-Sheet-Mideast-Lens.pdf', format='A4', print_background=True, prefer_css_page_size=True)
        await pg.emulate_media(media='screen')
        await pg.set_viewport_size({'width':1400,'height':900})
        pg2=await b.new_page(viewport={'width':1300,'height':900})
        await pg2.route("**/*", lambda r: r.abort() if "fonts.g" in r.request.url else r.continue_())
        await pg2.goto(f'file://{d}/index.html'); await pg2.wait_for_timeout(1000)
        await pg2.screenshot(path='/tmp/home.png')
        await b.close()
asyncio.run(main())
