"use client";

import { useEffect, useState } from "react";
import { Copy, KeyRound, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApiClient } from "@/lib/api";
import { clearStoredRawApiKey, ensureDemoWorkspace, getStoredRawApiKey, persistRawApiKey } from "@/lib/auth-session";

type ApiKeyRecord = {
  id: string;
  name: string;
  is_active: boolean;
  daily_limit: number;
  requests_today: number;
  created_at: string;
};

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [name, setName] = useState("Marketing website key");
  const [dailyLimit, setDailyLimit] = useState("1000");
  const [latestRawKey, setLatestRawKey] = useState<string | null>(getStoredRawApiKey());
  const [loading, setLoading] = useState(true);

  const loadKeys = async () => {
    const response = await authApiClient.get("/keys");
    setKeys(response.data);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const demo = await ensureDemoWorkspace();
        if (!active) return;
        setLatestRawKey((current) => current ?? demo.rawApiKey);
        await loadKeys();
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const createKey = async () => {
    try {
      const response = await authApiClient.post("/keys", {
        name,
        daily_limit: Number(dailyLimit) || 1000,
      });
      setLatestRawKey(response.data.raw_key);
      persistRawApiKey(response.data.raw_key);
      await loadKeys();
      toast.success("API key created");
    } catch (e) {
      console.error(e);
      toast.error("Failed to create API key");
    }
  };

  const deleteKey = async (id: string) => {
    try {
      await authApiClient.delete(`/keys/${id}`);
      clearStoredRawApiKey();
      await loadKeys();
      toast.success("API key deleted");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete key");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="panel-border rounded-[28px] p-6">
        <div className="flex items-center gap-3">
          <KeyRound className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-semibold text-white">Create API keys</h2>
        </div>
        <p className="mt-3 text-sm leading-6 text-white/55">Keys are used by render, screenshot, and purge requests. Newly created raw tokens are only shown once.</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-white/70">Key name</label>
            <Input value={name} onChange={(event) => setName(event.target.value)} className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-white" />
          </div>
          <div>
            <label className="mb-2 block text-sm text-white/70">Daily request limit</label>
            <Input value={dailyLimit} onChange={(event) => setDailyLimit(event.target.value)} type="number" min={1} className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-white" />
          </div>
          <Button onClick={createKey} className="h-11 w-full rounded-xl">Generate key</Button>
        </div>

        {latestRawKey ? (
          <div className="mt-6 rounded-3xl border border-primary/20 bg-primary/10 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-white">Copy this token now</div>
                <div className="mt-2 font-mono text-xs text-white/80">{latestRawKey}</div>
              </div>
              <button onClick={() => navigator.clipboard.writeText(latestRawKey)} className="rounded-full border border-white/10 p-3 text-white/70 transition hover:bg-white/[0.06] hover:text-white">
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Existing keys</h2>
        <div className="mt-5 space-y-3">
          {keys.map((key) => (
            <div key={key.id} className="rounded-3xl border border-white/8 bg-black/20 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-medium text-white">{key.name}</div>
                  <div className="mt-1 text-sm text-white/45">ID #{key.id} · {new Date(key.created_at).toLocaleDateString()} · {key.is_active ? "Active" : "Inactive"}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-full border border-white/10 px-3 py-1 text-sm text-white/60">{key.requests_today}/{key.daily_limit}</div>
                  <button onClick={() => deleteKey(key.id)} className="rounded-full border border-white/10 p-3 text-white/60 transition hover:border-red-400/40 hover:text-red-300">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!loading && keys.length === 0 ? <div className="text-sm text-white/45">No keys yet.</div> : null}
        </div>
      </section>
    </div>
  );
}
