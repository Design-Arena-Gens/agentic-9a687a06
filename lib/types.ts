export type MediaType = "movie" | "tv";

export type CategoryKey =
  | "currentlyWatching"
  | "planning"
  | "watched"
  | "dropped";

export interface WatchItem {
  id: string;
  title: string;
  type: MediaType;
  posterUrl: string;
  rating?: number; // 1-10
  notes?: string;
}

export interface WatchlistState {
  itemsByCategory: Record<CategoryKey, WatchItem[]>;
}

export type PersistedState = WatchlistState;
