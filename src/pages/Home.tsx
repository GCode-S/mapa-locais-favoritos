import { useEffect } from "react";
import MapView from "../components/MapView";
import FavoritesPanel from "../components/FavoritesPanel";
import SearchBar from "../components/SearchBar";
import { useMapStore } from "../store/useMapStore";

export default function Home() {
  const theme = useMapStore((s) => s.theme);
  const loadFavorites = useMapStore((s) => s.loadFavorites);
  const loadTheme = useMapStore((s) => s.loadTheme);

  useEffect(() => {
    loadFavorites();
    loadTheme();
  }, [loadFavorites, loadTheme]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <div className={`h-screen w-screen relative ${
      theme === "light"
        ? "bg-linear-to-br from-blue-50 via-white to-blue-100"
        : "bg-linear-to-br from-gray-950 via-purple-900 to-gray-900"
    }`}>
      <MapView />
      <SearchBar />
      <FavoritesPanel />
    </div>
  );
}
