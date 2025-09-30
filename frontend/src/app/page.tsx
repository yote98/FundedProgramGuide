"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";

type ScrapeRecord = {
  id?: number;
  url: string;
  title?: string | null;
  created_at?: string;
};

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<ScrapeRecord[]>([]);

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000", []);

  const fetchRecent = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/scrapes`);
      if (!res.ok) throw new Error("Failed to load scrapes");
      const data = await res.json();
      setRecent(data.scrapes || []);
    } catch (e: any) {
      // ignore listing errors; UI still works for scraping
    }
  }, [apiBase]);

  const onSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);
      try {
        const res = await fetch(`${apiBase}/scrape`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        if (!res.ok) throw new Error(await res.text());
        await res.json();
        setUrl("");
        await fetchRecent();
      } catch (e: any) {
        setError(e?.message || "Failed to scrape");
      } finally {
        setLoading(false);
      }
    },
    [apiBase, url, fetchRecent]
  );

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-3xl font-bold">Web Scraper</h1>
      <form onSubmit={onSubmit} className="mb-6 space-y-3 rounded-lg bg-white p-4 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="url">
            URL to scrape
          </label>
          <input
            id="url"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="w-full"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
            {loading ? "Scraping..." : "Scrape"}
          </button>
          <button type="button" onClick={fetchRecent} className="bg-gray-100 hover:bg-gray-200">
            Refresh Recent
          </button>
        </div>
      </form>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Recent scrapes</h2>
        <ul className="divide-y">
          {recent.map((r) => (
            <li key={r.id ?? r.url} className="py-3">
              <div className="flex items-center justify-between">
                <a href={r.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                  {r.title || r.url}
                </a>
                <span className="text-xs text-gray-500">{r.created_at ? new Date(r.created_at).toLocaleString() : ""}</span>
              </div>
              <p className="truncate text-sm text-gray-600">{r.url}</p>
            </li>
          ))}
          {recent.length === 0 && <li className="py-3 text-sm text-gray-500">No items yet</li>}
        </ul>
      </section>
    </main>
  );
}

