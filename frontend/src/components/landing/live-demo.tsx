"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ArrowRight, Bot, Check, CheckCircle2, ChevronRight, Code2, Globe, Search, ShieldAlert, Zap } from "lucide-react";

export function LiveDemo() {
  const [activeTab, setActiveTab] = useState<"without" | "with">("without");

  return (
    <section className="relative py-24 overflow-hidden border-y border-white/[0.05]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#00EA64]/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="container px-6 md:px-12 mx-auto max-w-6xl relative z-10">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm uppercase tracking-[0.3em] text-[#06b6d4]/80 mb-4 font-semibold"
          >
            The Problem
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl lg:text-6xl font-semibold gradient-text-white mb-6"
          >
            Why you need Prerender.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/50 text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-light"
          >
            Modern JavaScript frameworks (React, Vue, Angular) send empty HTML wrappers to the browser. 
            Search engine bots don't always wait for JavaScript to execute, meaning they index an empty page.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-premium rounded-[32px] p-2 overflow-hidden border border-white/10"
        >
          {/* Interactive Toggle */}
          <div className="flex items-center justify-center p-4 mb-2">
            <div className="flex items-center p-1 bg-black/40 rounded-full border border-white/10 backdrop-blur-xl">
              <button
                onClick={() => setActiveTab("without")}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeTab === "without"
                    ? "bg-white/10 text-white shadow-lg"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <ShieldAlert className={`w-4 h-4 ${activeTab === "without" ? "text-amber-400" : ""}`} />
                Without Prerender
              </button>
              <button
                onClick={() => setActiveTab("with")}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeTab === "with"
                    ? "bg-gradient-to-r from-[#00FF73] to-[#00EA64] text-white shadow-[0_0_20px_rgba(0,234,100,0.4)]"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${activeTab === "with" ? "text-white" : ""}`} />
                With 10x Renderer
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-2">
            {/* Visual Representation */}
            <div className="bg-[#111625] rounded-2xl border border-white/5 p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
              <div className="absolute top-4 left-4 flex items-center gap-2 text-xs font-medium text-white/30 uppercase tracking-widest">
                <Bot className="w-4 h-4" /> Crawler Perspective
              </div>
              
              <AnimatePresence mode="wait">
                {activeTab === "without" ? (
                  <motion.div
                    key="without"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-24 h-24 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6">
                      <Search className="w-10 h-10 text-amber-500/50" />
                    </div>
                    <h3 className="text-xl font-medium text-amber-400 mb-2">Empty Page Indexed</h3>
                    <p className="text-sm text-white/50 max-w-sm">
                      The bot only sees your initial loading state or a blank canvas. Your valuable content is invisible.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="with"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-24 h-24 rounded-full bg-[#00EA64]/10 border border-[#00EA64]/20 flex items-center justify-center mb-6 relative">
                      <div className="absolute inset-0 bg-[#00EA64]/20 blur-xl rounded-full" />
                      <Globe className="w-10 h-10 text-[#00EA64]" />
                    </div>
                    <h3 className="text-xl font-medium text-emerald-400 mb-2">Perfectly Indexed</h3>
                    <p className="text-sm text-white/50 max-w-sm">
                      The bot receives fully-rendered, cache-hit HTML instantly. Rankings improve dramatically.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Code Representation */}
            <div className="bg-[#0E141E] rounded-2xl border border-white/5 p-6 relative overflow-hidden font-mono text-xs md:text-sm shadow-inner group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
                <Code2 className="w-16 h-16 text-white" />
              </div>
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/10">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
                <span className="ml-2 text-white/40">index.html (Source Code)</span>
              </div>

              <div className="text-white/70 leading-relaxed overflow-x-auto relative z-10">
                <AnimatePresence mode="wait">
                  {activeTab === "without" ? (
                    <motion.div
                      key="without-code"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <pre>
<span className="text-blue-400">&lt;!DOCTYPE html&gt;</span>
<span className="text-blue-400">&lt;html</span> <span className="text-amber-300">lang=</span><span className="text-emerald-300">"en"</span><span className="text-blue-400">&gt;</span>
<span className="text-blue-400">  &lt;head&gt;</span>
<span className="text-blue-400">    &lt;title&gt;</span>Loading...<span className="text-blue-400">&lt;/title&gt;</span>
<span className="text-blue-400">    &lt;script</span> <span className="text-amber-300">src=</span><span className="text-emerald-300">"/bundle.js"</span><span className="text-blue-400">&gt;&lt;/script&gt;</span>
<span className="text-blue-400">  &lt;/head&gt;</span>
<span className="text-blue-400">  &lt;body&gt;</span>
    <span className="bg-red-500/20 text-red-200 border border-red-500/30 rounded px-1">&lt;!-- Bot sees nothing here --&gt;</span>
    <span className="text-blue-400">&lt;div</span> <span className="text-amber-300">id=</span><span className="text-emerald-300">"root"</span><span className="text-blue-400">&gt;&lt;/div&gt;</span>
<span className="text-blue-400">  &lt;/body&gt;</span>
<span className="text-blue-400">&lt;/html&gt;</span>
                      </pre>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="with-code"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <pre>
<span className="text-blue-400">&lt;!DOCTYPE html&gt;</span>
<span className="text-blue-400">&lt;html</span> <span className="text-amber-300">lang=</span><span className="text-emerald-300">"en"</span><span className="text-blue-400">&gt;</span>
<span className="text-blue-400">  &lt;head&gt;</span>
<span className="text-blue-400">    &lt;title&gt;</span>The Ultimate SaaS Product<span className="text-blue-400">&lt;/title&gt;</span>
<span className="text-blue-400">    &lt;meta</span> <span className="text-amber-300">name=</span><span className="text-emerald-300">"description"</span> <span className="text-amber-300">content=</span><span className="text-emerald-300">"..."</span><span className="text-blue-400">&gt;</span>
<span className="text-blue-400">    &lt;meta</span> <span className="text-amber-300">property=</span><span className="text-emerald-300">"og:image"</span> <span className="text-amber-300">content=</span><span className="text-emerald-300">"..."</span><span className="text-blue-400">&gt;</span>
<span className="text-blue-400">  &lt;/head&gt;</span>
<span className="text-blue-400">  &lt;body&gt;</span>
    <span className="text-blue-400">&lt;div</span> <span className="text-amber-300">id=</span><span className="text-emerald-300">"root"</span><span className="text-blue-400">&gt;</span>
      <span className="bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 rounded px-1">&lt;main&gt;</span>
        <span className="text-blue-400">&lt;h1&gt;</span>Welcome to the Ultimate SaaS Product<span className="text-blue-400">&lt;/h1&gt;</span>
        <span className="text-blue-400">&lt;p&gt;</span>Here is all the valuable SEO content...<span className="text-blue-400">&lt;/p&gt;</span>
        <span className="text-blue-400">&lt;ul&gt;</span>...<span className="text-blue-400">&lt;/ul&gt;</span>
      <span className="bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 rounded px-1">&lt;/main&gt;</span>
    <span className="text-blue-400">&lt;/div&gt;</span>
<span className="text-blue-400">  &lt;/body&gt;</span>
<span className="text-blue-400">&lt;/html&gt;</span>
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
