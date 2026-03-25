"use client";

import { useEffect, useState } from "react";

import { API_URL } from "@/lib/api";
import { clearStoredRawApiKey, ensureDemoWorkspace } from "@/lib/auth-session";

export default function ScreenshotsPage() {
  const [url, setUrl] = useState("https://example.com");
  const [rawApiKey, setRawApiKey] = useState<string | null>(null);
  const [fullPage, setFullPage] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ensureDemoWorkspace().then(({ rawApiKey }) => setRawApiKey(rawApiKey)).catch(console.error);
  }, []);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const fetchScreenshot = async (token: string) => {
    const response = await fetch(`${API_URL}/api/v1/screenshot?url=${encodeURIComponent(url)}&full_page=${fullPage}`, {
      headers: { "X-Prerender-Token": token },
    });
    return { response, blob: await response.blob() };
  };

  const capture = async () => {
    if (!rawApiKey) return;
    try {
      setLoading(true);
      let token = rawApiKey;
      let output = await fetchScreenshot(token);

      if (output.response.status === 401) {
        clearStoredRawApiKey();
        const demo = await ensureDemoWorkspace();
        token = demo.rawApiKey;
        setRawApiKey(token);
        output = await fetchScreenshot(token);
      }

      if (output.response.ok) {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setImageUrl(URL.createObjectURL(output.blob));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Screenshot API</h2>
        <p className="mt-3 text-sm leading-6 text-white/55">Capture previews using the same browser pool that powers bot rendering.</p>
        <input value={url} onChange={(event) => setUrl(event.target.value)} className="mt-6 h-12 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-white outline-none transition focus:border-primary/40" />
        <label className="mt-4 flex items-center gap-3 text-sm text-white/65">
          <input checked={fullPage} onChange={(event) => setFullPage(event.target.checked)} type="checkbox" className="h-4 w-4 accent-primary" />
          Capture full page
        </label>
        <button onClick={capture} className="mt-5 rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary/90">
          {loading ? "Capturing..." : "Capture screenshot"}
        </button>
      </section>

      <section className="panel-border rounded-[28px] p-6">
        <h2 className="text-2xl font-semibold text-white">Preview</h2>
        {imageUrl ? (
          <div className="mt-5 space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="Screenshot preview" className="w-full rounded-3xl border border-white/8" />
            <a href={imageUrl} download="prerender-screenshot.png" className="inline-block rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition hover:bg-white/[0.05] hover:text-white">
              Download PNG
            </a>
          </div>
        ) : (
          <div className="mt-5 rounded-3xl border border-dashed border-white/10 bg-black/20 px-6 py-16 text-center text-sm text-white/45">Capture a URL to preview the image here.</div>
        )}
      </section>
    </div>
  );
}