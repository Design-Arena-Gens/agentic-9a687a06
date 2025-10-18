"use client";
import { useEffect, useRef, useState } from "react";
import { GlassPanel } from "@/app/(components)/GlassPanel";
import { useWatchlist } from "@/lib/store";
import type { MediaType, CategoryKey } from "@/lib/types";

interface SearchResult {
  id: string;
  title: string;
  type: MediaType;
  posterUrl: string;
}

async function searchAll(query: string): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const controller = new AbortController();
  const itunes = fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&media=movie&limit=6`, {
    signal: controller.signal,
  })
    .then((r) => r.json())
    .then((d: { results?: { trackId?: number; collectionId?: number; trackName?: string; collectionName?: string; artworkUrl100?: string }[] }) =>
      (d.results || []).map((r) => ({
        id: String(r.trackId ?? r.collectionId ?? ""),
        title: (r.trackName ?? r.collectionName ?? "").trim(),
        type: "movie" as const,
        posterUrl: (r.artworkUrl100 || "").replace("100x100", "600x600"),
      }))
    )
    .catch(() => [] as SearchResult[]);

  const tvmaze = fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
    .then((r) => r.json())
    .then((arr: { show?: { id?: number; name?: string; image?: { original?: string; medium?: string } } }[]) =>
      (arr || []).slice(0, 6).map((item) => ({
        id: String(item.show?.id ?? ""),
        title: item.show?.name ?? "",
        type: "tv" as const,
        posterUrl: item.show?.image?.original || item.show?.image?.medium || "",
      }))
    )
    .catch(() => [] as SearchResult[]);

  const results = await Promise.all([itunes, tvmaze]);
  return [...results[0], ...results[1]];
}

export function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const addItem = useWatchlist((s) => s.addItem);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [manualTitle, setManualTitle] = useState("");
  const [manualPoster, setManualPoster] = useState("");
  const [type, setType] = useState<MediaType>("movie");
  const [targetCategory, setTargetCategory] = useState<CategoryKey>("currentlyWatching");
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (!q) { setResults([]); return; }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      const r = await searchAll(q);
      setResults(r);
      setOpen(true);
    }, 250);
  }, [q]);

  const handleSelect = (r: SearchResult) => {
    addItem(targetCategory, { title: r.title, type: r.type, posterUrl: r.posterUrl });
    setQ("");
    setResults([]);
  };

  const handleManualAdd = () => {
    if (!manualTitle.trim()) return;
    addItem(targetCategory, { title: manualTitle.trim(), type, posterUrl: manualPoster.trim() || "/seed/placeholder.jpg" });
    setManualTitle("");
    setManualPoster("");
  };

  return (
    <div className={"relative h-full " + (collapsed ? "w-14" : "w-80") + " transition-[width] duration-300"}>
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-20 size-8 rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? ">" : "<"}
      </button>
      <GlassPanel className={(collapsed ? "p-3" : "p-5") + " h-full sticky top-0"}>
        {!collapsed && (
          <div className="space-y-6 text-white">
            <div>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search movies & TV"
                className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 outline-none focus:border-white/30"
              />
              {open && results.length > 0 && (
                <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-white/10 bg-black/60 backdrop-blur-md">
                  {results.map((r: SearchResult) => (
                    <button key={r.id} onClick={() => handleSelect(r)} className="w-full text-left px-3 py-2 hover:bg-white/5 flex gap-3 items-center">
                      <img src={r.posterUrl || "/seed/placeholder.jpg"} alt="" className="w-10 h-14 object-cover rounded" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{r.title}</div>
                        <div className="text-xs text-white/60 uppercase">{r.type}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wide text-white/70">Add manually</div>
              <input value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} placeholder="Title" className="w-full rounded bg-white/5 border border-white/10 px-3 py-2" />
              <input value={manualPoster} onChange={(e) => setManualPoster(e.target.value)} placeholder="Poster URL (optional)" className="w-full rounded bg-white/5 border border-white/10 px-3 py-2" />
              <div className="flex gap-2">
                <select value={type} onChange={(e) => setType(e.target.value as MediaType)} className="flex-1 rounded bg-white/5 border border-white/10 px-3 py-2">
                  <option value="movie">Movie</option>
                  <option value="tv">TV</option>
                </select>
                <select value={targetCategory} onChange={(e) => setTargetCategory(e.target.value as CategoryKey)} className="flex-1 rounded bg-white/5 border border-white/10 px-3 py-2">
                  <option value="currentlyWatching">Currently Watching</option>
                  <option value="planning">Planning</option>
                  <option value="watched">Watched</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
              <button onClick={handleManualAdd} className="w-full rounded-lg bg-white text-black py-2 font-medium hover:opacity-90">Add</button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <ImportExport />
            </div>
          </div>
        )}
      </GlassPanel>
    </div>
  );
}

function ImportExport() {
  const exportData = useWatchlist((s) => s.itemsByCategory);
  const importState = useWatchlist((s) => s.importState);
  const onExport = () => {
    const blob = new Blob([JSON.stringify({ itemsByCategory: exportData }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "watchlist.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const onImport = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const obj = JSON.parse(text);
        if (obj && obj.itemsByCategory) importState(obj);
      } catch {}
    };
    input.click();
  };
  return (
    <div className="flex gap-2">
      <button onClick={onExport} className="px-3 py-1.5 rounded bg-white/10 border border-white/10 hover:bg-white/15">Export</button>
      <button onClick={onImport} className="px-3 py-1.5 rounded bg-white/10 border border-white/10 hover:bg-white/15">Import</button>
    </div>
  );
}
