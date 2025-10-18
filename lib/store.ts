"use client";
import { create } from "zustand";
import { nanoid } from "nanoid";
import type { CategoryKey, MediaType, PersistedState, WatchItem, WatchlistState } from "@/lib/types";

const STORAGE_KEY = "watchlist_state_v1";

function loadInitialState(): WatchlistState {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PersistedState;
    } catch {}
  }
  // Seed demo content
  const seed = {
    currentlyWatching: [
      { id: nanoid(), title: "Dune: Part Two", type: "movie", posterUrl: "/seed/placeholder.jpg", rating: 8 },
      { id: nanoid(), title: "Fallout", type: "tv", posterUrl: "/seed/placeholder.jpg", rating: 9 },
      { id: nanoid(), title: "Shogun", type: "tv", posterUrl: "/seed/placeholder.jpg", rating: 9 },
    ],
    planning: [
      { id: nanoid(), title: "The Bear", type: "tv", posterUrl: "/seed/placeholder.jpg" },
      { id: nanoid(), title: "Oppenheimer", type: "movie", posterUrl: "/seed/placeholder.jpg" },
      { id: nanoid(), title: "Severance", type: "tv", posterUrl: "/seed/placeholder.jpg" },
    ],
    watched: [
      { id: nanoid(), title: "Spider-Verse", type: "movie", posterUrl: "/seed/placeholder.jpg", rating: 10 },
      { id: nanoid(), title: "Breaking Bad", type: "tv", posterUrl: "/seed/placeholder.jpg", rating: 10 },
      { id: nanoid(), title: "Arrival", type: "movie", posterUrl: "/seed/placeholder.jpg", rating: 9 },
    ],
    dropped: [
      { id: nanoid(), title: "The Rings of Power", type: "tv", posterUrl: "/seed/placeholder.jpg", rating: 4 },
      { id: nanoid(), title: "Morbius", type: "movie", posterUrl: "/seed/placeholder.jpg", rating: 2 },
    ],
  } satisfies WatchlistState["itemsByCategory"];
  return { itemsByCategory: seed };
}

export interface WatchlistActions {
  addItem: (category: CategoryKey, item: Omit<WatchItem, "id">) => void;
  updateItem: (category: CategoryKey, itemId: string, updates: Partial<WatchItem>) => void;
  deleteItem: (category: CategoryKey, itemId: string) => void;
  moveItem: (from: CategoryKey, to: CategoryKey, itemId: string, index?: number) => void;
  reorderWithin: (category: CategoryKey, fromIndex: number, toIndex: number) => void;
  importState: (state: PersistedState) => void;
}

export type WatchlistStore = WatchlistState & WatchlistActions;

export const useWatchlist = create<WatchlistStore>((set, get) => ({
  ...loadInitialState(),
  addItem: (category, item) =>
    set((s) => {
      const next = { ...s.itemsByCategory };
      next[category] = [{ id: nanoid(), ...item }, ...next[category]];
      return { itemsByCategory: next };
    }),
  updateItem: (category, itemId, updates) =>
    set((s) => {
      const next = { ...s.itemsByCategory };
      next[category] = next[category].map((it) => (it.id === itemId ? { ...it, ...updates } : it));
      return { itemsByCategory: next };
    }),
  deleteItem: (category, itemId) =>
    set((s) => {
      const next = { ...s.itemsByCategory };
      next[category] = next[category].filter((it) => it.id !== itemId);
      return { itemsByCategory: next };
    }),
  moveItem: (from, to, itemId, index) =>
    set((s) => {
      const next = { ...s.itemsByCategory };
      const item = next[from].find((it) => it.id === itemId);
      if (!item) return s;
      next[from] = next[from].filter((it) => it.id !== itemId);
      const target = [...next[to]];
      if (typeof index === "number" && index >= 0 && index <= target.length) {
        target.splice(index, 0, item);
      } else {
        target.unshift(item);
      }
      next[to] = target;
      return { itemsByCategory: next };
    }),
  reorderWithin: (category, fromIndex, toIndex) =>
    set((s) => {
      const list = [...s.itemsByCategory[category]];
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      return { itemsByCategory: { ...s.itemsByCategory, [category]: list } };
    }),
  importState: (state) => set({ itemsByCategory: state.itemsByCategory }),
}));

if (typeof window !== "undefined") {
  useWatchlist.subscribe((s) => {
    const toSave: PersistedState = { itemsByCategory: s.itemsByCategory };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {}
  });
}

export const categories: { key: CategoryKey; title: string }[] = [
  { key: "currentlyWatching", title: "Currently Watching" },
  { key: "planning", title: "Planning to Watch" },
  { key: "watched", title: "Watched" },
  { key: "dropped", title: "Dropped" },
];

export const mediaFilters: { key: "all" | MediaType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "movie", label: "Movies" },
  { key: "tv", label: "TV Shows" },
];
