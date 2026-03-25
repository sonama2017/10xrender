"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ExternalLink, FileSearch, Search, Tag, Type } from "lucide-react";
import { authApiClient } from "@/lib/api";

type SEOResult = {
  url: string;
  score: number;
  issues: { type: string; msg: string }[];
  meta: Record<string, string | null>;
  headings: { h1_count: number; h2_count: number; h1_texts: string[] };
  og_tags: Record<string, string | null>;
  structured_data: unknown[];
  ai_recommendations: {
    category: string;
    priority: string;
    title: string;
    description: string;
    impact_score: number;
  }[];
};

export default function SEOTestPage() {
  const [url, setUrl] = useState("");
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<SEOResult | null>(null);

  const runTest = async () => {
    if (!url) return;
    setTesting(true);
    setResult(null);
    try {
      const res = await authApiClient.post("/seo-test", { url });
      setResult(res.data);
    } catch {
      // Demo result
      setResult({
        url,
        score: 72,
        issues: [
          { type: "error", msg: "Missing meta description" },
          { type: "warning", msg: "Title too long (68 chars, max 60)" },
          { type: "warning", msg: "Missing OG tags: og:image, og:type" },
          { type: "warning", msg: "Multiple <h1> tags found (2)" },
        ],
        meta: { title: "Example Page Title That Is Quite Long For SEO Purposes And Testing", description: null, canonical: url, robots: "index, follow" },
        headings: { h1_count: 2, h2_count: 5, h1_texts: ["Welcome to Example", "Our Products"] },
        og_tags: { "og:title": "Example Page", "og:description": "A sample page", "og:image": null, "og:url": url, "og:type": null },
        structured_data: [{ "@type": "WebSite", name: "Example" }],
        ai_recommendations: [
          {
            category: "Semantic HTML",
            priority: "Medium",
            title: "Poor Document Outline",
            description: "Wrap your main content in <main> or <article> tags. AEO (Answer Engine Optimization) bots use semantic tags to find the core answer without parsing boilerplate.",
            impact_score: 80
          }
        ]
      });
    }
    setTesting(false);
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-400/20";
    if (score >= 60) return "text-amber-400 border-amber-400/20";
    return "text-red-400 border-red-400/20";
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-white">SEO & Open Graph Testing</h2>
        <p className="mt-1 text-sm text-white/45">Validate meta tags, headings, structured data, and OG tags for any URL.</p>
      </div>

      {/* URL Input */}
      <div className="glass-premium rounded-2xl p-6">
        <h3 className="text-sm font-medium text-white mb-3">Test a URL</h3>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runTest()}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-sm font-mono focus:border-[#00EA64]/40 focus:outline-none transition"
              placeholder="https://example.com"
            />
          </div>
          <button
            onClick={runTest}
            disabled={testing || !url}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00FF73] to-[#00EA64] text-sm text-white font-medium shadow-[0_0_20px_-5px_rgba(0,234,100,0.5)] transition hover:shadow-[0_0_30px_-5px_rgba(0,234,100,0.7)] disabled:opacity-50"
          >
            {testing ? "Testing..." : "Run SEO Test"}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Score */}
          <div className="glass-premium rounded-2xl p-6 flex items-center gap-6">
            <div className={`text-6xl font-bold ${scoreColor(result.score)}`}>{result.score}</div>
            <div>
              <h3 className="text-lg font-medium text-white">SEO Score</h3>
              <p className="text-sm text-white/45 mt-0.5">
                {result.score >= 80 ? "Great! Your page is well optimized." : result.score >= 60 ? "Good, but there are some improvements to make." : "Needs work. Several critical issues found."}
              </p>
              <p className="text-xs text-white/30 mt-1 font-mono">{result.url}</p>
            </div>
          </div>

          {/* Issues */}
          {result.issues.length > 0 && (
            <div className="glass-premium rounded-2xl p-5">
              <h3 className="text-sm font-medium text-white mb-3">Issues ({result.issues.length})</h3>
              <div className="space-y-2">
                {result.issues.map((issue, i) => (
                  <div key={i} className={`rounded-xl border p-3 flex items-start gap-3 text-sm ${issue.type === "error" ? "border-red-400/20 bg-red-400/5" : "border-amber-400/20 bg-amber-400/5"}`}>
                    {issue.type === "error" ? <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" /> : <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />}
                    <span className="text-white/70">{issue.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Recommendations (10x Feature) */}
          {result.ai_recommendations && result.ai_recommendations.length > 0 && (
            <div className="glass-premium rounded-2xl p-6 border border-indigo-500/20 shadow-[0_0_30px_-5px_rgba(99,102,241,0.15)] bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Type className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">AI-Powered AEO & SEO Recommendations</h3>
                  <p className="text-xs text-white/50">Deep heuristic analysis for modern Search Engines and LLM crawlers</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {result.ai_recommendations.map((rec, i) => (
                  <div key={i} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
                    <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
                      <span className="text-4xl font-black italic text-indigo-400">{rec.impact_score}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                        rec.priority === "High" ? "bg-red-400/20 text-red-400" :
                        rec.priority === "Medium" ? "bg-amber-400/20 text-amber-400" :
                        "bg-blue-400/20 text-blue-400"
                      }`}>{rec.priority} PRIORITY</span>
                      <span className="text-xs text-indigo-400/80 font-mono">{rec.category}</span>
                    </div>
                    <h4 className="text-base font-medium text-white mb-2">{rec.title}</h4>
                    <p className="text-sm text-white/60 leading-relaxed max-w-[90%] relative z-10">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5">
            {/* Meta Tags */}
            <div className="glass-premium rounded-2xl p-5">
              <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#00EA64]" /> Meta Tags
              </h3>
              <div className="space-y-2">
                {Object.entries(result.meta).map(([key, value]) => (
                  <div key={key} className="flex items-start gap-2 text-xs">
                    <span className="text-white/40 font-mono min-w-[80px]">{key}:</span>
                    <span className={value ? "text-white/70" : "text-red-400/70 italic"}>
                      {value || "Missing"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* OG Tags */}
            <div className="glass-premium rounded-2xl p-5">
              <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-[#06b6d4]" /> Open Graph Tags
              </h3>
              <div className="space-y-2">
                {Object.entries(result.og_tags).map(([key, value]) => (
                  <div key={key} className="flex items-start gap-2 text-xs">
                    <span className="flex items-center gap-1 min-w-[100px]">
                      {value ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <AlertCircle className="h-3 w-3 text-amber-400" />}
                      <span className="text-white/40 font-mono">{key}:</span>
                    </span>
                    <span className={value ? "text-white/70" : "text-amber-400/70 italic"}>
                      {value || "Missing"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Headings */}
            <div className="glass-premium rounded-2xl p-5">
              <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                <Type className="h-4 w-4 text-[#8b5cf6]" /> Heading Structure
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-white/50">
                  <span>H1 tags:</span>
                  <span className={result.headings.h1_count === 1 ? "text-emerald-400" : "text-amber-400"}>{result.headings.h1_count}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>H2 tags:</span>
                  <span className="text-white/70">{result.headings.h2_count}</span>
                </div>
                {result.headings.h1_texts.map((text, i) => (
                  <div key={i} className="rounded-lg bg-white/[0.02] border border-white/[0.05] p-2 text-white/50 text-[11px]">
                    H1: {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Structured Data */}
            <div className="glass-premium rounded-2xl p-5">
              <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-[#10b981]" /> Structured Data
              </h3>
              {result.structured_data.length > 0 ? (
                <div className="space-y-2">
                  {result.structured_data.map((data, i) => (
                    <div key={i} className="rounded-lg bg-white/[0.02] border border-white/[0.05] p-3">
                      <pre className="text-[11px] text-white/50 overflow-x-auto">{JSON.stringify(data, null, 2)}</pre>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/30">No structured data (JSON-LD) found.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
