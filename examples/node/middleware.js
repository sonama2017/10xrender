/**
 * Prerender SaaS Node.js Middleware
 * 
 * Drop-in replacement for `prerender-node`. 
 * Used to intercept requests from bots and forward them to your Prerender SaaS deployment.
 */

const url = require('url');

const DEFAULT_BOT_USER_AGENTS = [
    'googlebot', 'yahoo', 'bingbot', 'baiduspider',
    'facebookexternalhit', 'twitterbot', 'rogerbot',
    'linkedinbot', 'embedly', 'quora link preview',
    'showyoubot', 'outbrain', 'pinterest', 'slackbot',
    'vkShare', 'W3C_Validator'
];

module.exports = function (options = {}) {
    // Defaults
    const prerenderToken = options.prerenderToken || process.env.PRERENDER_TOKEN;
    const prerenderUrl = options.prerenderUrl || process.env.PRERENDER_URL || 'http://localhost:8000/api/v1/render';
    const crawlerUserAgents = options.crawlerUserAgents || DEFAULT_BOT_USER_AGENTS;

    return function prerenderMiddleware(req, res, next) {
        if (!shouldShowPrerenderedPage(req, crawlerUserAgents)) {
            return next();
        }

        const targetUrl = buildApiUrl(req, prerenderUrl);

        // Make the HTTP request to the Prerender SaaS
        const fetch = require('node-fetch'); // assuming node-fetch is available
        const headers = {
            'User-Agent': req.headers['user-agent']
        };

        if (prerenderToken) {
            headers['Authorization'] = `Bearer ${prerenderToken}`;
        }

        fetch(targetUrl, { headers })
            .then(response => {
                const status = response.status || 200;
                const contentType = response.headers.get('content-type') || 'text/html';

                res.status(status);
                res.type(contentType);

                // Pass through specific headers
                if (response.headers.get('X-Prerender-Cache')) {
                    res.setHeader('X-Prerender-Cache', response.headers.get('X-Prerender-Cache'));
                }

                return response.text();
            })
            .then(html => {
                res.send(html);
            })
            .catch(error => {
                console.error('[prerender-middleware] Error fetching from backend', error);
                // On failure, fall back to normal SPA routing
                return next();
            });
    };
};

function shouldShowPrerenderedPage(req, userAgents) {
    const userAgent = req.headers['user-agent'];
    const bufferAgent = req.headers['x-bufferbot'];

    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    if (req.query && req.query.hasOwnProperty('_escaped_fragment_')) return true;

    if (!userAgent) return false;
    const lowerUserAgent = userAgent.toLowerCase();

    // Check extensions
    const parsedUrl = url.parse(req.url);
    const hasExtension = parsedUrl.pathname && parsedUrl.pathname.match(/\.[a-zA-Z0-9]{2,4}$/);
    if (hasExtension) return false;

    // Check bots
    if (bufferAgent) return true;
    for (let i = 0; i < userAgents.length; i++) {
        if (lowerUserAgent.indexOf(userAgents[i].toLowerCase()) !== -1) {
            return true;
        }
    }

    return false;
}

function buildApiUrl(req, prerenderUrl) {
    const protocol = req.connection.encrypted ? 'https' : 'http';
    const host = req.headers.host;
    const fullUrl = `${protocol}://${host}${req.url}`;

    return `${prerenderUrl}?url=${encodeURIComponent(fullUrl)}`;
}
