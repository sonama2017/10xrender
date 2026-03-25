"use client";

import { useState } from "react";
import { Bug, Bot, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authApiClient } from "@/lib/api";

type DebugResult = {
  url: string;
  final_url: string;
  status_code: number;
  render_time_ms: number;
  html_length: number;
  html_preview: string;
  screenshot_base64: string | null;
  llm_markdown: string | null;
  meta_tags: Record<string, string>;
};

export default function DebugPage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<DebugResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"html" | "markdown">("html");

  const debugRender = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await authApiClient.post("/debug/render", { url: url.trim() });
      setResult(res.data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Render failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Debug</p>
        <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
          Render debugging tool
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
          Enter a URL to see its prerender output — HTML snapshot, screenshot preview, meta tags, and timing information.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            placeholder="https://example.com/page"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && debugRender()}
            className="flex-1 rounded-2xl border border-white/8 bg-black/30 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-primary/40"
          />
          <button
            onClick={debugRender}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-white shadow-[0_0_36px_-12px_rgba(0,234,100,0.9)] transition hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bug className="h-4 w-4" />}
            {loading ? "Rendering..." : "Debug render"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-[20px] border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
          {error}
        </div>
      )}

      {result && (
        <div className="grid gap-5 xl:grid-cols-2">
          {/* Info cards */}
          <div className="space-y-5">
            <div className="panel-border rounded-[28px] p-6">
              <h3 className="text-xl font-semibold text-white">Render details</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { label: "Status code", value: result.status_code },
                  { label: "Render time", value: `${result.render_time_ms}ms` },
                  { label: "HTML size", value: `${(result.html_length / 1024).toFixed(1)} KB` },
                  { label: "Final URL", value: result.final_url },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                    <div className="text-white/45 text-xs">{item.label}</div>
                    <div className="mt-1 truncate text-sm text-white">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Meta tags */}
            {Object.keys(result.meta_tags).length > 0 && (
              <div className="panel-border rounded-[28px] p-6">
                <h3 className="text-lg font-semibold text-white">Meta tags</h3>
                <div className="mt-4 space-y-2">
                  {Object.entries(result.meta_tags).map(([key, val]) => (
                    <div key={key} className="rounded-xl border border-white/8 bg-black/20 px-4 py-2.5 text-sm">
                      <span className="text-primary">{key}</span>
                      <span className="text-white/30 mx-2">=</span>
                      <span className="text-white/70">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Preview panel */}
          <div className="space-y-5">
            {result.screenshot_base64 && (
              <div className="panel-border rounded-[28px] overflow-hidden">
                <div className="border-b border-white/8 px-6 py-4">
                  <h3 className="text-lg font-semibold text-white">Screenshot preview</h3>
                </div>
                <div className="p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`data:image/png;base64,${result.screenshot_base64}`}
                    alt="Page screenshot"
                    className="w-full rounded-2xl"
                  />
                </div>
              </div>
            )}

            <div className="panel-border rounded-[28px] overflow-hidden flex flex-col h-[500px]">
              <div className="border-b border-white/8 px-6 py-4 flex gap-6">
                <button
                  onClick={() => setActiveTab("html")}
                  className={`text-sm font-semibold transition ${activeTab === "html" ? "text-primary border-b-2 border-primary pb-[18px] mb-[-18px]" : "text-white/50 hover:text-white"}`}
                >
                  Raw HTML
                </button>
                <button
                  onClick={() => setActiveTab("markdown")}
                  className={`text-sm font-semibold transition flex items-center gap-2 ${activeTab === "markdown" ? "text-primary border-b-2 border-primary pb-[18px] mb-[-18px]" : "text-white/50 hover:text-white"}`}
                >
                  <Bot className="h-4 w-4" /> LLM Markdown
                </button>
              </div>
              <div className="flex-1 overflow-auto bg-[#111625] p-5">
                {activeTab === "html" ? (
                  <pre className="font-mono text-xs text-white/50 leading-5">
                    {result.html_preview}
                  </pre>
                ) : (
                  <pre className="font-mono text-xs text-white/70 leading-5 whitespace-pre-wrap break-words">
                    {result.llm_markdown || "No markdown generated"}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
