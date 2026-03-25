"use client";

import { useEffect, useState } from "react";

import { authApiClient } from "@/lib/api";
import { ensureDemoWorkspace } from "@/lib/auth-session";

type BillingPlan = {
  id: string;
  name: string;
  price_label: string;
  description: string;
  request_quota_daily: number;
  cache_retention_days: number;
  features: string[];
  highlighted: boolean;
};

type BillingSummaryResponse = {
  current_plan: BillingPlan;
  available_plans: BillingPlan[];
  api_keys_active: number;
  requests_today: number;
  total_daily_limit: number;
  recommended_plan: string | null;
  portal_url: string;
};

export default function BillingPage() {
  const [summary, setSummary] = useState<BillingSummaryResponse | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [portalUrl, setPortalUrl] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      await ensureDemoWorkspace();
      const response = await authApiClient.get("/billing/summary");
      setSummary(response.data);
    })().catch(console.error);
  }, []);

  const openPortal = async () => {
    const response = await authApiClient.get("/billing/portal");
    setPortalUrl(response.data.portal_url);
  };

  const subscribe = async (planId: string) => {
    const response = await authApiClient.post("/billing/subscribe", { plan_id: planId });
    setCheckoutUrl(response.data.checkout_url);
  };

  const usagePercent = summary
    ? Math.min(100, Math.round((summary.requests_today / Math.max(summary.total_daily_limit, 1)) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Billing overview</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/8 bg-black/20 p-5">
            <div className="text-sm text-white/45">Current plan</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.current_plan.name ?? "Starter"}</div>
          </div>
          <div className="rounded-3xl border border-white/8 bg-black/20 p-5">
            <div className="text-sm text-white/45">Requests today</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.requests_today?.toLocaleString() ?? 0}</div>
          </div>
          <div className="rounded-3xl border border-white/8 bg-black/20 p-5">
            <div className="text-sm text-white/45">Active API keys</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.api_keys_active ?? 0}</div>
          </div>
        </div>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full bg-primary" style={{ width: `${usagePercent}%` }} />
        </div>
        <div className="mt-3 text-sm text-white/55">{summary?.total_daily_limit?.toLocaleString() ?? 0} daily request limit</div>
        {summary?.recommended_plan ? (
          <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-white/80">
            Recommended upgrade: <span className="font-medium">{summary.recommended_plan}</span>
          </div>
        ) : null}
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {(summary?.available_plans ?? []).map((plan) => (
          <div key={plan.id} className={`rounded-[28px] p-6 ${plan.highlighted ? "border border-primary/35 bg-primary/10" : "panel-border"}`}>
            <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
            <div className="mt-4 text-4xl font-semibold text-white">{plan.price_label}</div>
            <p className="mt-3 text-sm leading-6 text-white/55">{plan.description}</p>
            <div className="mt-4 text-sm text-white/55">
              {plan.request_quota_daily.toLocaleString()} renders/day · {plan.cache_retention_days} day cache retention
            </div>
            <ul className="mt-4 space-y-2 text-sm text-white/65">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button
              onClick={() => subscribe(plan.id)}
              disabled={plan.id === summary?.current_plan.id || plan.id === "free"}
              className="mt-6 rounded-full bg-white/[0.05] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {plan.id === summary?.current_plan.id ? "Current plan" : plan.id === "free" ? "Included" : `Select ${plan.name}`}
            </button>
          </div>
        ))}
      </section>

      <section className="panel-border rounded-[28px] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={openPortal} className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary/90">Open billing portal</button>
          {checkoutUrl ? <a href={checkoutUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/10 px-5 py-3 text-sm text-white/70 transition hover:bg-white/[0.05] hover:text-white">Open checkout link</a> : null}
          {portalUrl ? <a href={portalUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/10 px-5 py-3 text-sm text-white/70 transition hover:bg-white/[0.05] hover:text-white">Open portal link</a> : null}
        </div>
      </section>
    </div>
  );
}