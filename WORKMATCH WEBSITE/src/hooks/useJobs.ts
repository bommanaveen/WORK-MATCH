import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  fetchJobs, 
  fetchMyJobs, 
  fetchJobApplications, 
  fetchAllJobApplications,
  updateApplicationStatus, 
  createJob 
} from '../api/jobs';

export const useAllJobApplications = (params?: any) => {
  return useQuery({
    queryKey: ['allJobApplications', params],
    queryFn: async () => {
      const res = await fetchAllJobApplications(params);
      return Array.isArray(res.data) ? res.data : (res.data as any)?.results || [];
    },
    staleTime: 3000,
    refetchInterval: 5000,
  });
};

export const useJobs = (params?: any) => {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: async () => {
      const res = await fetchJobs(params);
      return Array.isArray(res.data) ? res.data : (res.data as any)?.results || [];
    },
    staleTime: 3000,
    refetchInterval: 5000,
  });
};

export const useMyJobs = () => {
  return useQuery({
    queryKey: ['myJobs'],
    queryFn: async () => {
      const res = await fetchMyJobs();
      return Array.isArray(res.data) ? res.data : (res.data as any)?.results || [];
    },
    staleTime: 3000,
    refetchInterval: 5000,
  });
};

export const useJobApplications = (jobId?: number) => {
  return useQuery({
    queryKey: ['jobApplications', jobId],
    queryFn: async () => {
      if (!jobId) return [];
      const res = await fetchJobApplications(jobId);
      return Array.isArray(res.data) ? res.data : (res.data as any)?.results || [];
    },
    enabled: !!jobId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: number; status: 'accepted' | 'rejected' }) => {
      const res = await updateApplicationStatus(applicationId, status);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobApplications'] });
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
    },
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await createJob(data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};
