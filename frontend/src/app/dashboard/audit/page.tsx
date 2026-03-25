"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Download, Filter, KeyRound, Globe, Users, Settings, Shield } from "lucide-react";
import { authApiClient } from "@/lib/api";

type AuditEntry = {
  id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: string | null;
  ip_address: string | null;
  created_at: string;
};

const actionIcons: Record<string, React.ReactNode> = {
  api_key: <KeyRound className="h-3.5 w-3.5 text-amber-400" />,
  site: <Globe className="h-3.5 w-3.5 text-cyan-400" />,
  team: <Users className="h-3.5 w-3.5 text-violet-400" />,
  settings: <Settings className="h-3.5 w-3.5 text-white/50" />,
  auth: <Shield className="h-3.5 w-3.5 text-emerald-400" />,
};

const actionColors: Record<string, string> = {
  create: "text-emerald-400",
  update: "text-cyan-400",
  delete: "text-red-400",
  login: "text-violet-400",
  rotate: "text-amber-400",
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await authApiClient.get("/audit");
      setLogs(res.data);
    } catch {
      // Demo data
      const now = Date.now();
      setLogs([
        { id: "1", action: "create", resource_type: "api_key", resource_id: "key_abc123", details: "Created API key 'production'", ip_address: "192.168.1.1", created_at: new Date(now - 3600000).toISOString() },
        { id: "2", action: "login", resource_type: "auth", resource_id: null, details: "User logged in", ip_address: "192.168.1.1", created_at: new Date(now - 7200000).toISOString() },
        { id: "3", action: "create", resource_type: "site", resource_id: "site_xyz", details: "Added site 'example.com'", ip_address: "192.168.1.1", created_at: new Date(now - 14400000).toISOString() },
        { id: "4", action: "update", resource_type: "settings", resource_id: null, details: "Updated cache TTL to 7200s", ip_address: "192.168.1.2", created_at: new Date(now - 28800000).toISOString() },
        { id: "5", action: "rotate", resource_type: "api_key", resource_id: "key_abc123", details: "Rotated API key 'production'", ip_address: "192.168.1.1", created_at: new Date(now - 43200000).toISOString() },
        { id: "6", action: "create", resource_type: "team", resource_id: "member_123", details: "Invited dev@company.com as admin", ip_address: "192.168.1.1", created_at: new Date(now - 86400000).toISOString() },
        { id: "7", action: "delete", resource_type: "site", resource_id: "site_old", details: "Removed site 'old-app.com'", ip_address: "192.168.1.3", created_at: new Date(now - 172800000).toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = filter
    ? logs.filter(l => l.resource_type === filter || l.action === filter)
    : logs;

  const resourceTypes = [...new Set(logs.map(l => l.resource_type))];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Audit Log</h2>
          <p className="mt-1 text-sm text-white/45">Track all actions and changes made in your workspace.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2.5 text-sm text-white font-medium hover:bg-white/[0.1] transition">
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter("")}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${!filter ? "bg-[#00EA64]/15 text-[#00EA64] border border-[#00EA64]/30" : "bg-white/[0.03] text-white/50 border border-white/[0.06] hover:bg-white/[0.06]"}`}
        >
          All
        </button>
        {resourceTypes.map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition flex items-center gap-1.5 ${filter === type ? "bg-[#00EA64]/15 text-[#00EA64] border border-[#00EA64]/30" : "bg-white/[0.03] text-white/50 border border-white/[0.06] hover:bg-white/[0.06]"}`}
          >
            {actionIcons[type]}
            {type}
          </button>
        ))}
      </div>

      {/* Log entries */}
      <div className="space-y-1">
        {filteredLogs.map((entry, i) => (
          <div key={entry.id} className="flex items-start gap-4 px-4 py-3 rounded-xl hover:bg-white/[0.02] transition group">
            {/* Timeline dot */}
            <div className="flex flex-col items-center pt-1">
              <div className="h-2 w-2 rounded-full bg-white/20 group-hover:bg-[#00EA64]/50 transition" />
              {i < filteredLogs.length - 1 && <div className="w-px flex-1 bg-white/[0.05] mt-1 min-h-[24px]" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {actionIcons[entry.resource_type] || <ClipboardList className="h-3.5 w-3.5 text-white/30" />}
                <span className={`text-sm font-medium ${actionColors[entry.action] || "text-white/70"}`}>
                  {entry.action}
                </span>
                <span className="text-xs text-white/30 font-mono">{entry.resource_type}</span>
                {entry.resource_id && (
                  <span className="text-[10px] text-white/20 font-mono">{entry.resource_id}</span>
                )}
              </div>
              {entry.details && (
                <p className="text-xs text-white/40 mt-0.5">{entry.details}</p>
              )}
              <div className="flex items-center gap-3 mt-1 text-[10px] text-white/20">
                <span>{new Date(entry.created_at).toLocaleString()}</span>
                {entry.ip_address && <span>{entry.ip_address}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
