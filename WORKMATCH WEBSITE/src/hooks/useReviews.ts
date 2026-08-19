import { useQuery } from '@tanstack/react-query';
import { fetchReviews } from '../api/index';

export const useReviews = (workerId?: number) => {
  return useQuery({
    queryKey: ['reviews', workerId],
    queryFn: async () => {
      const res = await fetchReviews({ worker: workerId });
      return res.data;
    },
    enabled: workerId !== undefined,
    staleTime: 5 * 60 * 1000,
  });
};
