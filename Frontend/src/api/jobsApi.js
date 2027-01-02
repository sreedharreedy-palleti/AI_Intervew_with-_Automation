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

  applyWithResume: async ({
    slug,
    jobTitle,
    companyName,
    jobDescription,
    jobTags,
    fullName,
    dob,
    college,
    year,
    resumeFile,
  }) => {
    const formData = new FormData();
    formData.append('slug', slug || '');
    formData.append('job_title', jobTitle || '');
    formData.append('company_name', companyName || '');
    formData.append('job_description', jobDescription || '');
    formData.append('job_tags', Array.isArray(jobTags) ? jobTags.join(', ') : (jobTags || ''));
    formData.append('full_name', fullName);
    formData.append('dob', dob);
    formData.append('college', college);
    formData.append('year', year);
    formData.append('resume', resumeFile);

    const res = await apiClient.post(API_ROUTES.JOBS_APPLY, formData, {
      headers: { 'Content-Type': undefined },
      timeout: 180000,
    });
    return res.data;
  },
};
