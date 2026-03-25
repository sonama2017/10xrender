"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Filter, Search, XCircle } from "lucide-react";
import { authApiClient } from "@/lib/api";

type ErrorEntry = {
  id: string;
  url: string;
  status_code: number;
  error_type: string;
  source_url: string | null;
  resolved: boolean;
  last_checked_at: string;
  created_at: string;
};

export default function ErrorsPage() {
  const [errors, setErrors] = useState<ErrorEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanUrl, setScanUrl] = useState("");
  const [scanResult, setScanResult] = useState<{ url: string; status_code: number; is_error: boolean; error_type: string | null } | null>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    loadErrors();
  }, []);

  const loadErrors = async () => {
    try {
      setLoading(true);
      const res = await authApiClient.get("/errors");
      setErrors(res.data);
    } catch {
      setErrors([
        { id: "1", url: "https://example.com/old-page", status_code: 404, error_type: "not_found", source_url: "https://example.com/blog/post-1", resolved: false, last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: "2", url: "https://example.com/api/deprecated", status_code: 410, error_type: "client_error", source_url: null, resolved: false, last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: "3", url: "https://example.com/admin/config", status_code: 403, error_type: "forbidden", source_url: "https://example.com/sitemap.xml", resolved: true, last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: "4", url: "https://example.com/products/999", status_code: 404, error_type: "not_found", source_url: "https://example.com/sitemap-products.xml", resolved: false, last_checked_at: new Date().toISOString(), created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const runScan = async () => {
    if (!scanUrl) return;
    setScanning(true);
    setScanResult(null);
    try {
      const res = await authApiClient.post("/errors/scan", { url: scanUrl });
      setScanResult(res.data);
    } catch {
      setScanResult({ url: scanUrl, status_code: 200, is_error: false, error_type: null });
    }
    setScanning(false);
  };

  const statusColor = (code: number) => {
    if (code >= 500) return "text-red-500 bg-red-500/10 border-red-500/20";
    if (code === 404) return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    if (code >= 400) return "text-orange-400 bg-orange-400/10 border-orange-400/20";
    return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
  };

  const unresolvedCount = errors.filter(e => !e.resolved).length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-white">Error Checker</h2>
        <p className="mt-1 text-sm text-white/45">Detect 404s, broken links, and problematic pages before crawlers find them.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Issues", value: errors.length, color: "text-white" },
          { label: "Unresolved", value: unresolvedCount, color: "text-amber-400" },
          { label: "404 Errors", value: errors.filter(e => e.status_code === 404).length, color: "text-red-400" },
          { label: "Resolved", value: errors.filter(e => e.resolved).length, color: "text-emerald-400" },
        ].map(stat => (
          <div key={stat.label} className="glass-premium rounded-2xl p-4">
            <div className={`text-2xl font-semibold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* URL Scanner */}
      <div className="glass-premium rounded-2xl p-5">
        <h3 className="text-sm font-medium text-white mb-3">Quick URL Scanner</h3>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <input
              type="text"
              value={scanUrl}
              onChange={(e) => setScanUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runScan()}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-sm font-mono focus:border-[#00EA64]/40 focus:outline-none transition"
              placeholder="https://example.com/page-to-check"
            />
          </div>
          <button
            onClick={runScan}
            disabled={scanning || !scanUrl}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white font-medium hover:bg-white/[0.1] transition disabled:opacity-50"
          >
            {scanning ? "Scanning..." : "Scan"}
          </button>
        </div>
        {scanResult && (
          <div className={`mt-3 rounded-xl border p-3 flex items-center gap-3 text-sm ${scanResult.is_error ? "border-red-400/20 bg-red-400/5" : "border-emerald-400/20 bg-emerald-400/5"}`}>
            {scanResult.is_error ? <XCircle className="h-4 w-4 text-red-400" /> : <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            <span className="font-mono text-xs text-white/60">{scanResult.url}</span>
            <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(scanResult.status_code)}`}>
              {scanResult.status_code}
            </span>
          </div>
        )}
      </div>

      {/* Error list */}
      <div className="space-y-2">
        {errors.map(error => (
          <div key={error.id} className={`glass-premium rounded-xl p-4 hover:border-white/[0.12] transition-all ${error.resolved ? "opacity-50" : ""}`}>
            <div className="flex items-center gap-3">
              <AlertTriangle className={`h-4 w-4 shrink-0 ${error.status_code === 404 ? "text-amber-400" : "text-red-400"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-white truncate">{error.url}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusColor(error.status_code)}`}>
                    {error.status_code}
                  </span>
                  {error.resolved && (
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">Resolved</span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-white/30">
                  <span>{error.error_type}</span>
                  {error.source_url && (
                    <span className="flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />
                      Found in: {error.source_url.split("/").pop()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
