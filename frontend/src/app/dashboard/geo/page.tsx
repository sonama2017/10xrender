"use client";

import { useState } from "react";
import { Globe, MapPin, Zap, Activity, SignalHigh } from "lucide-react";

export default function GeoAnalyticsPage() {
  const [activeRegion, setActiveRegion] = useState("all");

  const edgeNodes = [
    { id: "us-east", name: "US East (N. Virginia)", type: "Edge Cache", latency: "12ms", status: "optimal", requests: "2.4M" },
    { id: "us-west", name: "US West (Oregon)", type: "Edge Cache", latency: "24ms", status: "optimal", requests: "1.8M" },
    { id: "eu-central", name: "Europe (Frankfurt)", type: "Edge Cache", latency: "18ms", status: "optimal", requests: "3.1M" },
    { id: "ap-northeast", name: "Asia Pacific (Tokyo)", type: "Edge Cache", latency: "42ms", status: "degraded", requests: "940K" },
  ];

  const metrics = [
    { label: "Global Edge Hit Rate", value: "98.4%", icon: <Zap className="h-5 w-5 text-yellow-400" /> },
    { label: "Avg Request Latency", value: "22ms", icon: <Activity className="h-5 w-5 text-emerald-400" /> },
    { label: "Bandwidth Delivered", value: "4.2 TB", icon: <Globe className="h-5 w-5 text-blue-400" /> },
    { label: "Active Edge Nodes", value: "24", icon: <SignalHigh className="h-5 w-5 text-purple-400" /> },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-white flex items-center gap-3">
          <Globe className="h-6 w-6 text-[#06b6d4]" />
          Geo-Location Analytics & Edge Routing
        </h2>
        <p className="mt-1 text-sm text-white/45">Monitor global CDN delivery performance and edge rendering logic.</p>
      </div>

      {/* Global Metrics Hub */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="glass-premium rounded-2xl p-5 hover:-translate-y-1 transition-transform">
            <div className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center mb-3">
              {m.icon}
            </div>
            <div className="text-2xl font-bold text-white mb-1">{m.value}</div>
            <div className="text-xs font-medium text-white/50">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Edge Render Nodes */}
      <div className="glass-premium rounded-2xl p-6 border border-[#06b6d4]/10 shadow-[0_0_30px_-5px_rgba(6,182,212,0.1)]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold text-white">Edge Node Status</h3>
          <div className="flex gap-2">
            {["all", "us", "eu", "ap"].map(r => (
              <button
                key={r}
                onClick={() => setActiveRegion(r)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeRegion === r ? "bg-[#06b6d4]/20 text-[#06b6d4]" : "bg-white/[0.03] text-white/40 hover:text-white"
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {edgeNodes.map(node => (
            <div key={node.id} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 flex items-start gap-4 hover:border-[#06b6d4]/30 transition-colors">
              <div className={`mt-1 h-8 w-8 rounded-full flex items-center justify-center border ${
                node.status === "optimal" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                "bg-amber-500/10 border-amber-500/20 text-amber-400"
              }`}>
                <MapPin className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-medium text-white">{node.name}</h4>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                    node.status === "optimal" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                  }`}>
                    {node.status}
                  </span>
                </div>
                <p className="text-xs text-white/40 mb-3">{node.type}</p>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-black/20 rounded pl-2 pr-2 py-1.5 flex justify-between">
                    <span className="text-white/30">Latency</span>
                    <span className="text-white/70 font-mono">{node.latency}</span>
                  </div>
                  <div className="bg-black/20 rounded pl-2 pr-2 py-1.5 flex justify-between">
                    <span className="text-white/30">Requests</span>
                    <span className="text-white/70 font-mono">{node.requests}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
