"use client";

import { useEffect, useState } from "react";
import { LineChart, TrendingUp, AlertCircle, Zap } from "lucide-react";
import { authApiClient } from "@/lib/api";

type AnalyticsData = {
  total_renders: number;
  cache_hits: number;
  cache_misses: number;
  errors: number;
  top_urls: Array<{ url: string; count: number }>;
  cache_hit_rate: number;
  avg_render_time_ms: number | null;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    authApiClient
      .get(`/analytics?days=${days}`)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [days]);

  const maxBarValue = data ? Math.max(data.cache_hits, data.cache_misses, data.errors, 1) : 1;

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Analytics</p>
            <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
              Usage statistics
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
              Track your rendering traffic, cache efficiency, and error rates over time.
            </p>
          </div>
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  days === d
                    ? "bg-primary/15 text-white ring-1 ring-primary/30"
                    : "border border-white/8 text-white/55 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total renders", value: data?.total_renders ?? 0, icon: LineChart, color: "text-[var(--chart-1)]" },
          { label: "Cache hit rate", value: `${data?.cache_hit_rate ?? 0}%`, icon: TrendingUp, color: "text-[var(--chart-2)]" },
          { label: "Avg render time", value: data?.avg_render_time_ms ? `${Math.round(data.avg_render_time_ms)}ms` : "—", icon: Zap, color: "text-[var(--chart-3)]" },
          { label: "Errors", value: data?.errors ?? 0, icon: AlertCircle, color: "text-[var(--chart-4)]" },
        ].map((item) => (
          <div key={item.label} className="rounded-3xl border border-white/8 bg-black/20 p-5">
            <item.icon className={`h-4 w-4 ${item.color}`} />
            <div className="mt-5 text-3xl font-semibold text-white">{loading ? "—" : item.value}</div>
            <div className="mt-2 text-sm text-white/45">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Bar chart section */}
        <div className="panel-border rounded-[28px] p-6">
          <h3 className="text-xl font-semibold text-white">Request breakdown</h3>
          <div className="mt-6 space-y-4">
            {[
              { label: "Cache hits", value: data?.cache_hits ?? 0, color: "bg-[var(--chart-1)]" },
              { label: "Cache misses", value: data?.cache_misses ?? 0, color: "bg-[var(--chart-2)]" },
              { label: "Errors", value: data?.errors ?? 0, color: "bg-[var(--chart-4)]" },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-white/55">{bar.label}</span>
                  <span className="text-white">{bar.value.toLocaleString()}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${bar.color}`}
                    style={{ width: `${(bar.value / maxBarValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top URLs */}
        <div className="panel-border rounded-[28px] p-6">
          <h3 className="text-xl font-semibold text-white">Top rendered URLs</h3>
          <div className="mt-5 space-y-3">
            {(data?.top_urls ?? []).slice(0, 8).map((item, idx) => (
              <div key={item.url} className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">{idx + 1}</span>
                  <span className="truncate text-white">{item.url}</span>
                </div>
                <span className="shrink-0 text-white/45">{item.count} renders</span>
              </div>
            ))}
            {!loading && (data?.top_urls?.length ?? 0) === 0 && (
              <div className="text-sm text-white/45">No render data yet for this period.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
