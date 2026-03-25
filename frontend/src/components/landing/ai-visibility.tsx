"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Bot, Brain, Globe, Search, TrendingUp, Zap } from "lucide-react";
import { useEffect, useRef } from "react";

function AnimatedBar({ width, delay, color }: { width: string; delay: number; color: string }) {
  return (
    <motion.div
      className="h-2 rounded-full"
      style={{ background: color }}
      initial={{ width: "0%" }}
      whileInView={{ width }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, delay, ease: "easeOut" }}
    />
  );
}

function PercentCounter({ target, delay = 0 }: { target: number; delay?: number }) {
  const count = useMotionValue(0);
  const ref = useRef<HTMLSpanElement>(null);
  const display = useTransform(count, (v) => Math.round(v));

  useEffect(() => {
    const timeout = setTimeout(() => {
      const controls = animate(count, target, { duration: 2, ease: "easeOut" });
      const unsub = display.on("change", (v) => {
        if (ref.current) ref.current.textContent = v + "%";
      });
      return () => { controls.stop(); unsub(); };
    }, delay * 1000);
    return () => clearTimeout(timeout);
  }, [count, display, target, delay]);

  return <span ref={ref}>0%</span>;
}

export function AIVisibility() {
  return (
    <section className="relative py-24 overflow-hidden border-t border-white/[0.05]">
      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#8b5cf6]/8 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#00EA64]/8 blur-[100px] rounded-full pointer-events-none" />

      <div className="container px-6 md:px-12 mx-auto max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Content */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-sm uppercase tracking-[0.3em] text-[#8b5cf6]/80 mb-4"
            >
              AI Search Visibility
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl font-semibold gradient-text-white mb-6 leading-tight"
            >
              100% better visibility
              <br />in AI search.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-white/50 text-[15px] leading-relaxed max-w-lg mb-8"
            >
              AI crawlers from ChatGPT, Claude, Perplexity, and others won&apos;t execute JavaScript.
              Without a rendering solution, your content is invisible to AI search.
              We convert your pages to clean HTML that every crawler can process.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: Bot, label: "ChatGPT", desc: "Full content visible" },
                { icon: Brain, label: "Claude AI", desc: "Structured data read" },
                { icon: Search, label: "Perplexity", desc: "Pages indexed" },
                { icon: Globe, label: "Google AI", desc: "Rich results enabled" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="glass-premium rounded-xl p-4 group hover:border-[#8b5cf6]/20 transition-all duration-300"
                >
                  <item.icon className="h-5 w-5 text-[#8b5cf6] mb-2" />
                  <div className="text-sm font-medium text-white">{item.label}</div>
                  <div className="text-xs text-white/40 mt-0.5">{item.desc}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right: Visual */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-premium rounded-3xl p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white">AI Search Visibility Score</h3>
                <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                  <TrendingUp className="h-4 w-4" />
                  +100%
                </div>
              </div>

              <div className="space-y-5">
                {[
                  { label: "ChatGPT", before: 12, after: 98, color: "linear-gradient(90deg, #8b5cf6, #a78bfa)" },
                  { label: "Perplexity", before: 8, after: 94, color: "linear-gradient(90deg, #00EA64, #00FF73)" },
                  { label: "Google AI", before: 22, after: 96, color: "linear-gradient(90deg, #10b981, #34d399)" },
                  { label: "Claude", before: 5, after: 92, color: "linear-gradient(90deg, #06b6d4, #22d3ee)" },
                ].map((item, i) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/70">{item.label}</span>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-white/30">Before: {item.before}%</span>
                        <span className="text-white font-medium">
                          After: <PercentCounter target={item.after} delay={0.5 + i * 0.2} />
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                      <AnimatedBar width={`${item.after}%`} delay={0.5 + i * 0.2} color={item.color} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#00EA64]" />
                  <span className="text-sm text-white/60">Avg. improvement</span>
                </div>
                <span className="text-2xl font-bold gradient-text">+100%</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
