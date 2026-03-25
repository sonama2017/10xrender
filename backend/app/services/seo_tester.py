"""SEO & Open Graph testing service — validate meta tags and structured data."""

import re
from dataclasses import dataclass, field

# pyre-ignore[21]
import httpx

# pyre-ignore[21]
from app.services.ai_recommendations import generate_seo_recommendations


@dataclass
class SEOResult:
    url: str
    score: int = 0
    issues: list[dict] = field(default_factory=list)
    meta: dict = field(default_factory=dict)
    headings: dict = field(default_factory=dict)
    structured_data: list[dict] = field(default_factory=list)
    og_tags: dict = field(default_factory=dict)
    ai_recommendations: list[dict] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "url": self.url,
            "score": self.score,
            "issues": self.issues,
            "meta": self.meta,
            "headings": self.headings,
            "structured_data": self.structured_data,
            "og_tags": self.og_tags,
            "ai_recommendations": self.ai_recommendations,
        }


async def test_seo(url: str) -> SEOResult:
    """Comprehensive SEO test for a URL."""
    result = SEOResult(url=url)
    score: int = 100

    try:
        async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
            resp = await client.get(url)
            html = resp.text

        # ── 10x Feature AI Recommendations ──
        result.ai_recommendations = generate_seo_recommendations(html, url)

        # Title tag
        title_match = re.search(r"<title[^>]*>(.*?)</title>", html, re.DOTALL | re.IGNORECASE)
        title = title_match.group(1).strip() if title_match else None
        result.meta["title"] = title
        if not title:
            result.issues.append({"type": "error", "msg": "Missing <title> tag"})
            score -= 15
        elif len(title) > 60:
            result.issues.append({"type": "warning", "msg": f"Title too long ({len(title)} chars, max 60)"})
            score -= 5

        # Meta description
        desc_match = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', html, re.IGNORECASE)
        desc = desc_match.group(1).strip() if desc_match else None
        result.meta["description"] = desc
        if not desc:
            result.issues.append({"type": "error", "msg": "Missing meta description"})
            score -= 15
        elif len(desc) > 160:
            result.issues.append({"type": "warning", "msg": f"Meta description too long ({len(desc)} chars, max 160)"})
            score -= 5

        # Canonical
        canonical = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', html, re.IGNORECASE)
        result.meta["canonical"] = canonical.group(1) if canonical else None
        if not canonical:
            result.issues.append({"type": "warning", "msg": "Missing canonical link"})
            score -= 5

        # Headings
        h1s = list(re.findall(r"<h1[^>]*>(.*?)</h1>", html, re.DOTALL | re.IGNORECASE))
        h2s = list(re.findall(r"<h2[^>]*>(.*?)</h2>", html, re.DOTALL | re.IGNORECASE))
        
        h1_texts = []
        # pyre-ignore[16]
        for h in h1s[:5]:
            h1_texts.append(str(h).strip())
            
        result.headings = {"h1_count": len(h1s), "h2_count": len(h2s), "h1_texts": h1_texts}
        if len(h1s) == 0:
            result.issues.append({"type": "error", "msg": "No <h1> tag found"})
            score = score - 10
        elif len(h1s) > 1:
            result.issues.append({"type": "warning", "msg": f"Multiple <h1> tags found ({len(h1s)})"})
            score -= 5

        # Open Graph tags
        for tag in ["og:title", "og:description", "og:image", "og:url", "og:type"]:
            match = re.search(rf'<meta\s+property=["\']{ re.escape(tag) }["\']\s+content=["\'](.*?)["\']', html, re.IGNORECASE)
            result.og_tags[tag] = match.group(1) if match else None

        missing_og = [k for k, v in result.og_tags.items() if not v]
        if missing_og:
            result.issues.append({"type": "warning", "msg": f"Missing OG tags: {', '.join(missing_og)}"})
            deduct = len(missing_og) * 3
            # pyre-ignore[58]
            score = score - deduct

        # Structured data (JSON-LD)
        json_ld = re.findall(r'<script\s+type=["\']application/ld\+json["\']\s*>(.*?)</script>', html, re.DOTALL | re.IGNORECASE)
        import json
        for ld in json_ld:
            try:
                result.structured_data.append(json.loads(ld))
            except json.JSONDecodeError:
                result.issues.append({"type": "warning", "msg": "Invalid JSON-LD structured data"})
                # pyre-ignore[58]
                score = score - 5

        # Robots meta
        robots = re.search(r'<meta\s+name=["\']robots["\']\s+content=["\'](.*?)["\']', html, re.IGNORECASE)
        result.meta["robots"] = robots.group(1) if robots else None

        result.score = max(0, min(100, score))

    except Exception as e:
        result.issues.append({"type": "error", "msg": f"Failed to fetch URL: {str(e)}"})
        result.score = 0

    return result


async def test_og(url: str) -> dict:
    """Test Open Graph tags specifically."""
    result = await test_seo(url)
    return {
        "url": url,
        "og_tags": result.og_tags,
        "issues": [i for i in result.issues if "OG" in i.get("msg", "")],
        "has_all_tags": all(result.og_tags.values()),
    }
