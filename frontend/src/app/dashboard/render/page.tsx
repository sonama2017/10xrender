"use client";

import { useEffect, useState } from "react";

import { API_URL } from "@/lib/api";
import { clearStoredRawApiKey, ensureDemoWorkspace } from "@/lib/auth-session";

type RenderResult = {
  status: number;
  cache: string | null;
  duration: number;
  html: string;
};

export default function RenderPage() {
  const [url, setUrl] = useState("https://example.com");
  const [rawApiKey, setRawApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RenderResult | null>(null);

  useEffect(() => {
    ensureDemoWorkspace().then(({ rawApiKey }) => setRawApiKey(rawApiKey)).catch(console.error);
  }, []);

  const executeRender = async (token: string) => {
    const started = performance.now();
    const response = await fetch(`${API_URL}/api/v1/render?url=${encodeURIComponent(url)}`, {
      headers: { "X-Prerender-Token": token },
    });
    return {
      response,
      duration: Math.round(performance.now() - started),
      html: await response.text(),
    };
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rawApiKey) return;

    try {
      setLoading(true);
      let token = rawApiKey;
      let output = await executeRender(token);

      if (output.response.status === 401) {
        clearStoredRawApiKey();
        const demo = await ensureDemoWorkspace();
        token = demo.rawApiKey;
        setRawApiKey(token);
        output = await executeRender(token);
      }

      setResult({
        status: output.response.status,
        cache: output.response.headers.get("X-Prerender-Cache"),
        duration: output.duration,
        html: output.html,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Render tester</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55">Send a live render request with your dashboard token and inspect the returned HTML plus cache metadata.</p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 lg:flex-row">
          <input value={url} onChange={(event) => setUrl(event.target.value)} className="h-12 flex-1 rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-white outline-none transition focus:border-primary/40" />
          <button type="submit" className="rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary/90">
            {loading ? "Rendering..." : "Render URL"}
          </button>
        </form>
      </section>

      {result ? (
        <section className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
          <div className="panel-border rounded-[28px] p-6">
            <h3 className="text-lg font-semibold text-white">Request metadata</h3>
            <div className="mt-5 space-y-3 text-sm text-white/65">
              <div className="flex justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3"><span>Status</span><span>{result.status}</span></div>
              <div className="flex justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3"><span>Cache</span><span>{result.cache ?? "n/a"}</span></div>
              <div className="flex justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3"><span>Duration</span><span>{result.duration}ms</span></div>
            </div>
          </div>
          <div className="panel-border rounded-[28px] p-6">
            <h3 className="text-lg font-semibold text-white">HTML response</h3>
            <pre className="mt-5 max-h-[520px] overflow-auto rounded-3xl border border-white/8 bg-black/30 p-4 text-xs leading-6 text-white/75">{result.html}</pre>
          </div>
        </section>
      ) : null}
    </div>
  );
}