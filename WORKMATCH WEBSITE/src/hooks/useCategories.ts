import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../api/workers';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      try {
        const res = await fetchCategories();
        const dataList = Array.isArray(res.data) ? res.data : (res.data as any)?.results;
        if (Array.isArray(dataList)) {
          return dataList;
        }
      } catch (err) {
        console.warn('Failed to fetch categories from backend:', err);
      }
      return [];
    },
    staleTime: 5 * 60 * 1000,
  });
};
