import Dexie from "dexie";

export type FavoriteDB = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  category?: string;
  notes?: string;
};

export type ThemeDB = {
  key: string;
  theme: "light" | "dark";
};

export type SettingDB = {
  key: string;
  value: string;
};

class AppDB extends Dexie {
  favorites!: Dexie.Table<FavoriteDB, string>;
  theme!: Dexie.Table<ThemeDB, string>;
  settings!: Dexie.Table<SettingDB, string>;

  constructor() {
    super("MapAppDB");

    // Version 1: initial favorites + theme
    this.version(1).stores({
      favorites: "id, name, lat, lng",
      theme: "key",
    });

    // Version 2: add settings table for persistent flags (offlineMode, etc.)
    this.version(2).stores({
      favorites: "id, name, lat, lng",
      theme: "key",
      settings: "key",
    });

    // Version 3: keep favorites schema (additional fields allowed: category, notes)
    this.version(3).stores({
      favorites: "id, name, lat, lng",
      theme: "key",
      settings: "key",
    });
  }
}

const db = new AppDB();

export default db;
