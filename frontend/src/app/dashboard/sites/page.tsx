"use client";

import { useEffect, useState } from "react";
import { Globe, Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { authApiClient } from "@/lib/api";

type Site = {
  id: string;
  domain: string;
  cache_ttl: number;
  is_verified: boolean;
  sitemap_url: string | null;
  last_synced_at: string | null;
  created_at: string;
};

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [cacheTtl, setCacheTtl] = useState(3600);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTtl, setEditTtl] = useState(3600);

  const loadSites = async () => {
    try {
      const res = await authApiClient.get("/sites");
      setSites(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSites(); }, []);

  const addSite = async () => {
    if (!domain.trim()) return;
    try {
      await authApiClient.post("/sites", { 
        domain: domain.trim(), 
        cache_ttl: cacheTtl,
        sitemap_url: sitemapUrl.trim() || null
      });
      setDomain("");
      setSitemapUrl("");
      setCacheTtl(3600);
      await loadSites();
      toast.success(`Site ${domain.trim()} added`);
    } catch (e) {
      console.error(e);
      toast.error("Failed to add site");
    }
  };

  const updateSite = async (id: string) => {
    try {
      await authApiClient.patch(`/sites/${id}`, { cache_ttl: editTtl });
      setEditingId(null);
      await loadSites();
      toast.success("Site updated");
    } catch (e) {
      console.error(e);
      toast.error("Failed to update site");
    }
  };

  const deleteSite = async (id: string) => {
    try {
      await authApiClient.delete(`/sites/${id}`);
      await loadSites();
      toast.success("Site removed");
    } catch (e) {
      console.error(e);
      toast.error("Failed to remove site");
    }
  };

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Sites</p>
        <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
          Manage registered domains
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
          Register the websites you want to prerender. Each site can have its own cache TTL setting.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm text-white/45">Domain</label>
              <input type="text" placeholder="example.com" value={domain} onChange={(e) => setDomain(e.target.value)} className="w-full rounded-2xl border border-white/8 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary/40" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-white/45">Sitemap URL (optional)</label>
              <input type="text" placeholder="https://example.com/sitemap.xml" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} className="w-full rounded-2xl border border-white/8 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary/40" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-white/45">Cache TTL (s)</label>
              <input type="number" value={cacheTtl} onChange={(e) => setCacheTtl(Number(e.target.value))} className="w-full rounded-2xl border border-white/8 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary/40" />
            </div>
          </div>
          <div className="flex justify-end mt-2">
            <button
              onClick={addSite}
              className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-white shadow-[0_0_36px_-12px_rgba(0,234,100,0.9)] transition hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Add site
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading && <div className="text-sm text-white/45">Loading sites...</div>}
        {!loading && sites.length === 0 && (
          <div className="panel-border rounded-[28px] p-6 text-sm text-white/45">
            No sites registered yet. Add your first domain above.
          </div>
        )}
        {sites.map((site) => (
          <div key={site.id} className="panel-border rounded-[28px] p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-medium text-white">{site.domain}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setEditingId(site.id); setEditTtl(site.cache_ttl); }}
                  className="rounded-lg border border-white/8 p-2 text-white/45 transition hover:bg-white/[0.04] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteSite(site.id)}
                  className="rounded-lg border border-white/8 p-2 text-white/45 transition hover:bg-destructive/20 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {editingId === site.id ? (
              <div className="mt-4 flex items-center gap-3">
                <input
                  type="number"
                  value={editTtl}
                  onChange={(e) => setEditTtl(Number(e.target.value))}
                  className="w-28 rounded-xl border border-white/8 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:ring-1 focus:ring-primary/40"
                />
                <button onClick={() => updateSite(site.id)} className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-white">Save</button>
                <button onClick={() => setEditingId(null)} className="text-xs text-white/45 hover:text-white">Cancel</button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="col-span-2 rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <div className="text-white/45">Sitemap URL</div>
                  <div className="mt-1 text-white truncate">{site.sitemap_url || 'Not configured'}</div>
                </div>
                <div className="col-span-2 rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <div className="text-white/45">Last Synced</div>
                  <div className="mt-1 text-white">{site.last_synced_at ? new Date(site.last_synced_at).toLocaleString() : 'Never'}</div>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <div className="text-white/45">Cache TTL</div>
                  <div className="mt-1 text-white">{site.cache_ttl}s</div>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <div className="text-white/45">Added</div>
                  <div className="mt-1 text-white">{new Date(site.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
