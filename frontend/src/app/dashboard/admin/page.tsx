"use client";

import { useEffect, useState } from "react";
import { Shield, Users, KeyRound, Globe, Activity, Ban, RotateCcw } from "lucide-react";
import { authApiClient } from "@/lib/api";

type PlatformStats = {
  total_users: number;
  active_users: number;
  total_renders_today: number;
  total_api_keys: number;
  total_sites: number;
};

type AdminUser = {
  id: string;
  email: string;
  plan: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
};

export default function AdminPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, usersRes] = await Promise.all([
        authApiClient.get("/admin/stats"),
        authApiClient.get("/admin/users"),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (e: unknown) {
      if (e && typeof e === "object" && "response" in e) {
        const resp = e as { response: { status: number } };
        if (resp.response.status === 403) {
          setError("Admin privileges required. You do not have access to this panel.");
        } else {
          setError("Failed to load admin data.");
        }
      } else {
        setError("Failed to load admin data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const suspendUser = async (userId: string) => {
    try {
      await authApiClient.post(`/admin/users/${userId}/suspend`);
      await load();
    } catch (e) { console.error(e); }
  };

  const resetKeys = async (userId: string) => {
    try {
      await authApiClient.post(`/admin/users/${userId}/reset-keys`);
      await load();
    } catch (e) { console.error(e); }
  };

  if (error) {
    return (
      <div className="space-y-8">
        <div className="panel-border rounded-[32px] p-6 md:p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Admin</p>
          <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">Platform admin</h2>
        </div>
        <div className="rounded-[20px] border border-destructive/30 bg-destructive/10 p-6">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Admin</p>
        <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
          Platform administration
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
          Monitor platform health, manage users, and control system-wide settings.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Total users", value: stats?.total_users ?? 0, icon: Users },
          { label: "Active users", value: stats?.active_users ?? 0, icon: Activity },
          { label: "Renders today", value: stats?.total_renders_today ?? 0, icon: Activity },
          { label: "API keys", value: stats?.total_api_keys ?? 0, icon: KeyRound },
          { label: "Total sites", value: stats?.total_sites ?? 0, icon: Globe },
        ].map((item) => (
          <div key={item.label} className="rounded-3xl border border-white/8 bg-black/20 p-5">
            <item.icon className="h-4 w-4 text-primary" />
            <div className="mt-5 text-3xl font-semibold text-white">{loading ? "—" : item.value}</div>
            <div className="mt-2 text-sm text-white/45">{item.label}</div>
          </div>
        ))}
      </div>

      {/* User management table */}
      <div className="panel-border rounded-[28px] p-6">
        <h3 className="text-xl font-semibold text-white">All users</h3>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-left text-white/45">
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Plan</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Joined</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((user) => (
                <tr key={user.id} className="group">
                  <td className="py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-white">{user.email}</span>
                      {user.is_admin && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">admin</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 capitalize text-white/70">{user.plan}</td>
                  <td className="py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      user.is_active
                        ? "bg-green-500/15 text-green-400"
                        : "bg-destructive/15 text-destructive"
                    }`}>
                      {user.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="py-3.5 text-white/45">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 transition group-hover:opacity-100">
                      {user.is_active && !user.is_admin && (
                        <button
                          onClick={() => suspendUser(user.id)}
                          className="flex items-center gap-1.5 rounded-lg border border-white/8 px-3 py-1.5 text-xs text-white/45 transition hover:bg-destructive/20 hover:text-destructive"
                        >
                          <Ban className="h-3 w-3" /> Suspend
                        </button>
                      )}
                      {!user.is_admin && (
                        <button
                          onClick={() => resetKeys(user.id)}
                          className="flex items-center gap-1.5 rounded-lg border border-white/8 px-3 py-1.5 text-xs text-white/45 transition hover:bg-white/[0.04] hover:text-white"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset keys
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && users.length === 0 && (
            <div className="py-6 text-center text-sm text-white/45">No users found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
