"use client";

import { useEffect, useState } from "react";

import { toast } from "sonner";
import { API_URL, authApiClient } from "@/lib/api";
import { clearStoredRawApiKey, ensureDemoWorkspace } from "@/lib/auth-session";

type CacheRecord = {
  url: string;
  requests: number;
  cached: boolean;
  ttl: number | null;
  size_bytes: number | null;
  render_time_ms: number | null;
  last_rendered_at: string | null;
  last_seen_at: string;
};

export default function CachePage() {
  const [records, setRecords] = useState<CacheRecord[]>([]);
  const [purgeInput, setPurgeInput] = useState("https://example.com");
  const [rawApiKey, setRawApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const [demo, response] = await Promise.all([ensureDemoWorkspace(), authApiClient.get("/dashboard/cache")]);
      setRawApiKey(demo.rawApiKey);
      setRecords(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const purge = async () => {
    if (!rawApiKey) return;
    const urls = purgeInput.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);

    let token = rawApiKey;
    let response = await fetch(`${API_URL}/api/v1/purge`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Prerender-Token": token,
      },
      body: JSON.stringify({ urls }),
    });

    if (response.status === 401) {
      clearStoredRawApiKey();
      const demo = await ensureDemoWorkspace();
      token = demo.rawApiKey;
      setRawApiKey(token);
      response = await fetch(`${API_URL}/api/v1/purge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Prerender-Token": token,
        },
        body: JSON.stringify({ urls }),
      });
    }

    if (response.ok) {
      toast.success(`Purged ${urls.length} URL(s)`);
      await load();
    } else {
      toast.error("Purge failed");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Cache controls</h2>
        <p className="mt-3 text-sm leading-6 text-white/55">Inspect cached responses and invalidate URLs whenever content changes upstream.</p>
        <textarea value={purgeInput} onChange={(event) => setPurgeInput(event.target.value)} rows={8} className="mt-6 w-full rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white outline-none transition focus:border-primary/40" />
        <button onClick={purge} className="mt-4 rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary/90">Purge URLs</button>
      </section>

      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Recent cache records</h2>
        <div className="mt-5 space-y-3">
          {records.map((record) => (
            <div key={record.url} className="rounded-3xl border border-white/8 bg-black/20 p-4 text-sm text-white/65">
              <div className="truncate font-medium text-white">{record.url}</div>
              <div className="mt-3 grid gap-2 md:grid-cols-5">
                <div>Requests: {record.requests}</div>
                <div>Cache: {record.cached ? "Warm" : "Cold"}</div>
                <div>TTL: {record.ttl ?? "—"}s</div>
                <div>Render: {record.render_time_ms ?? "—"}ms</div>
                <div>Size: {record.size_bytes ? `${Math.round(record.size_bytes / 1024)} KB` : "—"}</div>
              </div>
              <div className="mt-2 text-white/40">
                Last seen {new Date(record.last_seen_at).toLocaleString()}
                {record.last_rendered_at ? ` · Rendered ${new Date(record.last_rendered_at).toLocaleString()}` : ""}
              </div>
            </div>
          ))}
          {!loading && records.length === 0 ? <div className="text-sm text-white/45">No cache history yet.</div> : null}
        </div>
      </section>
    </div>
  );
}