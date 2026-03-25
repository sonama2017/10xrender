"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Blocks,
  Bot,
  CheckCircle2,
  CodeXml,
  Globe,
  Gauge,
  ShieldCheck,
  Sparkles,
  Zap,
  Map,
  Smartphone,
  FileSearch,
} from "lucide-react";

import { AnimatedHero } from "@/components/landing/animated-hero";
import { TrustedBy } from "@/components/landing/trusted-by";
import { AIVisibility } from "@/components/landing/ai-visibility";
import { SocialPreviews } from "@/components/landing/social-previews";
import { LiveDemo } from "@/components/landing/live-demo";
import { Testimonials } from "@/components/landing/testimonials";
import { faqItems, marketingPlans } from "@/lib/site-content";

export default function Home() {
  return (
    <div className="pb-20">
      {/* ─── Hero ─── */}
      <AnimatedHero />

      {/* ─── Trusted By ─── */}
      <TrustedBy />

      {/* ─── Core Features Bento ─── */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Platform</p>
          <h2 className="mt-4 text-4xl font-semibold gradient-text-white md:text-5xl">
            Everything you need for rendering at scale.
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Zap, title: "Render API", body: "HTML snapshots for bots with cache headers and timing metadata.", color: "text-[#00EA64]" },
            { icon: Blocks, title: "Framework friendly", body: "React, Vue, Angular, Nuxt, Next.js, Astro, and custom proxies.", color: "text-[#8b5cf6]" },
            { icon: CodeXml, title: "Easy integration", body: "Middleware for Express, Nginx, Workers, or your CDN edge.", color: "text-[#06b6d4]" },
            { icon: CheckCircle2, title: "Operational controls", body: "Usage analytics, API keys, purge pages, and screenshots.", color: "text-[#10b981]" },
          ].map((feature) => (
            <div key={feature.title} className="group glass-premium rounded-3xl p-6 hover:border-white/[0.12] transition-all duration-500">
              <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] inline-block mb-4">
                <feature.icon className={`h-5 w-5 ${feature.color}`} />
              </div>
              <h3 className="text-lg font-medium text-white">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-white/50">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── AI Visibility ─── */}
      <AIVisibility />

      {/* ─── 10x Features Grid ─── */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="max-w-3xl mb-12">
          <p className="text-sm uppercase tracking-[0.3em] text-[#f59e0b]/80">10x Features</p>
          <h2 className="mt-4 text-4xl font-semibold gradient-text-white md:text-5xl">
            Beyond basic rendering.
          </h2>
          <p className="mt-4 text-white/45 text-base max-w-lg">
            Features that go far beyond what any other prerendering service offers.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Map, title: "Sitemap Monitor", body: "Automatically discover, parse, and monitor your XML sitemaps. Get alerts when URLs change or return errors.", color: "from-[#00EA64]/10 to-transparent" },
            { icon: FileSearch, title: "404 Checker", body: "Scan your site for broken links and problematic pages. Fix issues before crawlers find them.", color: "from-[#ef4444]/10 to-transparent" },
            { icon: Globe, title: "Geo-Optimized Rendering", body: "Render pages from multiple geographic locations. Serve region-specific content to crawlers.", color: "from-[#06b6d4]/10 to-transparent" },
            { icon: Smartphone, title: "Mobile Renders", body: "Dedicated mobile viewport rendering with device emulation for mobile-first indexing.", color: "from-[#8b5cf6]/10 to-transparent" },
            { icon: Gauge, title: "CDN Analytics", body: "Track cache hit ratios, bandwidth usage, and latency across your entire rendering fleet.", color: "from-[#10b981]/10 to-transparent" },
            { icon: ShieldCheck, title: "SEO & OG Testing", body: "Validate meta tags, structured data, and Open Graph tags before they go live.", color: "from-[#f59e0b]/10 to-transparent" },
          ].map((feature) => (
            <div key={feature.title} className={`group glass-premium rounded-2xl p-6 hover:border-white/[0.12] transition-all duration-500 relative overflow-hidden`}>
              <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl ${feature.color} blur-[40px] rounded-full -mr-10 -mt-10 opacity-50 group-hover:opacity-80 transition-opacity`} />
              <div className="relative z-10">
                <feature.icon className="h-5 w-5 text-white/60 mb-3" />
                <h3 className="text-base font-medium text-white mb-2">{feature.title}</h3>
                <p className="text-sm leading-6 text-white/45">{feature.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Social Previews ─── */}
      <SocialPreviews />

      {/* ─── Live Demo ─── */}
      <LiveDemo />

      {/* ─── Integration Section ─── */}
      <section id="integrations" className="relative border-y border-white/[0.05] bg-[#0E141E] overflow-hidden py-32">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#06b6d4]/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="mx-auto grid max-w-7xl gap-16 px-6 md:px-10 lg:grid-cols-[1fr_1.2fr] items-center relative z-10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-sm uppercase tracking-[0.3em] text-[#06b6d4]/80 mb-4 font-semibold"
            >
              Developer Experience
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl font-semibold gradient-text-white leading-tight"
            >
              Integrate in minutes.
              <br />Scale to billions.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-white/50 font-light"
            >
              Drop-in middleware for Node, Nginx, Apache, and Cloudflare. 
              Manage your environment via our robust REST API or fully-featured Dashboard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-10 grid gap-3 sm:grid-cols-2"
            >
              {[
                { icon: ShieldCheck, text: "API key rotation" },
                { icon: Map, text: "Sitemap sync APIs" },
                { icon: Globe, text: "Edge-node routing" },
                { icon: Zap, text: "Cache purge webhooks" },
              ].map((item, i) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#06b6d4]/10 border border-[#06b6d4]/20 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-[#06b6d4]" />
                  </div>
                  <span className="text-sm text-white/70">{item.text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="glass-premium rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#06b6d4]/20 to-transparent blur-[40px] rounded-full pointer-events-none" />
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-white/20" />
                  <div className="w-3 h-3 rounded-full bg-white/20" />
                  <div className="w-3 h-3 rounded-full bg-white/20" />
                </div>
                <div className="ml-4 text-xs font-mono text-white/40">express-middleware.js</div>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto text-white/70 bg-[#111625]">
                <pre>
<span className="text-pink-400">const</span> prerender <span className="text-sky-400">=</span> <span className="text-blue-300">require</span>(<span className="text-amber-300">'prerender-node'</span>);

<span className="text-white/40">// Attach the 10x Renderer to Express</span>
app.<span className="text-blue-300">use</span>(
  prerender.<span className="text-blue-300">set</span>(<span className="text-amber-300">'prerenderToken'</span>, process.env.<span className="text-white">API_KEY</span>)
          .<span className="text-blue-300">set</span>(<span className="text-amber-300">'prerenderServiceUrl'</span>, <span className="text-amber-300">'https://api.clone.com/render'</span>)
          .<span className="text-blue-300">set</span>(<span className="text-amber-300">'protocol'</span>, <span className="text-amber-300">'https'</span>)
);

<span className="text-white/40">// Forward requests implicitly for bots</span>
app.<span className="text-blue-300">get</span>(<span className="text-amber-300">'*'</span>, (req, res) <span className="text-sky-400">=&gt;</span> &#123;
  res.<span className="text-blue-300">sendFile</span>(__dirname <span className="text-sky-400">+</span> <span className="text-amber-300">'/public/index.html'</span>);
&#125;);
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <Testimonials />

      {/* ─── Pricing ─── */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Pricing</p>
            <h2 className="mt-4 text-4xl font-semibold gradient-text-white">
              Simple plans for every stage.
            </h2>
          </div>
          <Link href="/pricing" className="text-sm text-white/60 transition hover:text-white">
            View full pricing →
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {marketingPlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-[28px] p-6 transition-all duration-500 ${
                plan.featured
                  ? "border border-primary/40 bg-primary/10 glow-box-strong hover:border-primary/60"
                  : "glass-premium hover:border-white/[0.12]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                {plan.featured ? (
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-white">
                    Most popular
                  </span>
                ) : null}
              </div>
              <div className="mt-4 text-4xl font-semibold text-white">{plan.price}</div>
              <p className="mt-4 text-sm leading-6 text-white/55">{plan.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-white/70">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        <div className="glass-premium rounded-[36px] p-8 md:p-12">
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <h2 className="text-3xl font-semibold gradient-text-white md:text-4xl">
                Common questions from teams evaluating prerendering.
              </h2>
            </div>
            <div className="space-y-4">
              {faqItems.map((item) => (
                <div key={item.question} className="rounded-2xl border border-white/[0.06] bg-black/20 p-5 hover:border-white/[0.1] transition-colors">
                  <h3 className="font-medium text-white">{item.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/55">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="mx-auto max-w-6xl px-6 pt-10 md:px-10">
        <div className="relative rounded-[40px] border border-primary/20 bg-primary/10 px-8 py-14 text-center overflow-hidden">
          {/* Animated glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#00EA64]/20 via-transparent to-[#00FF73]/10 animate-gradient" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#00EA64]/15 blur-[100px] rounded-full animate-pulse-glow" />

          <div className="relative z-10">
            <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Start now</p>
            <h2 className="mt-4 text-4xl font-semibold text-white md:text-5xl">
              Ready to be discovered everywhere?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-white/65">
              Create an account, generate a key, render a live URL, and watch your SEO transform. Free to start, no credit card required.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="group relative rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-[#0E141E] transition hover:bg-white/90"
              >
                Start free today
              </Link>
              <Link
                href="/docs"
                className="rounded-full border border-white/20 bg-white/[0.04] px-8 py-3.5 text-sm font-medium text-white transition hover:bg-white/[0.08]"
              >
                Read documentation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="mx-auto max-w-7xl px-6 pt-20 pb-10 md:px-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {[
            {
              title: "Product",
              links: [
                { label: "Features", href: "/#features" },
                { label: "Pricing", href: "/pricing" },
                { label: "Dashboard", href: "/dashboard" },
                { label: "Documentation", href: "/docs" },
              ],
            },
            {
              title: "Resources",
              links: [
                { label: "Integration Guide", href: "/docs" },
                { label: "API Reference", href: "/docs" },
                { label: "Status Page", href: "#" },
                { label: "Changelog", href: "#" },
              ],
            },
            {
              title: "Company",
              links: [
                { label: "About", href: "#" },
                { label: "Blog", href: "#" },
                { label: "Careers", href: "#" },
                { label: "Contact", href: "#" },
              ],
            },
            {
              title: "Legal",
              links: [
                { label: "Privacy", href: "#" },
                { label: "Terms", href: "#" },
                { label: "GDPR", href: "#" },
                { label: "Security", href: "#" },
              ],
            },
          ].map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-medium text-white mb-4">{section.title}</h4>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/35 hover:text-white/70 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.05] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-sm text-white/25">© 2024 Prerender. All rights reserved.</span>
          <span className="text-xs text-white/15">Built with love for the open web.</span>
        </div>
      </footer>
    </div>
  );
}
