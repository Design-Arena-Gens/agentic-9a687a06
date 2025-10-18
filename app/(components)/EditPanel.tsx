"use client";
import { RatingDots } from "@/app/(components)/RatingDots";
import { useWatchlist } from "@/lib/store";
import type { CategoryKey, WatchItem } from "@/lib/types";
import { useEffect } from "react";

export function EditPanel({ open, onClose, item, category }: { open: boolean; onClose: () => void; item: WatchItem | null; category: CategoryKey | null }) {
  const updateItem = useWatchlist((s) => s.updateItem);
  const deleteItem = useWatchlist((s) => s.deleteItem);
  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) {
      window.addEventListener("keydown", onEsc);
      return () => window.removeEventListener("keydown", onEsc);
    }
  }, [open, onClose]);

  if (!open || !item || !category) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative w-[min(680px,90vw)] max-h-[85vh] overflow-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-6 text-white animate-fade-up">
        <button onClick={onClose} className="absolute right-3 top-3 size-8 rounded-full bg-white/10 border border-white/15 hover:bg-white/20">×</button>
        <div className="flex gap-6">
          <img src={item.posterUrl || "/seed/placeholder.jpg"} alt="" className="w-40 h-56 object-cover rounded-xl border border-white/10" />
          <div className="flex-1 space-y-4">
            <input
              value={item.title}
              onChange={(e) => updateItem(category, item.id, { title: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-lg font-semibold"
            />
            <input
              value={item.posterUrl}
              onChange={(e) => updateItem(category, item.id, { posterUrl: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm"
              placeholder="Poster URL"
            />
            <div>
              <div className="text-xs uppercase text-white/70 mb-2">Score</div>
              <RatingDots value={item.rating} onChange={(v) => updateItem(category, item.id, { rating: v })} />
            </div>
            <div>
              <div className="text-xs uppercase text-white/70 mb-2">Notes</div>
              <textarea
                value={item.notes || ""}
                onChange={(e) => updateItem(category, item.id, { notes: e.target.value })}
                rows={6}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2"
              />
            </div>
            <div className="pt-2">
              <button
                onClick={() => { deleteItem(category, item.id); onClose(); }}
                className="px-4 py-2 rounded-lg bg-white text-black font-medium hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
