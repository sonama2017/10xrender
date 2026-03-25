"""
Active SEO Optimization Engine for Prerender

Analyzes the DOM structure and actively resolves missing SEO/AEO metadata,
injects Open Graph tags, canonical links, and creates a basic structured
data overview before the HTML is cached and shipped to search engines.
"""

from playwright.async_api import Page

async def optimize_seo_in_page(page: Page, requested_url: str):
    """
    Executes a JavaScript mutation pipeline directly in the browser context 
    to auto-fill missing SEO/AEO tags.
    """
    
    seo_script = """
    (function(targetUrl) {
        function addMeta(name, property, content) {
            let meta = document.createElement('meta');
            if (name) meta.setAttribute('name', name);
            if (property) meta.setAttribute('property', property);
            meta.setAttribute('content', content);
            document.head.appendChild(meta);
        }

        // 1. Auto-fill missing <title> based on the first h1
        let titleNode = document.querySelector('title');
        if (!titleNode || titleNode.innerText.trim() === '') {
            let h1 = document.querySelector('h1');
            if (h1 && h1.innerText.trim() !== '') {
                if (!titleNode) {
                    titleNode = document.createElement('title');
                    document.head.appendChild(titleNode);
                }
                titleNode.innerText = h1.innerText.trim();
            }
        }

        // 2. Auto-fill Meta Description based on the first substantial paragraph
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
            let pTags = Array.from(document.querySelectorAll('p')).filter(p => p.innerText.trim().length > 50);
            if (pTags.length > 0) {
                // Take first 155 chars of the first meaningful paragraph
                let descText = pTags[0].innerText.trim().substring(0, 155);
                addMeta('description', null, descText);
                metaDesc = document.querySelector('meta[name="description"]'); // Re-assign for OG use below
            }
        }

        // 3. Social Media & Link Preview Enhancements (Open Graph / Twitter Cards)
        let resolvedTitle = titleNode ? titleNode.innerText.trim() : '';
        let resolvedDesc = metaDesc ? metaDesc.getAttribute('content') : '';

        // Inject og:title
        if (!document.querySelector('meta[property="og:title"]') && resolvedTitle) {
            addMeta(null, 'og:title', resolvedTitle);
        }
        
        // Inject og:description
        if (!document.querySelector('meta[property="og:description"]') && resolvedDesc) {
            addMeta(null, 'og:description', resolvedDesc);
        }

        // Inject og:url
        if (!document.querySelector('meta[property="og:url"]')) {
            addMeta(null, 'og:url', targetUrl);
        }

        // Inject twitter:card
        if (!document.querySelector('meta[name="twitter:card"]')) {
            addMeta('twitter:card', null, 'summary');
        }

        // 4. Inject Canonical Link if missing
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            canonical.setAttribute('href', targetUrl.split('?')[0]); // strip query params
            document.head.appendChild(canonical);
        }

        // 5. Remove unnecessary scripts
        let scripts = document.querySelectorAll('script');
        scripts.forEach(script => {
            if (script.src && (script.src.includes('analytics') || script.src.includes('tracking') || script.src.includes('pixel'))) {
                script.remove();
            } else if (!script.src && script.innerHTML.length > 500) {
                // Remove large inline scripts but preserve structured data
                if (!script.type || script.type === 'text/javascript' || script.type === 'application/javascript') {
                    script.remove();
                }
            }
        });
    })('%s');
    """ % requested_url.replace("'", "\\'")

    await page.evaluate(seo_script)
