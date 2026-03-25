"use client";

import { motion } from "framer-motion";

export function FeatureOverview() {
    return (
        <section className="relative overflow-hidden py-24 bg-[#0E141E] border-t border-white/[0.05]">
            <div className="container px-6 md:px-12 mx-auto max-w-6xl">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                    {/* Left Text */}
                    <div className="relative z-10">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7 }}
                            className="text-4xl md:text-5xl font-medium text-white mb-6 leading-tight"
                        >
                            One Rendering <br /> Layer. Every <br /> Framework.
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.1 }}
                            className="text-white/50 text-[15px] leading-relaxed max-w-md font-light"
                        >
                            Our protocol intelligently routes requests across multiple edge locations using secure, headless Chrome communication. It ensures seamless bot asset visibility, optimized capital efficiency, and full control of your infrastructure lockups—allowing users and web crawlers to access deep SEO indexing across ecosystems without manual setup.
                        </motion.p>
                    </div>

                    {/* Right Wireframe Illustration */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative h-[400px] flex items-center justify-center"
                    >
                        {/* Ambient Glow */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#00EA64]/20 blur-[100px] rounded-full pointer-events-none" />

                        {/* Wireframe SVG */}
                        <svg viewBox="0 0 200 200" className="w-[80%] h-[80%] relative z-10 drop-shadow-[0_0_20px_rgba(0,234,100,0.4)]">
                            <defs>
                                <linearGradient id="wireGlow" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#00FF73" />
                                    <stop offset="100%" stopColor="#00EA64" />
                                </linearGradient>
                            </defs>
                            <g stroke="url(#wireGlow)" strokeWidth="1.5" fill="none" strokeOpacity="0.8">
                                {/* Isometric structure lines resembling the reference design */}
                                <path d="M100 20 L160 55 L160 145 L100 180 L40 145 L40 55 Z" />
                                <path d="M100 20 L100 80 L160 55" />
                                <path d="M100 80 L40 55" />
                                <path d="M100 80 L100 180" />

                                {/* Inner geometry */}
                                <path d="M100 55 L130 72 L130 115 L100 132 L70 115 L70 72 Z" />
                                <path d="M40 90 L70 107 L70 140 L40 123 Z" />
                                <path d="M160 90 L130 107 L130 140 L160 123 Z" />
                            </g>
                        </svg>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
