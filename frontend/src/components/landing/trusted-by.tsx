"use client";

import { motion } from "framer-motion";

const brands = [
  "Shopify", "Zendesk", "HubSpot", "Drift", "Intercom",
  "Segment", "Algolia", "LaunchDarkly", "Amplitude", "Mixpanel",
  "Cloudflare", "Vercel", "Netlify", "Supabase", "PlanetScale",
  "Linear", "Notion", "Figma", "Stripe", "Twilio",
];

export function TrustedBy() {
  return (
    <section className="relative py-16 overflow-hidden border-t border-white/[0.05]">
      <div className="container px-6 md:px-12 mx-auto max-w-7xl relative z-10">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs uppercase tracking-[0.3em] text-white/25 mb-8"
        >
          Trusted by 100,000+ teams worldwide
        </motion.p>

        {/* Marquee container */}
        <div className="relative">
          {/* Fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#0E141E] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#0E141E] to-transparent z-10 pointer-events-none" />

          <div className="overflow-hidden">
            <div className="flex animate-marquee whitespace-nowrap">
              {/* Double the brands for seamless loop */}
              {[...brands, ...brands].map((brand, i) => (
                <div
                  key={`${brand}-${i}`}
                  className="inline-flex items-center justify-center mx-6 px-6 py-3 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-300 cursor-default"
                >
                  <span className="text-sm font-medium text-white/25 hover:text-white/50 transition-colors whitespace-nowrap">
                    {brand}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
