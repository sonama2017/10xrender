"""Mobile-optimized rendering service.

Provides device emulation profiles for rendering pages exactly as they
appear on specific mobile devices, critical for mobile-first indexing.
"""

from typing import Any

# Standard device emulation profiles mapped closely to Playwright/Puppeteer
DEVICE_PROFILES = {
    "iphone-13": {
        "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1",
        "viewport": {"width": 390, "height": 844},
        "deviceScaleFactor": 3,
        "isMobile": True,
        "hasTouch": True
    },
    "pixel-5": {
        "userAgent": "Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.91 Mobile Safari/537.36",
        "viewport": {"width": 393, "height": 851},
        "deviceScaleFactor": 2.75,
        "isMobile": True,
        "hasTouch": True
    },
    "ipad-pro": {
        "userAgent": "Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1",
        "viewport": {"width": 1024, "height": 1366},
        "deviceScaleFactor": 2,
        "isMobile": True,
        "hasTouch": True
    },
    "generic-mobile": {
        "userAgent": "Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36",
        "viewport": {"width": 375, "height": 667},
        "deviceScaleFactor": 2,
        "isMobile": True,
        "hasTouch": True
    }
}

def get_device_profile(device_id: str) -> dict[str, Any]:
    """Retrieve the Playwright browser context configuration for a given device."""
    return DEVICE_PROFILES.get(device_id.lower(), DEVICE_PROFILES["generic-mobile"])

def is_mobile_user_agent(user_agent: str) -> bool:
    """Detect if the incoming request is from a mobile crawler like Googlebot Smartphone."""
    if not user_agent:
        return False
    ua_lower = user_agent.lower()
    return any(keyword in ua_lower for keyword in [
        "mobile", "android", "iphone", "ipad", "googlebot-smartphone"
    ])
