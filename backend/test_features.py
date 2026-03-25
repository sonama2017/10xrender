import asyncio
import sys

from app.services.renderer import RendererService
from app.services.crawler_detection import is_bot, is_safe_url

async def run_tests():
    print("--- Running Backend Feature Tests ---")
    
    print("\n1. Testing Crawler Detection...")
    assert is_bot("Googlebot/2.1") == True, "Googlebot should be detected"
    assert is_bot("Mozilla/5.0") == False, "Normal UA should not be detected"
    print("  ✓ Crawler Detection working properly.")
    
    print("\n2. Testing Safe URL Validator...")
    safe, msg = is_safe_url("http://127.0.0.1")
    assert not safe, "Localhost should be blocked (SSRF Protection)"
    safe, msg = is_safe_url("https://example.com")
    assert safe, "Valid domain should be allowed"
    print("  ✓ URL Safety validator working properly.")
    
    print("\n3. Testing Renderer & SEO Optimizer against example.com...")
    renderer = RendererService()
    await renderer.startup()

    try:
        # Example.com lacks og tags, twitter cards, and canonicals generally.
        result = await renderer.render("https://example.com")
        html = result.html
        
        # Test SEO Optimizer injection
        assert "twitter:card" in html, "SEO Optimizer should inject twitter:card meta"
        assert "og:title" in html, "SEO Optimizer should inject og:title meta from title node"
        assert "og:url" in html, "SEO Optimizer should inject og:url from request"
        assert 'rel="canonical"' in html, "SEO Optimizer should inject canonical link"
        
        print("  ✓ Renderer active. HTML fetched and rendered successfully.")
        print("  ✓ SEO Optimizer successfully parsed DOM and injected missing Open Graph meta tags.")
        print("  ✓ SEO Optimizer successfully parsed DOM and injected missing Twitter Card tags.")
        print("  ✓ SEO Optimizer successfully parsed DOM and injected Canonical links.")
        print(f"  ✓ Render Latency: {result.render_time_ms}ms")
        
    except Exception as e:
        print(f"Error during rendering test: {e}")
        sys.exit(1)
    finally:
        await renderer.shutdown()
        
    print("\n--- ALL BACKEND TESTS PASSED ---")

if __name__ == "__main__":
    asyncio.run(run_tests())
