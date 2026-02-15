import { useRef, useState } from "react";
import { useMapStore } from "../store/useMapStore";
import { Trash2, MapPin, Sun, Moon, Edit2, Wifi, WifiOff, Star, CircleStar } from "lucide-react";
import LocationModal from "./LocationModal";

function truncateText(text: string, maxLength: number = 35): string {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}

export default function FavoritesPanel() {
  const {
    favorites,
    removeFavorite,
    updateFavorite,
    sheetOpen,
    toggleSheet,
    theme,
    toggleTheme,
    setSelectedFavoriteId,
  } = useMapStore();
  
  const isOfflineMode = useMapStore((s) => s.isOfflineMode);
  const toggleOfflineMode = useMapStore((s) => s.toggleOfflineMode);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const touchStartY = useRef(0);
  const [mouseDown, setMouseDown] = useState(false);

  const categories = Array.from(new Set(favorites.map((f) => f.category).filter(Boolean))) as string[];
  const filteredFavorites = categoryFilter && categoryFilter !== 'all'
    ? favorites.filter((f) => f.category === categoryFilter)
    : favorites;

  // Lógica de Arrasto (Touch)
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    if ('touches' in e) {
      touchStartY.current = e.touches[0].clientY;
    } else {
      touchStartY.current = (e as React.MouseEvent).clientY;
      setMouseDown(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!mouseDown && !('touches' in e)) return;

    let currentY = 0;
    if ('touches' in e) {
      currentY = e.touches[0].clientY;
    } else {
      currentY = (e as React.MouseEvent).clientY;
    }

    const diff = currentY - touchStartY.current;

    // Sensibilidade de 50px para abrir/fechar
    if (diff < -50 && !sheetOpen) {
      toggleSheet();
      touchStartY.current = currentY; // Reset para evitar disparos múltiplos
    } else if (diff > 50 && sheetOpen) {
      toggleSheet();
      touchStartY.current = currentY;
    }
  };

  const handleTouchEnd = () => {
    setMouseDown(false);
  };


  const handleEditFavorite = (fav: { id: string }) => {
    setEditingId(fav.id);
    setModalOpen(true);
  }

  // ITEM REUTILIZÁVEL (Unificando a lógica de clique para Desktop e Mobile)
  const FavoriteItem = ({ fav }: { fav: typeof favorites[0] }) => (
    <div
      className={`p-3 rounded-2xl shadow-md transition-all active:scale-[0.98] cursor-pointer group relative ${
        theme === "light"
          ? "bg-gradient-to-r from-blue-100 to-blue-50"
          : "bg-gradient-to-r from-purple-900 to-purple-800"
      }`}
      onClick={(e) => {
        // Se clicar em qualquer botão interno, não seleciona o favorito no mapa
        if ((e.target as HTMLElement).closest('button')) return;
        setSelectedFavoriteId(fav.id);
      }}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={18} className={`shrink-0 ${theme === "light" ? "text-blue-600" : "text-purple-400"}`} />
            <span className={`font-semibold truncate text-sm ${theme === "light" ? "text-gray-900" : "text-gray-100"}`}>
              {truncateText(fav.name, 25)}
            </span>
          </div>
          
          <div className={`text-xs ml-5 space-y-1 ${theme === "light" ? "text-gray-600" : "text-gray-300"}`}>
            {fav.address && <div className="truncate">{truncateText(fav.address, 35)}</div>}
            {fav.category && (
              <div className="mt-1">
                <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{fav.category}</span>
              </div>
            )}
            {fav.notes && (
              <div className="mt-1 truncate text-[12px] text-gray-500" title={fav.notes}>{truncateText(fav.notes, 60)}</div>
            )}
          </div>
        </div>

        {/* Botões de Ação - Usando onClick para compatibilidade total */}
        <div className="flex gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // Importante: impede que o clique chegue no card
              handleEditFavorite(fav);
            }}
            className={`p-1.5 rounded-full transition active:scale-95 cursor-pointer ${
              theme === "light"
                ? "bg-blue-200 text-blue-600 hover:bg-blue-300 active:bg-blue-400"
                : "bg-purple-700 text-purple-300 hover:bg-purple-600 active:bg-purple-500"
            }`}
          >
            <Edit2 size={16} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeFavorite(fav.id);
            }}
             className={`p-1.5 rounded-full transition active:scale-95 cursor-pointer ${
              theme === "light"
                ? "bg-red-100 text-red-600 hover:bg-red-200 active:bg-red-300"
                : "bg-red-900 text-red-400 hover:bg-red-800 active:bg-red-700"
            }`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ===== WEB - SIDEBAR ===== */}
      <div className={`hidden [@media(min-width:1100px)]:flex fixed left-0 top-0 h-full w-80 shadow-2xl p-6 flex-col z-40 ${
        theme === "light" ? "bg-white" : "bg-gray-900"
      }`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-2xl font-bold ${theme === "light" ? "text-blue-600" : "text-purple-400"}`}><Star size={24} className="inline-block mr-2" /> Favoritos</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleOfflineMode()}
              className={`p-2 rounded-full transition-all hover:scale-110 ${
                isOfflineMode || (typeof navigator !== 'undefined' && !navigator.onLine)
                  ? "bg-red-100 text-red-600"
                  : theme === "light"
                  ? "bg-gray-100 text-gray-600"
                  : "bg-gray-800 text-gray-300"
              }`}
              title={isOfflineMode ? "Modo offline (forçado)" : (typeof navigator !== 'undefined' && !navigator.onLine) ? "Sem conexão" : "Ativar modo offline"}
            >
              {(isOfflineMode || (typeof navigator !== 'undefined' && !navigator.onLine)) ? <WifiOff size={18} /> : <Wifi size={18} />}
            </button>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-all hover:scale-110 ${
                theme === "light"
                  ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                  : "bg-purple-900 text-purple-400 hover:bg-purple-800"
              }`}
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          <div className="m-5 max-w-full flex flex-row items-center justify-center">
            <label className={`inline-block text-sm font-semibold mr-2 ${
              theme === "light"
                ? "text-gray-700"
                : "text-gray-300"
            }`}>
              Categoria:
            </label>
            <select
              value={categoryFilter ?? 'all'}
              onChange={(e) => setCategoryFilter(e.target.value === 'all' ? null : e.target.value)}
              className={`w-full px-3 py-2 rounded-lg text-sm transition ${
                theme === 'light' 
                  ? 'bg-gray-100 text-gray-700' 
                  : 'bg-gray-800 text-gray-100'
              }`}
            >
              <option value="all">Todas</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {filteredFavorites.map((fav) => <FavoriteItem key={fav.id} fav={fav} />)}
        </div>
      </div>

      {/* ===== MOBILE - BOTTOM SHEET ===== */}
      <div className="block [@media(min-width:1100px)]:hidden fixed bottom-0 w-full z-50">
        <div
          className={`rounded-t-3xl shadow-2xl px-4 py-4 flex items-center justify-between ${
            theme === "light" ? "bg-white" : "bg-gray-900"
          }`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1 bg-gray-300 rounded-full" />
          <CircleStar size={20} className={theme === "light" ? "text-blue-600" : "text-purple-400"} />
          <span className={`font-bold text-lg ${
              theme === "light"
                ? "text-gray-900"
                : "text-gray-100"
            }`}>Favoritos ({filteredFavorites.length})</span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleOfflineMode()}
              className={`p-2 rounded-full transition-all hover:scale-110 ${
                isOfflineMode || (typeof navigator !== 'undefined' && !navigator.onLine)
                  ? "bg-red-100 text-red-600"
                  : theme === "light"
                  ? "bg-gray-100 text-gray-600"
                  : "bg-gray-800 text-gray-300"
              }`}
              title={isOfflineMode ? "Modo offline (forçado)" : (typeof navigator !== 'undefined' && !navigator.onLine) ? "Sem conexão" : "Ativar modo offline"}
            >
              {(isOfflineMode || (typeof navigator !== 'undefined' && !navigator.onLine)) ? <WifiOff size={18} /> : <Wifi size={18} />}
            </button>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-all hover:scale-110 ${
                theme === "light"
                  ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                  : "bg-purple-900 text-purple-400 hover:bg-purple-800"
              }`}
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            
          </div>
          
        </div>

        <div
          className={`${
            theme === "light" ? "bg-white" : "bg-gray-900"
          } transition-all duration-300 overflow-hidden ${
            sheetOpen ? "max-h-[60vh] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="mb-4 max-w-1/2 mx-auto px-4">
            <label className={`inline-block text-sm font-semibold mb-2 ${
              theme === "light"
                ? "text-gray-700"
                : "text-gray-300"
            }`}>
              Categoria:
            </label>
            <select
              value={categoryFilter ?? 'all'}
              onChange={(e) => setCategoryFilter(e.target.value === 'all' ? null : e.target.value)}
              className={`w-full px-3 py-2 rounded-lg text-sm transition ${
                theme === 'light' 
                  ? 'bg-gray-100 text-gray-700' 
                  : 'bg-gray-800 text-gray-100'
              }`}
            >
              <option value="all">Todas</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="p-4 overflow-y-auto space-y-3 max-h-[60vh]">
            {filteredFavorites.map((fav) => (
              <FavoriteItem key={fav.id} fav={fav} />
            ))}
          </div>
        </div>
      </div>

      <LocationModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingId(null); }}
        onSave={(payload) => {
          if (editingId) {
            updateFavorite(editingId, payload);
            setEditingId(null);
          }
        }}
        defaultValue={editingId ? favorites.find((f) => f.id === editingId) : ''}
      />
    </>
  );
}