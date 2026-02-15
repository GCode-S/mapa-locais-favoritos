/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import db from "../lib/db";
import type { FavoriteDB } from "../lib/db";

type Theme = "light" | "dark";

type MapState = {
  center: [number, number];
  zoom: number;
  selectedPosition: { lat: number; lng: number; address?: string } | null;
  favorites: FavoriteDB[];
  theme: Theme;
  sheetOpen: boolean;
  selectedFavoriteId: string | null;
  // Offline mode: when true user forced offline mode; separate from navigator.onLine
  isOfflineMode: boolean;

  // Derived: whether app should behave offline (user toggle OR actual offline)
  // Note: this is not stored in state but computed by consumers as needed

  setCenter: (coords: [number, number]) => void;
  setZoom: (zoom: number) => void;
  setSelectedPosition: (pos: { lat: number; lng: number; address?: string } | null) => void;

  // Offline control
  loadSettings: () => void;
  toggleOfflineMode: () => void;

  loadFavorites: () => void;
  addFavorite: (fav: FavoriteDB) => void;
  updateFavorite: (id: string, updates: string | Partial<FavoriteDB>) => void;
  removeFavorite: (id: string) => void;
  setSelectedFavoriteId: (id: string | null) => void;
  loadTheme: () => void;

  toggleTheme: () => void;
  toggleSheet: () => void;
};

export const useMapStore = create<MapState>((set) => ({
  center: [-18.9186, -48.2772],
  zoom: 13,
  selectedPosition: null,
  sheetOpen: false,
  favorites: [],
  theme: "light",
  selectedFavoriteId: null,
  isOfflineMode: false,

  setCenter: (coords) => set({ center: coords }),
  setZoom: (zoom) => set({ zoom }),
  setSelectedPosition: (pos) => set({ selectedPosition: pos }),
  setSelectedFavoriteId: (id) => set({ selectedFavoriteId: id }),

  loadSettings: () => {
    // load offline mode preference if present
    if (db && (db as any).settings) {
      db.settings.get("offlineMode").then((rec: any) => {
        if (rec && rec.value === "true") {
          set({ isOfflineMode: true });
        } else {
          set({ isOfflineMode: false });
        }
      }).catch(() => {
        // ignore
      });
    }
  },

  toggleOfflineMode: () =>
    set((state) => {
      const next = !state.isOfflineMode;
      try {
        if (db && (db as any).settings) {
          (db as any).settings.put({ key: "offlineMode", value: next ? "true" : "false" });
        }

      } catch {
        // ignore
      }
      return { isOfflineMode: next };
    }),

  loadFavorites: () => {
    db.favorites.toArray().then((all) => {
      set({ favorites: all });
    });
  },

  addFavorite: (fav) => {
    db.favorites.add(fav).then(() => {
      db.favorites.toArray().then((all) => {
        set({ favorites: all });
      });
    });
  },

  updateFavorite: (id, updates) => {
    // Maintain backward compatibility: if updates is string, treat as name
    const toUpdate: Partial<FavoriteDB> = typeof updates === 'string' ? { name: updates } : updates;
    db.favorites.update(id, toUpdate as any).then(() => {
      db.favorites.toArray().then((all) => {
        set({ favorites: all });
      });
    });
  },

  removeFavorite: (id) => {
    db.favorites.delete(id).then(() => {
      db.favorites.toArray().then((all) => {
        set({ favorites: all });
      });
    });
  },

  loadTheme: () => {
    db.theme.get("userTheme").then((themeRecord) => {
      if (themeRecord) {
        set({ theme: themeRecord.theme });
      }
    });
  },

  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === "light" ? "dark" : "light";
      db.theme.put({ key: "userTheme", theme: newTheme });
      return { theme: newTheme };
    }),

  toggleSheet: () =>
    set((state) => ({
      sheetOpen: !state.sheetOpen,
    })),
}));
