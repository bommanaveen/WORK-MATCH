import api from './api';

export const fetchJobs = (params?: any) =>
  api.get('/jobs/', { params });

export const fetchMyJobs = (params?: any) =>
  api.get('/jobs/', { params: { my_jobs: 'true', ...params } });

export const fetchJobById = (id: number) =>
  api.get(`/jobs/${id}/`);

export const createJob = (data: any) =>
  api.post('/jobs/', data);

export const updateJob = (id: number, data: any) =>
  api.patch(`/jobs/${id}/`, data);

export const applyToJob = (jobId: number, coverMessage?: string) =>
  api.post(`/jobs/${jobId}/apply/`, { cover_message: coverMessage || '' });

export const acceptJob = (jobId: number) =>
  api.post(`/jobs/${jobId}/accept/`);

export const fetchJobApplications = (jobId: number) =>
  api.get(`/jobs/${jobId}/applications/`);

export const fetchAllJobApplications = (params?: any) =>
  api.get('/jobs/applications/', { params });

export const updateApplicationStatus = (applicationId: number, status: 'accepted' | 'rejected') =>
  api.patch(`/jobs/applications/${applicationId}/update_status/`, { status });

export const workerUpdateApplicationStatus = (applicationId: number, status: 'in_progress' | 'completed' | 'withdrawn') =>
  api.patch(`/jobs/applications/${applicationId}/worker_update_status/`, { status });
