import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { faqItems, marketingPlans } from "@/lib/site-content";

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-28 md:px-10">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Pricing</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight text-white">Pay for reliable indexing, not platform rewrites.</h1>
        <p className="mt-5 text-lg leading-8 text-white/55">Choose the plan that matches your crawl volume and operational needs. Upgrade paths are reflected inside the dashboard billing area too.</p>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {marketingPlans.map((plan) => (
          <div key={plan.id} className={`rounded-[28px] p-7 ${plan.featured ? "border border-primary/35 bg-primary/10" : "panel-border"}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-white">{plan.name}</h2>
              {plan.featured ? <span className="rounded-full bg-primary px-3 py-1 text-xs text-white">Popular</span> : null}
            </div>
            <div className="mt-5 text-4xl font-semibold text-white">{plan.price}</div>
            <p className="mt-4 text-sm leading-6 text-white/55">{plan.description}</p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-primary" /> {feature}</li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block rounded-full bg-white/[0.05] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-white/[0.08]">
              Choose {plan.name}
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {faqItems.map((item) => (
          <div key={item.question} className="panel-border rounded-3xl p-6">
            <h3 className="text-lg font-medium text-white">{item.question}</h3>
            <p className="mt-3 text-sm leading-6 text-white/55">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}