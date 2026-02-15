import { useQuery } from "@tanstack/react-query";

export type ReverseGeocodeResult = {
  address?: {
    road?: string;
    city?: string;
    town?: string;
    village?: string;
  };
  display_name?: string;
};

export function useReverseGeocode(lat: number | null, lng: number | null) {
  return useQuery({
    queryKey: ["reverse-geocode", lat, lng],
    queryFn: async () => {
      if (lat === null || lng === null) {
        return null;
      }

      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      if (!response.ok) {
        throw new Error("Failed to reverse geocode");
      }
      return response.json() as Promise<ReverseGeocodeResult>;
    },
    enabled: lat !== null && lng !== null,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function formatLocationName(result: ReverseGeocodeResult | undefined | null): string {
  if (!result?.address) {
    return "Local selecionado";
  }

  const { road = "", city = "", town = "", village = "" } = result.address;
  const locality = city || town || village;

  let name = road;
  if (locality) {
    name = name ? `${road}, ${locality}` : locality;
  }

  // Truncar se passar de 40 caracteres
  if (name.length > 40) {
    return name.substring(0, 37) + "...";
  }

  return name || "Local selecionado";
}

export function formatAddressShorт(result: ReverseGeocodeResult | undefined | null): string {
  if (!result?.address) {
    return "";
  }

  const { road = "", city = "", town = "", village = "" } = result.address;
  const locality = city || town || village;

  // Retornar apenas rua + cidade, sem truncar
  if (locality) {
    return road ? `${road}, ${locality}` : locality;
  }

  return road || "";
}
