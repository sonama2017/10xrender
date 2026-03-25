"use client";

import { motion } from "framer-motion";
import { Search, Code, Globe, Database } from "lucide-react";

const features = [
    {
        title: "Boost SEO",
        desc: "Ensure Google, Bing, and social crawlers see your fully rendered SPAs.",
        icon: Search,
        highlight: "bg-[#00EA64]/20",
    },
    {
        title: "Developer Friendly",
        desc: "Easy to install middleware for Express, Nginx, Apache, and more.",
        icon: Code,
        highlight: "bg-[#00EA64]/10",
    },
    {
        title: "Global Edge Network",
        desc: "Cached payload delivery worldwide for under 50ms crawler response.",
        icon: Globe,
        highlight: "bg-[#00EA64]/10",
    },
    {
        title: "Enhanced Caching",
        desc: "Redis-backed persistent caching with configurable TTLs.",
        icon: Database,
        highlight: "bg-[#00EA64]/20",
    }
];

export function BentoGrid() {
    return (
        <section className="py-24 bg-[#0E141E]">
            <div className="container px-6 md:px-12 mx-auto max-w-6xl">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-4xl text-white font-medium mb-3"
                    >
                        Designed for modern web
                    </motion.h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="group relative flex flex-col justify-between p-8 rounded-2xl bg-white/[0.02] border border-white/[0.05] overflow-hidden hover:bg-white/[0.04] transition-colors min-h-[220px]"
                        >
                            {/* Inner Glow */}
                            <div className={`absolute top-0 right-0 w-32 h-32 ${feature.highlight} blur-[60px] -mr-10 -mt-10 rounded-full transition-opacity group-hover:opacity-100 opacity-50`} />

                            <div className="relative z-10">
                                <h3 className="text-white font-medium text-lg mb-2">{feature.title}</h3>
                                <p className="text-white/50 text-[13px] leading-relaxed max-w-[80%] font-light">
                                    {feature.desc}
                                </p>
                            </div>

                            <div className="relative z-10 mt-8 self-start">
                                <div className="p-3 rounded-xl bg-white/[0.05] border border-white/[0.1] shadow-inner">
                                    <feature.icon className="h-5 w-5 text-[#00EA64]" />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
