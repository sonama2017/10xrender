"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export function Navbar() {
    const pathname = usePathname();

    if (pathname.startsWith("/dashboard")) {
        return null;
    }

    return (
        <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed top-0 z-50 w-full border-b border-white/[0.05] bg-[#0E141E]/80 backdrop-blur-xl"
        >
            <div className="container mx-auto flex h-16 items-center justify-between px-6 md:px-12">
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center transition-opacity hover:opacity-80">
                        <span className="text-xl font-medium tracking-tight text-white">Prerender</span>
                    </Link>
                    <nav className="hidden items-center gap-7 text-[13px] font-medium text-white/60 md:flex">
                        <Link href="/#features" className="transition-colors hover:text-white">Product</Link>
                        <Link href="/#integrations" className="transition-colors hover:text-white">Integrations</Link>
                        <Link href="/pricing" className="transition-colors hover:text-white">Pricing</Link>
                        <Link href="/docs" className="transition-colors hover:text-white">Docs</Link>
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    <Link href="/login" className="hidden text-[13px] font-medium text-white/60 transition-colors hover:text-white md:flex">
                        Log in
                    </Link>
                    <Link href="/register" className="rounded-full border border-primary/30 bg-primary px-4 py-2 text-[13px] font-medium text-white shadow-[0_0_30px_-10px_rgba(0,234,100,0.8)] transition hover:bg-primary/90">
                        Start free
                    </Link>
                </div>
            </div>
        </motion.header>
    );
}
