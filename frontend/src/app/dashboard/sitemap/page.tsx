"use client";

import { useEffect, useState } from "react";
import { Map, RefreshCw, Plus, Trash2, ExternalLink, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { authApiClient } from "@/lib/api";

type SitemapEntry = {
  id: string;
  site_id: string;
  url: string;
  total_urls: number;
  reload_interval: string;
  status: string;
  last_checked_at: string | null;
  created_at: string;
};

export default function SitemapPage() {
  const [sitemaps, setSitemaps] = useState<SitemapEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState<string | null>(null);

  useEffect(() => {
    loadSitemaps();
  }, []);

  const loadSitemaps = async () => {
    try {
      setLoading(true);
      const res = await authApiClient.get("/sitemaps");
      setSitemaps(res.data);
    } catch {
      // Demo mode - show sample data
      setSitemaps([
        { id: "1", site_id: "1", url: "https://example.com/sitemap.xml", total_urls: 247, reload_interval: "weekly", status: "active", last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: "2", site_id: "1", url: "https://example.com/sitemap-products.xml", total_urls: 1832, reload_interval: "daily", status: "active", last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: "3", site_id: "2", url: "https://blog.example.com/sitemap.xml", total_urls: 56, reload_interval: "weekly", status: "pending", last_checked_at: null, created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const refreshSitemap = async (id: string) => {
    setRefreshing(id);
    try {
      await authApiClient.post(`/sitemaps/${id}/refresh`);
      await loadSitemaps();
    } catch {
      // Update locally for demo
      setSitemaps(prev => prev.map(s => s.id === id ? { ...s, status: "active", last_checked_at: new Date().toISOString() } : s));
    }
    setRefreshing(null);
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
      case "error": return "text-red-400 bg-red-400/10 border-red-400/20";
      default: return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle2 className="h-3.5 w-3.5" />;
      case "error": return <AlertCircle className="h-3.5 w-3.5" />;
      default: return <Clock className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Sitemap Monitor</h2>
          <p className="mt-1 text-sm text-white/45">Track and monitor your XML sitemaps. Detect URL changes and errors automatically.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00FF73] to-[#00EA64] px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_-5px_rgba(0,234,100,0.5)] transition hover:shadow-[0_0_30px_-5px_rgba(0,234,100,0.7)]">
          <Plus className="h-4 w-4" />
          Add Sitemap
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Sitemaps", value: sitemaps.length, icon: Map },
          { label: "Total URLs", value: sitemaps.reduce((a, s) => a + s.total_urls, 0).toLocaleString(), icon: ExternalLink },
          { label: "Active", value: sitemaps.filter(s => s.status === "active").length, icon: CheckCircle2 },
          { label: "Errors", value: sitemaps.filter(s => s.status === "error").length, icon: AlertCircle },
        ].map(stat => (
          <div key={stat.label} className="glass-premium rounded-2xl p-4">
            <stat.icon className="h-4 w-4 text-white/40 mb-2" />
            <div className="text-2xl font-semibold text-white">{stat.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Sitemap list */}
      <div className="space-y-3">
        {sitemaps.map(sitemap => (
          <div key={sitemap.id} className="glass-premium rounded-2xl p-5 hover:border-white/[0.12] transition-all duration-300">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Map className="h-4 w-4 text-[#00EA64] shrink-0" />
                  <span className="font-mono text-sm text-white truncate">{sitemap.url}</span>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusColor(sitemap.status)}`}>
                    {statusIcon(sitemap.status)}
                    {sitemap.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-white/40">
                  <span>{sitemap.total_urls} URLs</span>
                  <span>Reload: {sitemap.reload_interval}</span>
                  {sitemap.last_checked_at && (
                    <span>Last checked: {new Date(sitemap.last_checked_at).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => refreshSitemap(sitemap.id)}
                  disabled={refreshing === sitemap.id}
                  className="rounded-lg p-2 text-white/40 hover:text-white hover:bg-white/[0.05] transition disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing === sitemap.id ? 'animate-spin' : ''}`} />
                </button>
                <button className="rounded-lg p-2 text-white/40 hover:text-red-400 hover:bg-red-400/5 transition">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {!loading && sitemaps.length === 0 && (
          <div className="text-center py-12 text-white/30 text-sm">No sitemaps added yet. Click &quot;Add Sitemap&quot; to get started.</div>
        )}
      </div>
    </div>
  );
}
