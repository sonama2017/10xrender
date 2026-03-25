"use client";

import { motion } from "framer-motion";
import { ExternalLink, Heart, MessageCircle, Repeat2, Share } from "lucide-react";

const platforms = [
  {
    name: "Twitter / X",
    color: "#1DA1F2",
    preview: {
      title: "Acme Store — Premium Electronics & Gadgets",
      description: "Shop the latest tech at unbeatable prices. Free shipping on orders over $50. Trusted by 2M+ customers.",
      domain: "acme-store.com",
      image: "bg-gradient-to-br from-blue-500/20 to-cyan-500/10",
    },
    engagement: { likes: "2.4K", replies: "186", retweets: "892" },
  },
  {
    name: "Facebook",
    color: "#1877F2",
    preview: {
      title: "TechFlow — Build Faster, Ship Smarter",
      description: "The developer platform that 50K+ teams trust. From CI/CD to monitoring, all in one place.",
      domain: "techflow.dev",
      image: "bg-gradient-to-br from-indigo-500/20 to-purple-500/10",
    },
    engagement: { likes: "1.8K", replies: "94", retweets: "312" },
  },
  {
    name: "LinkedIn",
    color: "#0A66C2",
    preview: {
      title: "DataPulse Analytics — Real-time Business Intelligence",
      description: "Transform raw data into actionable insights. Enterprise-grade analytics for teams of all sizes.",
      domain: "datapulse.io",
      image: "bg-gradient-to-br from-emerald-500/20 to-teal-500/10",
    },
    engagement: { likes: "956", replies: "42", retweets: "128" },
  },
];

function SocialCard({ platform, index }: { platform: typeof platforms[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      className="group glass-premium rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all duration-500"
    >
      {/* Platform header */}
      <div className="px-5 py-3 border-b border-white/[0.05] flex items-center gap-2">
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: platform.color }} />
        <span className="text-xs font-medium text-white/60">{platform.name}</span>
        <span className="ml-auto text-xs text-white/30">Preview</span>
      </div>

      {/* Link preview card */}
      <div className="p-4">
        <div className="rounded-xl border border-white/[0.06] overflow-hidden">
          {/* Preview image area */}
          <div className={`h-32 ${platform.preview.image} flex items-center justify-center`}>
            <div className="glass-panel rounded-lg px-4 py-2 flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5 text-white/60" />
              <span className="text-xs text-white/70">{platform.preview.domain}</span>
            </div>
          </div>

          {/* Preview text */}
          <div className="p-4 bg-white/[0.01]">
            <div className="text-xs text-white/30 mb-1">{platform.preview.domain}</div>
            <h4 className="text-sm font-medium text-white mb-1">{platform.preview.title}</h4>
            <p className="text-xs text-white/45 leading-relaxed">{platform.preview.description}</p>
          </div>
        </div>

        {/* Engagement mockup */}
        <div className="flex items-center gap-5 mt-4 text-white/30">
          <div className="flex items-center gap-1.5 text-xs">
            <Heart className="h-3.5 w-3.5" />
            {platform.engagement.likes}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <MessageCircle className="h-3.5 w-3.5" />
            {platform.engagement.replies}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Repeat2 className="h-3.5 w-3.5" />
            {platform.engagement.retweets}
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs">
            <Share className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function SocialPreviews() {
  return (
    <section className="relative py-24 overflow-hidden border-t border-white/[0.05]">
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-[#1DA1F2]/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="container px-6 md:px-12 mx-auto max-w-7xl relative z-10">
        <div className="max-w-3xl mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm uppercase tracking-[0.3em] text-[#06b6d4]/80 mb-4"
          >
            Social Previews
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-semibold gradient-text-white mb-4"
          >
            Beautiful link previews,
            <br />everywhere.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/45 text-base max-w-lg"
          >
            When your Open Graph tags are rendered properly, your links look professional
            on Twitter, Facebook, LinkedIn, WhatsApp, and Slack. More clicks, more traffic.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {platforms.map((p, i) => (
            <SocialCard key={p.name} platform={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
