"use client";

import { useEffect, useState } from "react";
import { Activity, CreditCard, KeyRound, Sparkles } from "lucide-react";

import { authApiClient } from "@/lib/api";
import { ensureDemoWorkspace } from "@/lib/auth-session";
import { Skeleton } from "@/components/ui/Skeleton";

type DashboardOverviewResponse = {
  account: {
    email: string;
    plan: string;
    created_at: string;
  };
  usage: {
    total_requests: number;
    cache_hits: number;
    cache_misses: number;
    errors: number;
    cache_hit_rate: number;
    avg_render_time_ms: number | null;
    active_keys: number;
  };
  api_keys: Array<{
    id: string;
    name: string;
    is_active: boolean;
    daily_limit: number;
    requests_today: number;
    created_at: string;
  }>;
  recent_renders: Array<{
    id: string;
    url: string;
    status: "hit" | "miss" | "error";
    cached: boolean;
    render_time_ms: number | null;
    created_at: string;
    key_name: string;
  }>;
};

type BillingSummaryResponse = {
  current_plan: {
    id: string;
    name: string;
    price_label: string;
  };
  api_keys_active: number;
  requests_today: number;
  total_daily_limit: number;
  recommended_plan: string | null;
  portal_url: string;
};

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverviewResponse | null>(null);
  const [billing, setBilling] = useState<BillingSummaryResponse | null>(null);
  const [rawApiKey, setRawApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const demo = await ensureDemoWorkspace();
        const [overviewResponse, billingResponse] = await Promise.all([
          authApiClient.get("/dashboard/overview"),
          authApiClient.get("/billing/summary"),
        ]);

        if (!active) return;
        setRawApiKey(demo.rawApiKey);
        setOverview(overviewResponse.data);
        setBilling(billingResponse.data);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const usagePercent = billing
    ? Math.min(100, Math.round((billing.requests_today / Math.max(billing.total_daily_limit, 1)) * 100))
    : 0;

  return (
    <div className="space-y-8">
      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel-border rounded-[32px] p-6 md:p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Overview</p>
          <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">Monitor render traffic, key usage, and billing from one view.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">The dashboard is wired into live backend endpoints for usage summaries, API keys, cache history, screenshots, and plan data.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Requests today", value: billing?.requests_today ?? 0, icon: Activity },
              { label: "Active keys", value: overview?.usage.active_keys ?? 0, icon: KeyRound },
              { label: "Current plan", value: billing?.current_plan.name ?? "Starter", icon: CreditCard },
              { label: "Cache hit rate", value: `${overview?.usage.cache_hit_rate ?? 0}%`, icon: Sparkles },
            ].map((item) => (
              <div key={item.label} className="rounded-3xl border border-white/8 bg-black/20 p-5">
                <item.icon className="h-4 w-4 text-primary" />
                <div className="mt-5 text-3xl font-semibold text-white">{loading ? <Skeleton className="h-9 w-20" /> : item.value}</div>
                <div className="mt-2 text-sm text-white/45">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-border rounded-[32px] p-6 md:p-8">
          <h3 className="text-lg font-semibold text-white">Quick start token</h3>
          <p className="mt-3 text-sm leading-6 text-white/55">Use this locally generated token with the render, screenshot, and purge endpoints.</p>
          <div className="mt-5 rounded-3xl border border-white/8 bg-black/30 p-4 font-mono text-sm text-white/75">
            {rawApiKey ?? "Generating demo key..."}
          </div>
          <div className="mt-5 rounded-3xl border border-white/8 bg-black/20 p-4 text-sm text-white/60">
            <div className="text-white/45">Suggested header</div>
            <div className="mt-2 font-mono text-xs text-white/75">X-Prerender-Token: {rawApiKey ?? "pre_..."}</div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <div className="panel-border rounded-[28px] p-6">
          <h3 className="text-xl font-semibold text-white">Recent activity</h3>
          <div className="mt-5 space-y-3">
            {(overview?.recent_renders ?? []).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <div className="truncate text-white">{item.url}</div>
                  <div className="mt-1 text-white/45">
                    {item.key_name} · {new Date(item.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.render_time_ms ? <div className="text-xs text-white/40">{item.render_time_ms}ms</div> : null}
                  <div className="rounded-full border border-white/10 px-3 py-1 text-white/60">{item.status.toUpperCase()}</div>
                </div>
              </div>
            ))}
            {!loading && (overview?.recent_renders.length ?? 0) === 0 ? <div className="text-sm text-white/45">No recent requests yet.</div> : null}
          </div>
        </div>

        <div className="space-y-5">
          <div className="panel-border rounded-[28px] p-6">
            <h3 className="text-xl font-semibold text-white">Daily request allowance</h3>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-primary" style={{ width: `${usagePercent}%` }} />
            </div>
            <div className="mt-4 flex justify-between text-sm text-white/55">
              <span>{billing?.requests_today?.toLocaleString() ?? 0} used</span>
              <span>{billing?.total_daily_limit?.toLocaleString() ?? 0} limit</span>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-white/55 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Total requests: <span className="text-white">{overview?.usage.total_requests ?? 0}</span></div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Cache misses: <span className="text-white">{overview?.usage.cache_misses ?? 0}</span></div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Errors: <span className="text-white">{overview?.usage.errors ?? 0}</span></div>
            </div>
          </div>

          <div className="panel-border rounded-[28px] p-6">
            <h3 className="text-xl font-semibold text-white">API key usage</h3>
            <div className="mt-4 space-y-3">
              {(overview?.api_keys ?? []).map((key) => (
                <div key={key.id} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-white">{key.name}</div>
                    <div className="text-sm text-white/45">{key.requests_today} / {key.daily_limit}</div>
                  </div>
                </div>
              ))}
              {!loading && (overview?.api_keys.length ?? 0) === 0 ? <div className="text-sm text-white/45">No API keys found.</div> : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
