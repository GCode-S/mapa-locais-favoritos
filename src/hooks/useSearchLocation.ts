import { useQuery } from '@tanstack/react-query';
import { searchLocation } from '../services/geocoding';

export const useSearchLocation = (query: string) => {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => searchLocation(query),
    enabled: query.length > 2,
  });
};
