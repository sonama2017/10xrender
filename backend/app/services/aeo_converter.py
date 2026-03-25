"""
AI Engine Optimization (AEO) Converter Service.
Strips unnecessary DOM elements (navigation, footers, scripts, ads)
and converts the core content into clean Markdown optimized for LLMs.
"""
import re
from bs4 import BeautifulSoup
from markdownify import MarkdownConverter

class AEOConverter(MarkdownConverter):
    """Custom markdownify converter tailored for LLMs."""
    
    # Strip links in Markdown? Often LLMs don't need hrefs for raw training/RAG,
    # but for search visibility, hrefs might still be useful to verify sources.
    # We will keep them for now, but strip images since LLMs are mostly text.
    def convert_img(self, el, text, convert_as_inline):
        alt = el.attrs.get('alt', None) or ''
        return f"[Image: {alt}]" if alt else ""

def _remove_junk(soup: BeautifulSoup):
    """Remove standard non-content HTML elements."""
    # Tags to destroy completely
    junk_tags = ['script', 'style', 'noscript', 'iframe', 'canvas', 'svg', 'nav', 'footer', 'aside', 'header']
    for tag in soup.find_all(junk_tags):
        tag.decompose()
        
    # Remove hidden elements or standard ad blocks by class/id
    for el in soup.find_all(attrs={'class': re.compile(r'ad|banner|menu|sidebar|cookie|popup|modal|hidden', re.I)}):
        el.decompose()
    for el in soup.find_all(id=re.compile(r'ad|banner|menu|sidebar|cookie|popup|modal|hidden', re.I)):
        el.decompose()

def html_to_llm_markdown(html_content: str) -> str:
    """
    Takes a fully rendered HTML string and returns LLM-optimized Markdown.
    1. Parses HTML
    2. Strips junk (nav, footer, scripts)
    3. Finds the main content area
    4. Converts to Markdown
    """
    if not html_content:
        return ""
        
    soup = BeautifulSoup(html_content, 'html.parser')
    
    _remove_junk(soup)
    
    # Try to find the 'main' tag or 'article' tag first, as they contain the core content
    core_content = soup.find('main') or soup.find('article') or soup.body
    
    if not core_content:
        # Fallback if no body tag exists
        core_content = soup
        
    # Convert exactly the core content to markdown
    md = AEOConverter(heading_style="ATX", escape_asterisks=False, escape_underscores=False).convert_soup(core_content)
    
    # Clean up excessive newlines
    md = re.sub(r'\n{3,}', '\n\n', md).strip()
    
    return md
