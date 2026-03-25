"""
Playwright async rendering service.
Maintains a browser pool and renders JavaScript-heavy pages to static HTML.
"""

import asyncio
import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from playwright.async_api import (
    Browser,
    BrowserContext,
    Page,
    async_playwright,
    TimeoutError as PlaywrightTimeout,
)

from app.config import get_settings
from app.services.seo_optimizer import optimize_seo_in_page

settings = get_settings()


class RenderResult:
    def __init__(
        self,
        html: str,
        status_code: int,
        render_time_ms: int,
        final_url: str,
        headers: dict[str, str] = None,
    ) -> None:
        self.html = html
        self.status_code = status_code
        self.render_time_ms = render_time_ms
        self.final_url = final_url
        self.headers = headers or {}


class RendererService:
    """
    Manages a shared Playwright browser instance with a semaphore-bounded
    concurrency pool.  Call startup() on app start, shutdown() on app stop.
    """

    def __init__(self) -> None:
        self._playwright = None
        self._browser: Browser | None = None
        self._semaphore: asyncio.Semaphore | None = None

    async def startup(self) -> None:
        self._playwright = await async_playwright().start()
        self._browser = await self._playwright.chromium.launch(
            args=[
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--disable-software-rasterizer",
                "--single-process",
            ]
        )
        self._semaphore = asyncio.Semaphore(settings.browser_pool_size)

    async def shutdown(self) -> None:
        if self._browser:
            await self._browser.close()
        if self._playwright:
            await self._playwright.stop()

    @asynccontextmanager
    async def _page(self, device_profile: dict = None) -> AsyncGenerator[tuple[Page, BrowserContext], None]:
        """Acquire a semaphore slot and yield a fresh browser context + page."""
        assert self._semaphore and self._browser, "RendererService not started"
        
        context_kwargs = {
            "user_agent": "Mozilla/5.0 (compatible; PrerenderBot/1.0; +https://prerender.example.com)",
            "bypass_csp": True,
            "java_script_enabled": True,
            "ignore_https_errors": True,
        }
        if device_profile:
            context_kwargs.update(device_profile)
            
        async with self._semaphore:
            context: BrowserContext = await self._browser.new_context(**context_kwargs)
            page: Page = await context.new_page()
            
            # Block heavy resources to speed up rendering
            async def intercept_route(route):
                resource_type = route.request.resource_type
                if resource_type in ["image", "media", "font"]:
                    await route.abort()
                else:
                    url = route.request.url.lower()
                    if any(ext in url for ext in [".png", ".jpg", ".jpeg", ".gif", ".mp4", ".woff", ".ttf"]):
                        await route.abort()
                    else:
                        await route.continue_()

            await page.route("**/*", intercept_route)
            
            try:
                yield page, context
            finally:
                await page.close()
                await context.close()

    async def render(self, url: str, device_profile: dict = None) -> RenderResult:
        """
        Navigate to *url*, wait for network idle, return rendered HTML.
        Raises RuntimeError on timeout or navigation failure.
        """
        start = time.monotonic()
        timeout_ms = settings.render_timeout * 1_000

        async with self._page(device_profile) as (page, _ctx):
            response = None
            meta_status = None
            meta_header = None
            try:
                response = await page.goto(
                    url,
                    wait_until="networkidle",
                    timeout=timeout_ms,
                )
                
                # Check if window.prerenderReady flag exists and wait for it to be true
                await page.evaluate('''
                    async () => {
                        if (window.prerenderReady === false) {
                            return new Promise((resolve) => {
                                let attempts = 0;
                                const checkInterval = setInterval(() => {
                                    if (window.prerenderReady === true || attempts > 200) {
                                        clearInterval(checkInterval);
                                        resolve();
                                    }
                                    attempts++;
                                }, 50);
                            });
                        }
                    }
                ''')
                
                # Run the Prerender SaaS SEO Enhancement Engine
                await optimize_seo_in_page(page, url)

                # Extra wait for late-loading JS frameworks
                await page.wait_for_timeout(500)
                html = await page.content()
                
                # Extract prerender.io specific meta tags
                status_locator = page.locator('meta[name="prerender-status-code"]')
                if await status_locator.count() > 0:
                    meta_status = await status_locator.first.get_attribute("content")
                    
                header_locator = page.locator('meta[name="prerender-header"]')
                if await header_locator.count() > 0:
                    meta_header = await header_locator.first.get_attribute("content")

            except PlaywrightTimeout as exc:
                elapsed = int((time.monotonic() - start) * 1000)
                raise TimeoutError(
                    f"Render timed out after {elapsed}ms for {url!r}"
                ) from exc

        elapsed_ms = int((time.monotonic() - start) * 1000)
        status_code = response.status if response else 200
        
        # Override status code if meta tag is present
        if meta_status and meta_status.isdigit():
            status_code = int(meta_status)
            
        custom_headers = {}
        if meta_header and ":" in meta_header:
            split_header = meta_header.split(":", 1)
            if len(split_header) == 2:
                custom_headers[split_header[0].strip()] = split_header[1].strip()

        final_url = page.url if page.url else url

        return RenderResult(
            html=html,
            status_code=status_code,
            render_time_ms=elapsed_ms,
            final_url=final_url,
            headers=custom_headers,
        )

    async def screenshot(self, url: str, full_page: bool = True) -> bytes:
        """Capture a PNG screenshot of *url*."""
        timeout_ms = settings.render_timeout * 1_000
        async with self._page() as (page, _ctx):
            await page.goto(url, wait_until="networkidle", timeout=timeout_ms)
            return await page.screenshot(full_page=full_page, type="png")


# Module-level singleton — shared across the app via lifespan
renderer = RendererService()
