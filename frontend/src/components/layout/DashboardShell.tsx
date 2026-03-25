"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Bug,
  Camera,
  ClipboardList,
  CreditCard,
  FileSearch,
  Globe,
  KeyRound,
  LineChart,
  Map,
  MapPin,
  Menu,
  Search,
  Settings,
  Shield,
  Sparkles,
  Bot,
  Trash2,
  Users,
  X,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: BarChart3 },
  { href: "/dashboard/api-keys", label: "API keys", icon: KeyRound },
  { href: "/dashboard/sites", label: "Sites", icon: Globe },
  { href: "/dashboard/aeo", label: "AEO Visibility", icon: Bot },
  { href: "/dashboard/render", label: "Render tester", icon: Sparkles },
  { href: "/dashboard/debug", label: "Debug render", icon: Bug },
  { href: "/dashboard/analytics", label: "Analytics", icon: LineChart },
  { href: "/dashboard/cache", label: "Cache", icon: Trash2 },
  { href: "/dashboard/screenshots", label: "Screenshots", icon: Camera },
  // ── 10x Features ──
  { href: "/dashboard/sitemap", label: "Sitemap Monitor", icon: Map },
  { href: "/dashboard/errors", label: "Error Checker", icon: AlertTriangle },
  { href: "/dashboard/seo-test", label: "SEO Testing", icon: Search },
  { href: "/dashboard/geo", label: "Geo Analytics", icon: MapPin },
  { href: "/dashboard/team", label: "Team", icon: Users },
  { href: "/dashboard/audit", label: "Audit Log", icon: ClipboardList },
  // ── System ──
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/admin", label: "Admin", icon: Shield },
];

function SidebarContent({ pathname }: { pathname: string }) {
  return (
    <>
      <div className="border-b border-white/8 px-6 py-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-white">
          Prerender
        </Link>
        <p className="mt-2 text-sm text-white/45">Bot rendering, screenshots, cache control, and billing in one workspace.</p>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-5">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                active
                  ? "bg-primary/15 text-white ring-1 ring-primary/30"
                  : "text-white/55 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/8 px-4 py-5 text-sm text-white/55">
        <Link href="/docs" className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-white/[0.04] hover:text-white">
          <BookOpen className="h-4 w-4" /> Docs
        </Link>
        <Link href="/pricing" className="rounded-xl px-3 py-2 hover:bg-white/[0.04] hover:text-white">
          View plans
        </Link>
      </div>
    </>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile sidebar open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[#0E141E] noise-bg relative overflow-hidden">
      {/* Ambient background glows for the dashboard */}
      <div className="fixed top-0 left-0 w-[800px] h-[800px] bg-[#00EA64]/5 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-[#8b5cf6]/5 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="mx-auto flex min-h-screen max-w-[1600px] relative z-10 p-0 md:p-4 lg:p-6 gap-6">
        {/* Desktop sidebar - Floating Glass Panel */}
        <aside className="hidden w-[280px] shrink-0 glass-premium rounded-3xl border border-white/[0.08] lg:flex lg:flex-col overflow-hidden h-[calc(100vh-48px)] sticky top-6">
          <SidebarContent pathname={pathname} />
        </aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md lg:hidden"
                onClick={() => setMobileOpen(false)}
              />

              {/* Slide-out drawer */}
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 320 }}
                className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/8 bg-background lg:hidden"
              >
                {/* Close button */}
                <button
                  onClick={() => setMobileOpen(false)}
                  className="absolute right-3 top-5 rounded-lg p-2 text-white/45 transition hover:bg-white/[0.06] hover:text-white"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent pathname={pathname} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="flex min-h-[calc(100vh-48px)] flex-1 flex-col glass-premium rounded-none md:rounded-3xl border-0 md:border border-white/[0.08] overflow-hidden relative z-10">
          <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-black/20 backdrop-blur-xl">
            <div className="flex items-center justify-between px-6 py-5 md:px-8">
              <div className="flex items-center gap-4">
                {/* Mobile hamburger */}
                <button
                  onClick={() => setMobileOpen(true)}
                  className="rounded-lg p-2 text-white/55 transition hover:bg-white/[0.08] hover:text-white lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#00EA64] font-semibold mb-0.5">Workspace</p>
                  <h1 className="text-lg font-medium text-white shadow-sm">Application Dashboard</h1>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs font-medium text-white/50 backdrop-blur-md">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                  Rendering Engine Online
                </div>
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#00FF73] to-[#00EA64] flex items-center justify-center text-white text-sm font-semibold shadow-[0_0_15px_-3px_rgba(0,234,100,0.5)]">
                  JS
                </div>
              </div>
            </div>
          </header>

          <motion.main
            key={pathname}
            initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex-1 overflow-x-hidden overflow-y-auto bg-white/[0.01]"
          >
            <div className="p-6 md:p-8">
              {children}
            </div>
          </motion.main>
        </div>
      </div>
    </div>
  );
}