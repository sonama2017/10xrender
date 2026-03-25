export const marketingPlans = [
  {
    id: "free",
    name: "Starter",
    price: "$0",
    description: "A frictionless starting point for small apps and proofs of concept.",
    features: ["1,000 renders/day", "7-day cache retention", "Screenshot API", "Community support"],
  },
  {
    id: "pro",
    name: "Growth",
    price: "$90/mo",
    description: "The default plan for production SEO, bot traffic, and cache control.",
    features: ["50,000 renders/day", "30-day cache retention", "Purge workflows", "Priority support"],
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    description: "Dedicated throughput, compliance reviews, onboarding, and SLAs.",
    features: ["500,000+ renders/day", "Custom retention", "SSO + account teams", "Priority SLA"],
  },
];

export const docsSnippets = {
  express: "app.use(async (req, res, next) => {\n  const isBot = /googlebot|bingbot|twitterbot/i.test(req.headers['user-agent'] || '')\n  if (!isBot) return next()\n\n  const html = await fetch(`${process.env.PRERENDER_URL}/api/v1/render?url=${encodeURIComponent('https://myapp.com' + req.originalUrl)}`, {\n    headers: { 'X-Prerender-Token': process.env.PRERENDER_TOKEN }\n  }).then((r) => r.text())\n\n  res.setHeader('Content-Type', 'text/html; charset=utf-8')\n  res.send(html)\n})",
  nginx: "location / {\n  if ($http_user_agent ~* \"googlebot|bingbot|facebookexternalhit\") {\n    proxy_set_header X-Prerender-Token $prerender_token;\n    proxy_pass http://localhost:8000/api/v1/render?url=$scheme://$host$request_uri;\n    break;\n  }\n\n  proxy_pass http://localhost:3000;\n}",
};

export const faqItems = [
  {
    question: "Does this replace SSR?",
    answer: "No. It gives you a bot-only rendering layer when moving fully to SSR is too expensive or too disruptive.",
  },
  {
    question: "Can I purge stale pages instantly?",
    answer: "Yes. The dashboard exposes manual purges and the API supports purge-by-URL workflows.",
  },
  {
    question: "Do screenshots use the same browser infrastructure?",
    answer: "Yes. Screenshots and HTML renders share the same Playwright rendering foundation.",
  },
];