export type CurrentWeather = {
  temperature: number;
  windspeed?: number;
  weathercode?: number;
  time?: string;
};

export async function fetchCurrentWeather(lat: number, lon: number): Promise<CurrentWeather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&current_weather=true&temperature_unit=celsius`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather API error: ${res.status}`);
  }

  const json = await res.json();
  const cw = json.current_weather;
  if (!cw) throw new Error("No current weather returned");

  return {
    temperature: cw.temperature,
    windspeed: cw.windspeed,
    weathercode: cw.weathercode,
    time: cw.time,
  };
}

export function weatherCodeToEmoji(code?: number) {
  // Simplified mapping for user-friendly display
  if (code === undefined || code === null) return "🌤";
  if (code === 0) return "☀️";
  if (code === 1 || code === 2 || code === 3) return "⛅";
  if (code >= 45 && code <= 48) return "🌫️";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "❄️";
  if (code >= 95) return "⛈️";
  return "🌤";
}
