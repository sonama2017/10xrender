"""Geo-location optimized rendering service.

This service intercepts requests and applies geo-specific configurations,
allowing for localized content rendering based on the user's origin IP or requested region.
"""

from typing import Optional

def get_geo_headers(ip_address: Optional[str], requested_region: Optional[str]) -> dict[str, str]:
    """
    Determine the optimal headers for geo-localized rendering.
    In a real implementation, this would use a GeoIP database.
    """
    headers = {
        "X-Prerender-Region": requested_region or "global",
    }
    
    if ip_address:
        # Mock GeoIP lookup for 10x demonstration
        if ip_address.startswith("104.") or ip_address.startswith("108."):
            headers["X-Prerender-Country"] = "US"
            headers["Accept-Language"] = "en-US,en;q=0.9"
        elif ip_address.startswith("185.") or ip_address.startswith("82."):
            headers["X-Prerender-Country"] = "EU"
            headers["Accept-Language"] = "en-GB,en;q=0.9,fr;q=0.8,de;q=0.7"
        elif ip_address.startswith("110.") or ip_address.startswith("203."):
            headers["X-Prerender-Country"] = "APAC"
            headers["Accept-Language"] = "ja,en;q=0.9,zh-CN;q=0.8"
        else:
            headers["X-Prerender-Country"] = "UNKNOWN"
            
    return headers

def inject_geo_script(html: str, country: str, region: str) -> str:
    """Inject a safe global script to inform the frontend of its rendered geo-context."""
    script = f'''
    <script>
        window.__PRERENDER_GEO__ = {{
            country: "{country}",
            region: "{region}",
            rendered_at: new Date().toISOString()
        }};
    </script>
    '''
    # Insert right after <head>
    return html.replace("<head>", f"<head>{script}", 1)
