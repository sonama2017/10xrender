"use client";

import { useState } from "react";
import { Bot, Loader2, FileJson, Sparkles, LayoutPanelLeft } from "lucide-react";
import { toast } from "sonner";
import { API_URL, authApiClient } from "@/lib/api";

type AeoResult = {
  markdown: string;
  renderTimeMs?: number;
  cacheStatus?: string;
  emulator: string;
};

export default function AeoDashboardPage() {
  const [url, setUrl] = useState("");
  const [emulator, setEmulator] = useState("claude");
  const [result, setResult] = useState<AeoResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Emulators that bots use
  const EMULATORS = [
    { id: "claude", name: "ClaudeBot", icon: <Sparkles className="h-4 w-4" /> },
    { id: "chatgpt", name: "ChatGPT-User", icon: <Bot className="h-4 w-4" /> },
    { id: "perplexity", name: "PerplexityBot", icon: <FileJson className="h-4 w-4" /> },
  ];

  const testAeo = async () => {
    if (!url.trim()) return;
    
    // Validate URL shape simply
    let targetUrl = url.trim();
    if (!targetUrl.startsWith("http")) {
      targetUrl = `https://${targetUrl}`;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await authApiClient.get("/render", {
        params: { url: targetUrl, format: "markdown", emulator: emulator }
      });
      
      setResult({
        markdown: res.data,
        renderTimeMs: parseInt(res.headers["x-render-time-ms"] || "0"),
        cacheStatus: res.headers["x-prerender-cache"] || "MISS",
        emulator: emulator
      });
      toast.success("AEO snapshot retrieved successfully");
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.detail || "Failed to retrieve AEO snapshot";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-primary/80">AEO Visibility</p>
        <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
          AI Engine Optimization Simulator
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
          See exactly how Large Language Models like Claude, ChatGPT, and Perplexity "read" your web pages.
          We automatically strip navigation, footers, and noise to optimize RAG ingestion.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-12 bg-black/20 p-4 rounded-3xl border border-white/5">
          <div className="col-span-12 lg:col-span-7">
            <label className="mb-2 block text-xs font-semibold uppercase text-white/40">Target URL</label>
            <input
              type="text"
              placeholder="https://example.com/blog/article"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-2xl border border-white/8 bg-black/30 px-5 py-4 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-primary/40"
              onKeyDown={(e) => e.key === "Enter" && testAeo()}
            />
          </div>
          <div className="col-span-12 md:col-span-8 lg:col-span-3">
             <label className="mb-2 block text-xs font-semibold uppercase text-white/40">Simulate Bot</label>
             <select 
               value={emulator} 
               onChange={(e) => setEmulator(e.target.value)}
               className="w-full rounded-2xl border border-white/8 bg-black/30 px-5 py-4 text-sm text-white outline-none focus:ring-1 focus:ring-primary/40 appearance-none"
             >
               {EMULATORS.map(bot => (
                 <option key={bot.id} value={bot.id}>{bot.name}</option>
               ))}
             </select>
          </div>
          <div className="col-span-12 md:col-span-4 lg:col-span-2 flex items-end">
            <button
              onClick={testAeo}
              disabled={loading}
              className="flex w-full items-center justify-center h-[54px] rounded-2xl bg-primary px-5 text-sm font-medium text-white shadow-[0_0_36px_-12px_rgba(0,234,100,0.9)] transition hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Test URL"}
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="mt-4 text-sm text-white/55">Scraping site, stripping DOM, converting to Markdown...</p>
        </div>
      )}

      {result && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
             <div className="panel-border p-6 rounded-[28px]">
                <h3 className="text-sm font-medium text-white mb-4 uppercase tracking-widest text-primary/80">Analysis</h3>
                
                <div className="space-y-4 text-sm">
                  <div>
                    <span className="text-white/40 block text-xs mb-1">Detected Formats</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-green-500/10 text-green-400 font-medium">
                      LLM-Optimized Markdown
                    </span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-xs mb-1">DOM Elements Stripped</span>
                    <span className="text-white font-medium flex items-center gap-2">
                       &lt;nav&gt;, &lt;footer&gt;, &lt;script&gt;
                    </span>
                  </div>
                  <div className="pt-4 border-t border-white/5">
                    <span className="text-white/40 block text-xs mb-1">Processing Time</span>
                    <span className="text-white font-medium">{result.renderTimeMs}ms</span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-xs mb-1">Cache Status</span>
                    <span className={`font-medium ${result.cacheStatus === 'HIT' ? 'text-green-400' : 'text-amber-400'}`}>
                      {result.cacheStatus}
                    </span>
                  </div>
                </div>
             </div>
             
             <div className="panel-border p-6 rounded-[28px] bg-primary/5">
               <h3 className="text-sm font-medium text-white flex items-center gap-2">
                 <Sparkles className="h-4 w-4 text-primary" />
                 Ready for RAG
               </h3>
               <p className="text-xs text-white/55 mt-2 leading-relaxed">
                 This text is highly optimized for semantic search and LLM contextual ingestion. Tokens are minimized by removing boilerplate site chroming.
               </p>
             </div>
          </div>
          
          <div className="lg:col-span-3 panel-border rounded-[28px] overflow-hidden flex flex-col">
            <div className="bg-black/40 border-b border-white/5 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <LayoutPanelLeft className="h-4 w-4" />
                Raw Markdown Output
              </div>
              <div className="text-xs text-white/40 font-mono">
                {result.markdown.length.toLocaleString()} characters
              </div>
            </div>
            <div className="p-6 overflow-auto max-h-[700px] bg-[#111625]">
              <pre className="text-sm text-white/75 font-mono whitespace-pre-wrap break-words leading-relaxed">
                {result.markdown}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
