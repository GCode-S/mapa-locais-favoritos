import axios from 'axios';

export const searchLocation = async (query: string) => {
  // Primeiro tenta Uberlândia
  const { data } = await axios.get(
    'https://nominatim.openstreetmap.org/search',
    {
      params: {
        q: `${query}, Uberlândia, MG`,
        format: 'json',
        countrycodes: 'br',
        addressdetails: 1,
        limit: 8,
      },
    }
  );

  // Se não achar, busca global Brasil
  if (!data || data.length === 0) {
    const fallback = await axios.get(
      'https://nominatim.openstreetmap.org/search',
      {
        params: {
          q: query,
          format: 'json',
          countrycodes: 'br',
          addressdetails: 1,
          limit: 8,
        },
      }
    );

    return fallback.data;
  }

  return data;
};
