from typing import Any, Dict
from playwright.async_api import async_playwright


async def scrape_page(url: str) -> Dict[str, Any]:
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context()
        page = await context.new_page()
        await page.goto(url, wait_until="domcontentloaded")
        title = await page.title()
        html = await page.content()
        await context.close()
        await browser.close()
    return {"url": url, "title": title, "html": html}

