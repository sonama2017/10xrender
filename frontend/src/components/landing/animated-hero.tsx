"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Terminal, Code2, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

function CodeTerminal() {
  const [step, setStep] = useState(0);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 5);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const logs = [
    { text: "> Incoming request from Googlebot...", color: "text-white/60" },
    { text: "✓ Intercepted by Prerender Middleware", color: "text-[#06b6d4]" },
    { text: "⚡ Launching Headless Chromium instance", color: "text-amber-400" },
    { text: "⟳ Executing JavaScript and fetching API data", color: "text-white/80" },
    { text: "✨ Successfully returned 100% SEO-optimized HTML", color: "text-emerald-400" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="relative w-full max-w-[600px] mx-auto lg:mr-0 z-10"
    >
      {/* Glow effect behind terminal */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#00EA64]/30 to-[#8b5cf6]/30 blur-2xl rounded-[32px] opacity-70 animate-pulse-glow" />
      
      <div className="relative rounded-2xl border border-white/10 bg-[#111625]/90 backdrop-blur-2xl shadow-2xl overflow-hidden min-h-[400px] flex flex-col">
        {/* Terminal Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <div className="mx-auto flex items-center gap-2 text-xs font-medium text-white/40 font-mono">
            <Terminal className="w-3.5 h-3.5" />
            prerender-edge-node
          </div>
        </div>

        {/* Terminal Body */}
        <div className="p-6 font-mono text-sm leading-relaxed flex-1 flex flex-col">
          <div className="space-y-4">
            {logs.map((log, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i <= step ? 1 : 0, x: i <= step ? 0 : -10 }}
                transition={{ duration: 0.3 }}
                className={`${log.color} flex items-start gap-3`}
              >
                {i <= step && <span className="opacity-80">{log.text}</span>}
              </motion.div>
            ))}
          </div>
          
          {step === 4 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="mt-8 pt-6 border-t border-white/10"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs text-white/50 uppercase tracking-widest">
                  <Code2 className="w-4 h-4 text-[#8b5cf6]" />
                  Result payload
                </div>
                <div className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full border border-emerald-400/20">
                  200 OK • 24ms
                </div>
              </div>
              <pre className="text-xs text-white/70 overflow-x-hidden bg-black/40 p-4 rounded-xl border border-white/5 leading-loose">
<span className="text-blue-400">&lt;!DOCTYPE html&gt;</span>
<span className="text-blue-400">&lt;html&gt;</span>
  <span className="text-blue-400">&lt;head&gt;</span>
    <span className="text-blue-400">&lt;title&gt;</span><span className="text-white">Fully Rendered SPA Content</span><span className="text-blue-400">&lt;/title&gt;</span>
    <span className="text-blue-400">&lt;meta</span> <span className="text-emerald-300">name=</span><span className="text-amber-300">"description"</span> <span className="text-emerald-300">content=</span><span className="text-amber-300">"SEO Ready!"</span><span className="text-blue-400">&gt;</span>
  ...
              </pre>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function AnimatedHero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32 lg:pt-48 lg:pb-40">
      {/* Global Background Effects */}
      <div className="absolute inset-0 -z-30 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.02]" />
      <div className="absolute top-0 left-1/4 -z-20 w-full max-w-4xl h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#00EA64]/20 via-[#0E141E]/0 to-transparent opacity-80" />

      <div className="container px-6 md:px-10 mx-auto relative z-10">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-16 lg:gap-8 items-center">
          
          {/* Left Column: Copy & CTAs */}
          <div className="text-left flex flex-col items-start max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-md px-3 py-1.5 text-xs font-medium text-white/70 mb-8"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00EA64] mr-2" />
              <span>The Next-Gen SEO Renderer • 10x Faster</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="text-5xl md:text-6xl lg:text-[76px] font-semibold tracking-[-0.03em] mb-8 leading-[1.05]"
            >
              <span className="text-white drop-shadow-lg">Make your site</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FF73] via-[#00EA64] to-[#f59e0b]">
                search engine ready.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
              className="text-lg text-white/60 mb-10 leading-relaxed font-light max-w-xl"
            >
              Render your JavaScript-heavy single page application into static HTML on the fly. Ensure Google, Bing, Facebook, and AI crawlers index your content perfectly.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <Link
                href="/register"
                className="group relative flex items-center justify-center gap-2 w-full sm:w-auto text-[15px] px-8 py-3.5 rounded-full bg-white text-black font-semibold shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_60px_-10px_rgba(255,255,255,0.5)]"
              >
                Create free account
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/docs"
                className="flex items-center justify-center gap-2 w-full sm:w-auto text-[15px] px-8 py-3.5 rounded-full border border-white/10 hover:bg-white/5 text-white font-medium transition-all duration-300"
              >
                View Documentation
              </Link>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="mt-10 flex items-center gap-6 text-sm text-white/40"
            >
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#10b981]" /> No credit card required</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#10b981]" /> Cancel anytime</div>
            </motion.div>
          </div>

          {/* Right Column: Interactive Terminal */}
          <CodeTerminal />
        </div>
      </div>
    </section>
  );
}
