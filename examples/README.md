# 🚀 Prerender SaaS Integration Middleware

To use this 10x Prerender Clone correctly, you must run "middleware" in front of your Single Page Application (React, Vue, Angular) to intercept search engine crawlers (Googlebot, Bing, etc.) and forward them to your deployed Prerender Server.

Regular users will be completely unaffected and served your traditional, fast Single Page Application!

## How it works

1. A request is made to your frontend server (Nginx, Apache, or Node.js Express).
2. The middleware checks the `User-Agent`.
3. If the user is a human, it serves the normal `index.html`.
4. If it's a crawler (e.g., `googlebot`), the middleware makes an API request to the backend Prerender SaaS URL (e.g., `http://localhost:8000/api/v1/render`).
5. The Prerender SaaS fires up Headless Chromium, runs JavaScript, injects 10x SEO/AEO optimizations, caches the HTML to Edge CDN Nodes, and returns the fully rendered HTML to the crawler.

## Examples Provided

We provide drop-in examples for the most popular web servers:

### 1. NGINX (`/nginx/prerender.conf`)
Include this inside your NGINX site block. It uses reverse proxying (`proxy_pass`) to forward bots to the Prerender service.

### 2. Apache (`/apache/.htaccess`)
Drop this `.htaccess` file into the root of your public `dist/` or `build/` folder. Ensure Apache `mod_rewrite` and `mod_proxy` are enabled.

### 3. Node.js Express (`/node/middleware.js`)
If you serve your SPA via Node.js, import this middleware and place it before your route handlers. Example usage:

```javascript
const express = require('express');
const prerenderMiddleware = require('./middleware');

const app = express();

// Use the prerender middleware
app.use(prerenderMiddleware({
    prerenderUrl: process.env.PRERENDER_URL || 'http://localhost:8000/api/v1/render',
    prerenderToken: process.env.PRERENDER_TOKEN // Your API key from the Dashboard
}));

app.use(express.static('public'));
app.get('*', (req, res) => res.sendFile('/public/index.html'));

app.listen(3000);
```

## Need Help?
Check out the `Dashboard > API Keys` section to generate your security tokens to add into these integrations!
