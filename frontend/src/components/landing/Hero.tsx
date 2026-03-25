"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export function Hero() {
    return (
        <section className="relative overflow-hidden pt-32 pb-24 md:pt-48 md:pb-32 bg-[#0E141E]">
            {/* Dark gradient blur at the top */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-20 w-full max-w-4xl h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#00EA64]/20 via-[#0E141E] to-[#0E141E] opacity-80" />

            {/* Subtle Map / Dot Matrix Pattern */}
            <div className="absolute inset-0 -z-30 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03]" />

            <div className="container px-4 md:px-8 mx-auto text-center relative z-10 flex flex-col items-center">

                {/* Pill Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.02] backdrop-blur-md px-3 py-1 text-[13px] font-medium text-white/70 mb-8"
                >
                    <span className="flex h-[6px] w-[6px] rounded-full bg-[#00EA64] mr-2 shadow-[0_0_8px_2px_rgba(0,234,100,0.6)]" />
                    <span>Instant SEO For Modern Web Apps.</span>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
                    className="text-5xl md:text-7xl font-medium tracking-tight text-white mb-6 max-w-4xl leading-[1.1]"
                >
                    Cross-framework Rendering <br /> Bridging the Worlds of <br /> JavaScript and SEO
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
                    className="mx-auto max-w-2xl text-[15px] md:text-[17px] text-white/50 mb-10 leading-relaxed font-light"
                >
                    A secure edge rendering protocol enabling seamless indexing and serving of digital assets across multiple crawlers—without the server overhead.
                </motion.p>

                {/* Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Link
                        href="/register"
                        className="w-full sm:w-auto text-[15px] px-7 py-3 rounded-full bg-gradient-to-r from-[#00FF73] to-[#00EA64] text-white font-medium hover:opacity-90 shadow-[0_0_30px_-5px_rgba(0,234,100,0.5)] transition-all duration-300"
                    >
                        Launch App
                    </Link>
                    <Link
                        href="/docs"
                        className="w-full sm:w-auto text-[15px] px-7 py-3 rounded-full bg-white/[0.05] border border-white/[0.05] hover:bg-white/[0.1] text-white font-medium backdrop-blur-md transition-colors"
                    >
                        View Documentation
                    </Link>
                </motion.div>
            </div>

            {/* Bottom fading edge */}
            <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-[#0E141E] to-transparent z-10 pointer-events-none" />
        </section>
    );
}
