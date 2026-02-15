import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { LeafletMouseEvent } from "leaflet";
import { useMapStore } from "../store/useMapStore";
import { useReverseGeocode, formatLocationName, formatAddressShorт } from "../hooks/useReverseGeocode";
import useWeather from "../hooks/useWeather";
import { weatherCodeToEmoji } from "../services/weather";
import LocationModal from "./LocationModal";

// Ícone para posição selecionada (azul/roxo)
const selectedIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [40, 40],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// Ícone para favoritos (alfinete vermelho/roxo)
const favoriteIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

function RecenterMap() {
  const map = useMap();
  const center = useMapStore((s) => s.center);
  const zoom = useMapStore((s) => s.zoom);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    mapRef.current = map;
  }, [map]);

  useEffect(() => {
    // Se já estamos muito perto (zoom >= 16) e o alvo também é 16+, não animar
    const currentZoom = map.getZoom();


    
    if (currentZoom >= 16 && zoom >= 16) {
      // Já estamos muito perto e o alvo também é longe, sem animação
      // map.setView(center, zoom , { animate: false });
      return;
    } else if (currentZoom < 16 ) {
      // Vindo de zoom distante para muito perto, animar
      map.flyTo(center, zoom , { duration: 0.8 });
    } else {
      // Outros casos, animar
      map.flyTo(center, zoom , { duration: 0.8 });
    }
  }, [center, zoom, map]);

  return null;
}

function FavoriteCenterMap() {
  const map = useMap();
  const selectedFavoriteId = useMapStore((s) => s.selectedFavoriteId);
  const favorites = useMapStore((s) => s.favorites);
  const setCenter = useMapStore((s) => s.setCenter);
  const setZoom = useMapStore((s) => s.setZoom);

  // Quando selectedFavoriteId muda, centralizar e abrir popup
  useEffect(() => {
    if (!selectedFavoriteId) return;

    const favorite = favorites.find((f) => f.id === selectedFavoriteId);
    if (!favorite) return;

    // Fechar todos os popups abertos
    map.eachLayer((layer: L.Layer) => {
      if ("closePopup" in layer && typeof layer.closePopup === "function") {
        layer.closePopup();
      }
    });

    // Centralizar imediatamente
    map.flyTo([favorite.lat, favorite.lng], 16, { duration: 0.8 });
    setCenter([favorite.lat, favorite.lng]);
    setZoom(18);

    // Abrir popup após o flyTo terminar
    setTimeout(() => {
      const refs = (window as unknown as Record<string, Record<string, L.Marker>>).__favoriteMarkerRefs;
      if (refs && refs[selectedFavoriteId]) {
        refs[selectedFavoriteId].openPopup();
      }
    }, 1000);
  }, [selectedFavoriteId, favorites, map, setCenter, setZoom]);

  return null;
}

function MapClickHandler() {
  const setSelectedPosition = useMapStore((s) => s.setSelectedPosition);
  const setCenter = useMapStore((s) => s.setCenter);
  const setSelectedFavoriteId = useMapStore((s) => s.setSelectedFavoriteId);
  const setZoom = useMapStore((s) => s.setZoom);

  useMapEvents({
    click(e: LeafletMouseEvent) {
      const { lat, lng } = e.latlng;
      setCenter([lat, lng]);
      setSelectedPosition({ lat, lng });
      setSelectedFavoriteId(null);
      setZoom(18);
    },
  });
  return null;
}

