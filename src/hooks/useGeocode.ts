import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export interface GeocodeResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  short: string;
}

async function fetchGeocode(query: string): Promise<GeocodeResult[]> {
  const normalizedQuery = query.trim();

  if (normalizedQuery.length < 3) {
    return [];
  }

  const queryParts = normalizedQuery.split(",").map((part) => part.trim());
  const hasExplicitCity = queryParts.length > 1 && queryParts[1].length > 0;
  const searchQuery = hasExplicitCity
    ? normalizedQuery
    : `${normalizedQuery}, Uberlândia, MG`;

  const res = await axios.get("https://nominatim.openstreetmap.org/search", {
    params: {
      q: searchQuery,
      format: "json",
      countrycodes: "br",
      addressdetails: 1,
      limit: 6,
    },
  });

  // Simplify results: street, neighborhood, city
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const simplified = (res.data || []).map((p: any) => {
    const addr = p.address || {};
    const street =
      addr.road ||
      addr.pedestrian ||
      addr.residential ||
      addr.cycleway ||
      addr.footway ||
      "";
    const neighbourhood = addr.neighbourhood || addr.suburb || addr.village || "";
    const city = addr.city || addr.town || addr.village || addr.county || "";
    const parts = [street, neighbourhood, city].filter(Boolean);
    const short = parts.join(", ") || p.display_name;
    return {
      place_id: p.place_id,
      lat: p.lat,
      lon: p.lon,
      display_name: p.display_name,
      short,
    };
  });

  return simplified;
}

export function useGeocode(query: string) {
  return useQuery({
    queryKey: ["geocode", query],
    queryFn: () => fetchGeocode(query),
    enabled: query.length >= 3,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
