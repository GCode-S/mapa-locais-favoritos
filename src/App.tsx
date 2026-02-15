import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import LandingPage from "./pages/LandingPage";
import { useMapStore } from "./store/useMapStore";

function App(){
  const loadSettings = useMapStore((s) => s.loadSettings);
  const loadFavorites = useMapStore((s) => s.loadFavorites);
  const loadTheme = useMapStore((s) => s.loadTheme);

  useEffect(() => {
    // Inicializa dados locais (settings, favoritos e tema) na montagem do app
    try {
      loadSettings?.();
    } catch {
        // ignore
    }
    try {
      loadFavorites?.();
    } catch {
      // ignore
    }
    try {
      loadTheme?.();
    } catch {
      // ignore
    }
  }, [loadSettings, loadFavorites, loadTheme]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;