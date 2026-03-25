"""
Bot / crawler detection service.

Checks the User-Agent string against a curated list of known crawler signatures.
Also blocks private IP ranges to prevent SSRF.
"""

import ipaddress
import re
from urllib.parse import urlparse


# ── Crawler user-agent signatures ──────────────────────────────────────────────
#
# Covers all major search engines, social crawlers, monitoring bots, and AI agents.
#
_BOT_SIGNATURES: list[str] = [
    # Search engines
    "googlebot", "google-inspectiontool", "adsbot-google", "mediapartners-google",
    "bingbot", "slurp", "duckduckbot", "baiduspider", "yandexbot", "sosospider",
    "exabot", "ia_archiver", "mj12bot", "dotbot", "ahrefsbot", "semrushbot",
    "rogerbot", "linkdexbot", "blexbot", "uptimerobot", "sogou",
    # Social / preview crawlers
    "facebookexternalhit", "facebot", "twitterbot", "linkedinbot",
    "pinterestbot", "slackbot", "discordbot", "telegrambot",
    "whatsapp", "embedly", "quora", "outbrain", "w3c_validator",
    # Headless / testing
    "headlesschrome", "phantomjs", "crawler", "spider", "robot",
    "scraper", "fetch", "prerender", "rendertron",
    # Monitoring
    "pingdom", "statuspage", "newrelic", "datadog", "catchpoint",
    # AI agents
    "gptbot", "chatgpt-user", "claudebot", "anthropic-ai",
    "perplexitybot", "youbot", "cohere-ai",
    # Generic
    "bot", "crawl", "archive", "wget", "curl", "python-requests", "go-http-client",
    "libwww-perl", "jakarta", "httpclient", "java/",
]

_BOT_PATTERN: re.Pattern = re.compile(
    r"(" + "|".join(re.escape(sig) for sig in _BOT_SIGNATURES) + r")",
    re.IGNORECASE,
)

# ── Private / reserved IP ranges (SSRF protection) ─────────────────────────────
_BLOCKED_NETWORKS: list[ipaddress.IPv4Network | ipaddress.IPv6Network] = [
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("169.254.0.0/16"),   # link-local
    ipaddress.ip_network("::1/128"),           # IPv6 loopback
    ipaddress.ip_network("fc00::/7"),          # IPv6 private
    ipaddress.ip_network("0.0.0.0/8"),
]


def is_bot(user_agent: str | None) -> bool:
    """Return True if *user_agent* matches a known crawler signature."""
    if not user_agent:
        return False
    return bool(_BOT_PATTERN.search(user_agent))


def is_safe_url(url: str, max_length: int = 2048) -> tuple[bool, str]:
    """
    Validate URL is safe to render:
      - must be http/https
      - must not point to private/reserved IPs (basic check on hostname)
      - must not exceed max_length

    Returns (is_safe, reason).  reason is empty string on success.
    """
    if len(url) > max_length:
        return False, f"URL exceeds maximum length of {max_length} characters."

    try:
        parsed = urlparse(url)
    except Exception:
        return False, "Malformed URL."

    if parsed.scheme not in ("http", "https"):
        return False, "URL scheme must be http or https."

    hostname = parsed.hostname
    if not hostname:
        return False, "Missing hostname."

    # Block localhost aliases
    if hostname in ("localhost", "0.0.0.0"):
        return False, "Hostname not allowed."

    # Try to resolve to IP and check against blocked networks
    try:
        addr = ipaddress.ip_address(hostname)
        for network in _BLOCKED_NETWORKS:
            if addr in network:
                return False, f"Private/reserved IP address blocked: {hostname}"
    except ValueError:
        # It's a domain name, not a raw IP — that is fine
        pass

    return True, ""
