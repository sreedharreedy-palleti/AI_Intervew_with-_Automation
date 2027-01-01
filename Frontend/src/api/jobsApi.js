import apiClient from './apiClient';
import { API_ROUTES } from '../utils/constants';

/**
 * Live Job Board API Service (served via Backend /api/v1/jobs)
 */
export const jobsApi = {
  getJobs: async ({ search = 'react', remote = undefined, location = undefined, page = 1, limit = 24 } = {}) => {
    const params = { search, page, limit };
    if (remote !== undefined && remote !== null) params.remote = remote;
    if (location) params.location = location;
    const res = await apiClient.get(API_ROUTES.JOBS_LIST, { params });
    return res.data;
  },

  getJobDetail: async (slug, search = 'react') => {
    const res = await apiClient.get(API_ROUTES.JOB_DETAIL(slug), {
      params: { search },
    });
    return res.data;
  },
};