export default function MapView() {
  const center = useMapStore((s) => s.center);
  const zoom = useMapStore((s) => s.zoom);
  const selectedPosition = useMapStore((s) => s.selectedPosition);
  const theme = useMapStore((s) => s.theme);
  const favorites = useMapStore((s) => s.favorites);
  const addFavorite = useMapStore((s) => s.addFavorite);
  const setSelectedPosition = useMapStore((s) => s.setSelectedPosition);
  const setSelectedFavoriteId = useMapStore((s) => s.setSelectedFavoriteId);
  
  const markerRef = useRef<L.Marker>(null);
  const favoriteMarkerRefs = useRef<{ [key: string]: L.Marker }>({});
  const [modalOpen, setModalOpen] = useState(false);

  // Keep the initial center (cidade inicial do mapa = Uberlândia)
  const [initialCenter] = useState<[number, number]>(() => center);
  const { data: weatherData, loading: weatherLoading, error: weatherError } = useWeather(
    initialCenter[0],
    initialCenter[1]
  );

  // Sincronizar refs globalmente sempre que os favoritos mudam
  useEffect(() => {
    (window as unknown as Record<string, Record<string, L.Marker>>).__favoriteMarkerRefs = favoriteMarkerRefs.current;
  }, [favorites]);

  // Usar reverse geocoding para pegar o nome da rua/cidade
  const { data: reverseGeoData } = useReverseGeocode(
    selectedPosition?.lat ?? null,
    selectedPosition?.lng ?? null
  );

  const locationName = formatLocationName(reverseGeoData);
  const locationAddressShort = formatAddressShorт(reverseGeoData);

  // Verificar se o local selecionado já está nos favoritos
  const isFavorite = selectedPosition && favorites.some(
    (fav) => fav.lat === selectedPosition.lat && fav.lng === selectedPosition.lng
  );
  const favoriteAtPosition = selectedPosition && favorites.find(
    (fav) => fav.lat === selectedPosition.lat && fav.lng === selectedPosition.lng
  );

  const tileUrl =
    theme === "dark"
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  const handleSaveLocation = (payload: string | { name?: string; category?: string; notes?: string }) => {
    // payload may be string or { name, category?, notes? }
    const name = typeof payload === 'string' ? payload : payload?.name;
    const category = typeof payload === 'object' ? payload?.category : undefined;
    const notes = typeof payload === 'object' ? payload?.notes : undefined;

    if (!selectedPosition || !name) return;

    addFavorite({
      id: Date.now().toString(),
      name: name.trim(),
      lat: selectedPosition.lat,
      lng: selectedPosition.lng,
      address: locationAddressShort || selectedPosition.address || reverseGeoData?.display_name,
      category,
      notes,
    });

    // Limpar o marker após salvar e resetar selectedFavoriteId
    setTimeout(() => {
      setSelectedPosition(null);
      setSelectedFavoriteId(null);
      setModalOpen(false);
    }, 300);
  };

  const handleCloseMarker = () => {
    setSelectedPosition(null);
  };

  // Abre o popup automaticamente quando o marker é criado
  useEffect(() => {
    const timer = setTimeout(() => {
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [selectedPosition]);

  return (
    <>
      <MapContainer center={center} zoom={zoom} className="h-full w-full z-0" style={{ height: "100%", width: "100%" }}>
        <TileLayer url={tileUrl} />
        <RecenterMap />
        <MapClickHandler />
        <FavoriteCenterMap />

        {selectedPosition && (
          <Marker
            position={[selectedPosition.lat, selectedPosition.lng]}
            icon={selectedIcon}
            ref={markerRef}
            eventHandlers={{
              popupclose: handleCloseMarker,
            }}
          >
            <Popup>
              <div className={`flex flex-col gap-3 ${
                theme === "light" ? "text-gray-900" : "text-black"
              }`}>
                <div className="flex flex-col items-start gap-2">
                  <div className="flex items-start gap-2">
                    <div className={`flex items-center justify-center w-6 h-6 rounded-full ${
                      theme === "light" ? "bg-blue-100" : "bg-purple-600"
                    } shrink-0 mt-0.5`}>
                      <span className={`text-xs font-bold ${
                        theme === "light" ? "text-blue-600" : "text-white"
                      }`}>ℹ</span>
                    </div>
                    <span className={`text-sm font-medium `}>
                      {isFavorite && favoriteAtPosition ? favoriteAtPosition.name : locationName}
                    </span>
                  </div>

                  <span className={`text-xs font-light text-gray-500`}>
                    Lat: {selectedPosition?.lat.toFixed(4)}, Lng: {selectedPosition?.lng.toFixed(4)}
                  </span>
                </div>

                {!isFavorite && (
                  <button
                    onClick={() => setModalOpen(true)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                      theme === "light"
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-purple-600 text-white hover:bg-purple-700"
                    }`}
                  >
                    💾 Salvar Local
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Marcadores de favoritos */}
        {favorites.map((fav) => (
          <Marker
            key={fav.id}
            position={[fav.lat, fav.lng]}
            icon={favoriteIcon}
            ref={(el) => {
              if (el) favoriteMarkerRefs.current[fav.id] = el;
            }}
          >
            <Popup>
              <div className={`text-sm font-medium ${
                theme === "light" ? "text-gray-800" : "text-black"
              }`}>
                <div className="mb-1">📍 {fav.name}</div>
                {fav.address && (
                  <div className="text-xs text-gray-600 mb-2">{fav.address}</div>
                )}
                <div className="text-xs text-gray-500">
                  Lat: {fav.lat.toFixed(4)}, Lng: {fav.lng.toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Temperatura atual (cidade inicial: Uberlândia) - discreto e não intrusivo */}
      <div
        aria-hidden={false}
        title={weatherError ? `Erro: ${weatherError}` : `Clima atual em Uberlândia`}
        className={`absolute top-20 right-4 z-50 px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-2 shadow-md transition-colors pointer-events-auto ${
          theme === "light" ? "bg-white text-gray-800" : "bg-gray-800 text-gray-100"
        }`}
        style={{ opacity: 0.95 }}
      >
        {weatherLoading ? (
          <span className="text-xs">Carregando clima…</span>
        ) : weatherData ? (
          <>
            <span className="text-lg">{weatherCodeToEmoji(weatherData.weathercode)}</span>
            <span>
              {Math.round(weatherData.temperature)}°C
              <span className="ml-1 text-xs text-gray-500">Uberlândia</span>
            </span>
          </>
        ) : (
          <span className="text-xs">—</span>
        )}
      </div>

      <LocationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveLocation}
        defaultValue={locationName}
      />
    </>
  );
}
