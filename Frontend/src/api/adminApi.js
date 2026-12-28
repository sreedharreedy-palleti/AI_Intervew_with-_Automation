import apiClient from './apiClient';
import { API_ROUTES } from '../utils/constants';

/**
 * Admin API Service
 * Covers Course CRUD, Enrolled Student Rosters, and Candidate/User Management.
 */
export const adminApi = {
  // --- Course Operations ---
  listCourses: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_COURSES);
    return res.data;
  },

  createCourse: async ({ title, description, instructor, duration_weeks, level }) => {
    const res = await apiClient.post(API_ROUTES.ADMIN_COURSES, {
      title,
      description,
      instructor,
      duration_weeks: Number(duration_weeks),
      level,
    });
    return res.data;
  },

  getCourseDetail: async (courseId) => {
    const res = await apiClient.get(API_ROUTES.ADMIN_COURSE_DETAIL(courseId));
    return res.data;
  },

  updateCourse: async (courseId, data) => {
    const res = await apiClient.put(API_ROUTES.ADMIN_COURSE_UPDATE(courseId), data);
    return res.data;
  },

  deleteCourse: async (courseId) => {
    const res = await apiClient.delete(API_ROUTES.ADMIN_COURSE_DELETE(courseId));
    return res.data;
  },

  getCourseEnrolledUsers: async (courseId) => {
    const res = await apiClient.get(API_ROUTES.ADMIN_COURSE_ROSTER(courseId));
    return res.data;
  },

  // --- Enrollment & Shortlist CRUD Operations ---
  updateEnrollmentStatus: async (courseId, userId, payloadOrStatus, ats_score = null) => {
    let payload = {};
    if (typeof payloadOrStatus === 'object' && payloadOrStatus !== null) {
      payload = payloadOrStatus;
    } else {
      payload = {
        application_status: payloadOrStatus,
        ...(ats_score !== null ? { ats_score: Number(ats_score) } : {}),
      };
    }
    const res = await apiClient.put(API_ROUTES.ADMIN_ENROLLMENT_STATUS(courseId, userId), payload);
    return res.data;
  },

  deleteEnrollment: async (courseId, userId) => {
    const res = await apiClient.delete(API_ROUTES.ADMIN_ENROLLMENT_DELETE(courseId, userId));
    return res.data;
  },

  manualEnrollCandidate: async (courseId, payload) => {
    const res = await apiClient.post(API_ROUTES.ADMIN_ENROLLMENT_MANUAL(courseId), payload);
    return res.data;
  },

  scheduleCandidateAssignment: async (courseId, userId, payload) => {
    const res = await apiClient.post(
      API_ROUTES.ADMIN_ENROLLMENT_SCHEDULE_ASSIGNMENT(courseId, userId),
      payload
    );
    return res.data;
  },

  getCandidateEmailDraft: async (courseId, userId) => {
    const res = await apiClient.get(
      `/api/v1/admin/courses/${courseId}/enrolled-users/${encodeURIComponent(userId)}/email-draft`
    );
    return res.data;
  },

  broadcastCourseAssignment: async (courseId, payload) => {
    const res = await apiClient.post(
      API_ROUTES.ADMIN_COURSE_BROADCAST_ASSIGNMENT(courseId),
      payload
    );
    return res.data;
  },

  // --- User / Candidate Operations ---
  listUsers: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_USERS);
    return res.data;
  },

  createUser: async ({ name, email, password, role = 'user', is_verified = true }) => {
    const res = await apiClient.post(API_ROUTES.ADMIN_USERS, {
      name,
      email,
      password,
      role,
      is_verified,
    });
    return res.data;
  },

  getUserDetail: async (userId) => {
    const res = await apiClient.get(API_ROUTES.ADMIN_USER_DETAIL(userId));
    return res.data;
  },

  updateUser: async (userId, data) => {
    const res = await apiClient.put(API_ROUTES.ADMIN_USER_UPDATE(userId), data);
    return res.data;
  },

  deleteUser: async (userId) => {
    const res = await apiClient.delete(API_ROUTES.ADMIN_USER_DELETE(userId));
    return res.data;
  },

  // --- Live Analytics & Data Visualizations ---
  getDashboardAnalytics: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_ANALYTICS_DASHBOARD);
    return res.data;
  },

  getAppDownloads: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_APP_DOWNLOADS);
    return res.data;
  },

  // --- AI Evaluation & Reports ---
  getAssignmentReports: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_ASSIGNMENT_REPORTS);
    return res.data;
  },

  updateAssignmentDecision: async (payload) => {
    const res = await apiClient.post(API_ROUTES.ADMIN_ASSIGNMENT_DECISION, payload);
    return res.data;
  },

  getInterviewReports: async () => {
    const res = await apiClient.get(API_ROUTES.ADMIN_INTERVIEW_REPORTS);
    return res.data;
  },
};
