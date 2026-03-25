import Link from "next/link";
import { BookOpenText, CodeXml, Terminal } from "lucide-react";

import { docsSnippets } from "@/lib/site-content";

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-28 md:px-10">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Documentation</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight text-white">Add Prerender in front of any client-rendered app.</h1>
        <p className="mt-5 text-lg leading-8 text-white/55">Use the rebuilt product pages as a docs surface too: create keys, wire middleware, render URLs, and verify snapshots from the dashboard.</p>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {[
          { icon: BookOpenText, title: "1. Create a key", body: "Generate an API key in the dashboard so your proxy can authenticate render and screenshot requests." },
          { icon: CodeXml, title: "2. Proxy bot traffic", body: "Only known crawlers should hit the render endpoint. Human users continue to receive the normal SPA." },
          { icon: Terminal, title: "3. Validate output", body: "Use the render tester and screenshot tools to confirm cache headers, timing, and HTML output." },
        ].map((step) => (
          <div key={step.title} className="panel-border rounded-3xl p-6">
            <step.icon className="h-5 w-5 text-primary" />
            <h2 className="mt-4 text-xl font-semibold text-white">{step.title}</h2>
            <p className="mt-3 text-sm leading-6 text-white/55">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="panel-border rounded-[28px] p-6">
          <h2 className="text-xl font-semibold text-white">Express middleware</h2>
          <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/8 bg-black/30 p-4 text-sm leading-6 text-white/75">{docsSnippets.express}</pre>
        </div>
        <div className="panel-border rounded-[28px] p-6">
          <h2 className="text-xl font-semibold text-white">Nginx example</h2>
          <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/8 bg-black/30 p-4 text-sm leading-6 text-white/75">{docsSnippets.nginx}</pre>
        </div>
      </div>

      <div className="mt-12 rounded-[32px] border border-primary/20 bg-primary/10 p-8">
        <h2 className="text-2xl font-semibold text-white">Useful endpoints</h2>
        <ul className="mt-5 space-y-3 text-sm text-white/70">
          <li><code>/api/v1/render</code> — Render a URL for bots.</li>
          <li><code>/api/v1/screenshot</code> — Capture a PNG using the same browser stack.</li>
          <li><code>/api/v1/purge</code> — Purge one or many cached URLs.</li>
          <li><code>/api/v1/dashboard/overview</code> — Power account analytics inside the app.</li>
        </ul>
        <Link href="/dashboard" className="mt-6 inline-block rounded-full bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary/90">Open the dashboard</Link>
      </div>
    </div>
  );
}