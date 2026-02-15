import { useState, useEffect } from "react";
import { useMapStore } from "../store/useMapStore";
import { Search, AlertCircle, Loader } from "lucide-react";
import { useGeocode } from "../hooks/useGeocode";

export default function SearchBar() {
  const { setCenter, setZoom, setSelectedPosition, setSelectedFavoriteId } = useMapStore();
  const theme = useMapStore((s) => s.theme);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { data: suggestions = [], isLoading, isError } = useGeocode(query);

  // Monitorar redimensionamento da janela
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calcular posição left para não sobrepor sidebar na web
  const isMdScreen = windowWidth >= 1100; // md breakpoint do Tailwind
  const sidebarWidth = isMdScreen ? 300 : 0; // w-80 = 320px
  const searchBarLeft = isMdScreen 
    ? `calc(50% + ${sidebarWidth / 2}px)` 
    : '50%';

  function handleSearch(value: string) {
    setQuery(value);
    setShowSuggestions(true);
  }

  function selectLocation(place: { lat: string; lon: string; display_name: string; short?: string }) {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);

    setCenter([lat, lng]);
    setZoom(16);
    setSelectedPosition({ 
      lat, 
      lng,
      address: place.display_name,
    });
    setSelectedFavoriteId(null);

    setShowSuggestions(false);
    setQuery(place.short || place.display_name);
  }

  return (
    <div 
      className="absolute top-6 z-50 w-[80%] max-w-xl transition-all duration-300"
      style={
        {
          left: searchBarLeft,
          transform: 'translateX(-50%)'
        }
      }
    >
      <div className="relative">
        <div className={`flex items-center rounded-full shadow-xl px-4 py-3 transition-all ${
          theme === "light"
            ? "bg-white border-2 border-blue-200"
            : "bg-gray-900 border-2 border-purple-600"
        }`}>
          {isLoading ? (
            <Loader size={18} className={`mr-2 animate-spin ${
              theme === "light" ? "text-blue-400" : "text-purple-400"
            }`} />
          ) : (
            <Search size={18} className={`mr-2 ${
              theme === "light" ? "text-blue-400" : "text-purple-400"
            }`} />
          )}

          <input
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar local..."
            className={`flex-1 bg-transparent outline-none transition ${
              theme === "light"
                ? "text-gray-800 placeholder-gray-400"
                : "text-gray-100 placeholder-gray-500"
            }`}
          />
        </div>

        {showSuggestions && query.length >= 3 && (
          <div className={`absolute w-full mt-2 rounded-xl shadow-lg max-h-60 overflow-y-auto ${
            theme === "light"
              ? "bg-white border border-blue-200"
              : "bg-gray-900 border border-purple-600"
          }`}>
            {isError && (
              <div className={`p-4 flex items-center gap-2 ${
                theme === "light"
                  ? "text-red-600 bg-red-50"
                  : "text-red-400 bg-red-900/20"
              }`}>
                <AlertCircle size={16} />
                <span className="text-sm">Erro ao buscar local. Tente novamente.</span>
              </div>
            )}

            {isLoading && (
              <div className={`p-4 text-center text-sm ${
                theme === "light" ? "text-gray-500" : "text-gray-400"
              }`}>
                Buscando...
              </div>
            )}

            {!isLoading && !isError && suggestions.length === 0 && (
              <div className={`p-4 text-center text-sm ${
                theme === "light" ? "text-gray-500" : "text-gray-400"
              }`}>
                Nenhum local encontrado.
              </div>
            )}

            {suggestions.map((place, index) => (
              <div
                key={index}
                onClick={() => selectLocation(place)}
                className={`p-3 cursor-pointer text-sm transition ${
                  theme === "light"
                    ? "hover:bg-blue-50 text-gray-900 border-b border-blue-100 last:border-b-0"
                    : "hover:bg-purple-900 text-gray-100 border-b border-purple-700 last:border-b-0"
                }`}
              >
                {place.short}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
