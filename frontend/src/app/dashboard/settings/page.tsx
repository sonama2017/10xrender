"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { API_URL, authApiClient } from "@/lib/api";
import { clearLocalWorkspace, ensureDemoWorkspace, getStoredRawApiKey, getStoredToken } from "@/lib/auth-session";

type MeResponse = {
  id: number;
  email: string;
  plan: string;
  is_active: boolean;
  created_at: string;
};

const mask = (value: string | null) => (value ? `${value.slice(0, 8)}...${value.slice(-6)}` : "Unavailable");

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<MeResponse | null>(null);

  useEffect(() => {
    (async () => {
      await ensureDemoWorkspace();
      const response = await authApiClient.get("/users/me");
      setUser(response.data);
    })().catch(console.error);
  }, []);

  const reset = () => {
    clearLocalWorkspace();
    router.push("/login");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Account</h2>
        <div className="mt-5 space-y-3 text-sm text-white/65">
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Email: <span className="text-white">{user?.email ?? "Loading..."}</span></div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Plan: <span className="text-white">{user?.plan ?? "free"}</span></div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Created: <span className="text-white">{user?.created_at ? new Date(user.created_at).toLocaleString() : "—"}</span></div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">API base URL: <span className="text-white">{API_URL}</span></div>
        </div>
      </section>

      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Local session</h2>
        <div className="mt-5 space-y-3 text-sm text-white/65">
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">JWT: <span className="font-mono text-white">{mask(getStoredToken())}</span></div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">Raw API key: <span className="font-mono text-white">{mask(getStoredRawApiKey())}</span></div>
        </div>
        <button onClick={reset} className="mt-6 rounded-full border border-red-400/30 px-5 py-3 text-sm font-medium text-red-200 transition hover:bg-red-500/10">Reset local workspace</button>
      </section>
    </div>
  );
}