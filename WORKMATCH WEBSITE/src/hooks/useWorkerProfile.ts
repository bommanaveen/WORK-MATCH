import { useQuery } from '@tanstack/react-query';
import { fetchWorkerProfile } from '../api/workers';

export const useWorkerProfile = (id: number) => {
  return useQuery({
    queryKey: ['workerProfile', id],
    queryFn: async () => {
      const res = await fetchWorkerProfile(id);
      return res.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};
