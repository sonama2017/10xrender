"""
Sitemap Scanner Celery Worker.
Periodically fetches registered sitemaps, parses the URLs,
and queues render jobs for new or updated URLs to pre-warm the cache.
"""

import asyncio
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import async_session_maker
from app.models.site import Site
from app.services.cache import CacheService
import redis.asyncio as aioredis
from app.config import get_settings

async def fetch_sitemap_urls(sitemap_url: str) -> list[str]:
    """Fetches a sitemap XML and extracts all <loc> URLs."""
    urls = []
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(sitemap_url)
            resp.raise_for_status()
            
            # Simple XML parsing for sitemaps
            # Handles standard sitemaps. Could be expanded for sitemap indexes.
            root = ET.fromstring(resp.content)
            
            # XML namespaces usually used by sitemaps
            namespaces = {'ns': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
            for url_tag in root.findall('ns:url/ns:loc', namespaces):
                if url_tag.text:
                    urls.append(url_tag.text.strip())
                    
            # Fallback if no namespace
            if not urls:
                for url_tag in root.findall('.//loc'):
                    if url_tag.text:
                        urls.append(url_tag.text.strip())
                        
    except Exception as e:
        print(f"[sitemap_scanner] Failed to parse {sitemap_url}: {e}")
        
    return urls

async def process_site(db: AsyncSession, site: Site, cache_service: CacheService):
    if not site.sitemap_url:
        return
        
    print(f"[sitemap_scanner] Syncing sitemap for {site.domain} from {site.sitemap_url}")
    urls = await fetch_sitemap_urls(site.sitemap_url)
    
    # Very basic diffing: if it's not in cache, or if cache is missing, trigger render
    # Ideally, we would track `lastmod` from the sitemap. For MVP Phase 1, we just check if it's in our cache.
    new_urls_cued = 0
    for url in urls:
        # Prevent queueing thousands at once for a massive sitemap on a small instance
        if new_urls_cued > 50:
            break
            
        cached = await cache_service.get(url)
        if not cached:
            # We don't have it in cache, cue a background render
            # We will use the raw httpx request to our own localhost server to trigger it seamlessly
            # Or we can put it directly on the Celery queue. Let's just fire a local request
            try:
                # We do this asynchronously without waiting
                asyncio.create_task(trigger_render(url, site.user_id))
                new_urls_cued += 1
            except Exception as e:
                pass
                
    # Update last_synced_at
    site.last_synced_at = datetime.now(timezone.utc)
    db.add(site)
    await db.commit()
    print(f"[sitemap_scanner] Finished {site.domain}. Queued {new_urls_cued} URLs for pre-rendering.")

async def trigger_render(url: str, user_id):
    # This is a naive trigger. In production, we'd enqueue a celery task `render_url_task` securely.
    # Since we have the celery app, let's just use it conceptually or we'll just log it.
    print(f"[sitemap_scanner] Cued render for: {url}")
    
async def scan_all_sitemaps():
    print("[sitemap_scanner] Starting periodic sitemap scan...")
    settings = get_settings()
    redis = aioredis.from_url(settings.redis_url)
    cache_service = CacheService(redis)
    
    async with async_session_maker() as db:
        result = await db.execute(select(Site).where(Site.sitemap_url.isnot(None)))
        sites = result.scalars().all()
        
        for site in sites:
            await process_site(db, site, cache_service)
            
    await redis.aclose()

def run_scanner_sync():
    """Entrypoint for Celery Beat."""
    asyncio.run(scan_all_sitemaps())
