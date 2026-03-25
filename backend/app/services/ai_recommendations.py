"""AI-Powered SEO and AEO Recommendation Engine.

Uses deep heuristics (simulating an LLM or AI model in this 10x demo)
to analyze rendered pages and provide actionable recommendations for
traditional Search Engines and AI Engines (ChatGPT, Perplexity, etc).
"""

from typing import TypedDict

class AIRecommendation(TypedDict):
    category: str
    priority: str
    title: str
    description: str
    impact_score: int

def generate_seo_recommendations(html: str, url: str) -> list[AIRecommendation]:
    """Analyze HTML structure to provide advanced semantic recommendations."""
    recs: list[AIRecommendation] = []
    
    # Heuristics based on 10x SEO practices
    if "typeof=" not in html and "itemscope" not in html and "application/ld+json" not in html:
        recs.append({
            "category": "Structured Data",
            "priority": "High",
            "title": "Missing JSON-LD or Microdata",
            "description": "AI engines and modern search engines rely heavily on structured data to parse facts. Add Schema.org JSON-LD to the `<head>`.",
            "impact_score": 95
        })
        
    if "<article>" not in html and "<main>" not in html:
        recs.append({
            "category": "Semantic HTML",
            "priority": "Medium",
            "title": "Poor Document Outline",
            "description": "Wrap your main content in `<main>` or `<article>` tags. AEO (Answer Engine Optimization) bots use semantic tags to find the core answer without parsing boilerplate.",
            "impact_score": 80
        })
        
    if "summary_large_image" not in html:
        recs.append({
            "category": "Social / Open Graph",
            "priority": "Low",
            "title": "Missing Large Twitter Card",
            "description": "Consider adding `<meta name=\"twitter:card\" content=\"summary_large_image\">` to improve click-through rates on social platforms.",
            "impact_score": 60
        })
        
    # Simulate an AI heuristic check
    if len(html) > 500000:
        recs.append({
            "category": "Performance",
            "priority": "High",
            "title": "DOM Size Exceeds Optimal Threshold",
            "description": "Your rendered DOM is over 500KB. Large DOMs slow down the rendering process for Googlebot and result in partial indexing. Consider virtualization.",
            "impact_score": 90
        })

    # Always return at least one generic AI recommendation for the 10x demo
    if not recs:
        recs.append({
            "category": "AI Answer Engine Optimization",
            "priority": "Medium",
            "title": "Format for LLM Extraction",
            "description": "Consider including a tl;dr bulleted list near the top of long-form content. LLM crawlers extract bullet points more reliably than dense paragraphs.",
            "impact_score": 85
        })
    
    # Sort by impact
    return sorted(recs, key=lambda x: x["impact_score"], reverse=True)
