"use client";

import { motion } from "framer-motion";

export function HowItWorks() {
    return (
        <section className="relative py-32 bg-[#0E141E]">
            <div className="container px-6 md:px-12 mx-auto max-w-6xl text-center">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-4xl text-white font-medium mb-3"
                >
                    How does it work?
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-[13px] text-white/50 mb-16 font-light"
                >
                    Rendering without bottlenecks, across every framework.
                </motion.p>

                {/* Banner Graphic */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="relative w-full max-w-4xl mx-auto h-64 rounded-2xl border border-white/[0.08] overflow-hidden mb-20 shadow-[0_0_50px_-15px_rgba(0,234,100,0.2)]"
                >
                    {/* Glowing animated background */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#00EA64]/20 to-[#0E141E]" />

                    {/* Abstract curves resembling the Vento mockup */}
                    <svg className="absolute inset-0 w-full h-full opacity-60" preserveAspectRatio="none" viewBox="0 0 1000 300">
                        <path d="M-100,150 Q 200,300 500,100 T 1100,150" fill="none" stroke="#00FF73" strokeWidth="2" />
                        <path d="M-100,200 Q 300,0 600,250 T 1100,200" fill="none" stroke="#00EA64" strokeWidth="1" opacity="0.5" />
                        <path d="M-100,100 Q 400,350 700,50 T 1100,100" fill="none" stroke="#00FF73" strokeWidth="3" className="drop-shadow-[0_0_15px_#00EA64]" />
                    </svg>

                    {/* Floating Center Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="glass-panel px-10 py-6 rounded-xl text-center border-t border-white/20">
                            <p className="text-white/70 text-sm mb-2">Performance Optimized</p>
                            <h3 className="text-4xl text-white font-medium drop-shadow-md">Cached in 12ms</h3>
                        </div>
                    </div>
                </motion.div>

                {/* Steps */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left max-w-5xl mx-auto">
                    {[
                        { step: "Step 1", title: "Install Middleware", desc: "Integrate our lightweight SDK on your Node, Express, Nginx, or Apache servers to intercept bot traffic instantly via seamless edge protocols." },
                        { step: "Step 2", title: "Bot Detection", desc: "Our service identifies search engine crawlers dynamically. Real users get your normal SPA experience while bots are routed to our rendering layer." },
                        { step: "Step 3", title: "Serve & Index", desc: "Headless Playwright renders your javascript entirely, returning a static HTML payload to the crawler ensuring 100% indexation of your site content." }
                    ].map((s, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 + (idx * 0.1) }}
                            className="flex flex-col border-t border-white/[0.08] pt-6"
                        >
                            <span className="text-[#00EA64] text-[11px] uppercase tracking-wider mb-4 font-semibold">[ {s.step} ]</span>
                            <h4 className="text-white font-medium text-lg mb-3">{s.title}</h4>
                            <p className="text-white/40 text-[13px] leading-relaxed font-light">{s.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
