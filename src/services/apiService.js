import axios from "axios";
import Cookies from "js-cookie";
import { API_ENDPOINTS } from "../config/api";

// Create axios instance with default config
const apiClient = axios.create({
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = Cookies.get("accessor");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      Cookies.remove("accessor");
      window.location.replace("/");
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// API Service methods
export const apiService = {
  // Authentication
  login: (credentials) => apiClient.post(API_ENDPOINTS.AUTH, credentials),
  getCurrentUser: () => apiClient.get(API_ENDPOINTS.AUTH),

  // Users
  createUser: (userData) => apiClient.post(API_ENDPOINTS.USERS, userData),
  getUsers: () => apiClient.get(API_ENDPOINTS.USERS),
  getUserById: (id) => apiClient.get(API_ENDPOINTS.USER_BY_ID(id)),
  updateUser: (id, userData) =>
    apiClient.put(API_ENDPOINTS.USER_BY_ID(id), userData),
  deleteUser: (id) => apiClient.delete(API_ENDPOINTS.USER_BY_ID(id)),

  // Claims
  createClaim: (claimData) => apiClient.post(API_ENDPOINTS.CLAIMS, claimData),
  getClaims: () => apiClient.get(API_ENDPOINTS.CLAIMS),
  getClaimById: (id) => apiClient.get(API_ENDPOINTS.CLAIM_BY_ID(id)),
  getClaimsByUser: (userId) =>
    apiClient.get(API_ENDPOINTS.CLAIMS_BY_USER(userId)),
  getClaimsByStatus: (status) =>
    apiClient.get(API_ENDPOINTS.CLAIMS_BY_STATUS(status)),
  updateClaim: (id, claimData) =>
    apiClient.put(API_ENDPOINTS.CLAIM_BY_ID(id), claimData),
  deleteClaim: (id) => apiClient.delete(API_ENDPOINTS.CLAIM_BY_ID(id)),

  // Feedbacks
  createFeedback: (feedbackData) =>
    apiClient.post(API_ENDPOINTS.FEEDBACKS, feedbackData),
  getFeedbacks: () => apiClient.get(API_ENDPOINTS.FEEDBACKS),
  getFeedbackById: (id) => apiClient.get(API_ENDPOINTS.FEEDBACK_BY_ID(id)),

  // Hospitals
  getHospitals: () => apiClient.get(API_ENDPOINTS.HOSPITALS),
  getHospitalById: (id) => apiClient.get(API_ENDPOINTS.HOSPITAL_BY_ID(id)),
  getHospitalVerification: (claimId) =>
    apiClient.get(API_ENDPOINTS.HOSPITAL_VERIFICATION_BY_CLAIM(claimId)),

  // Notifications
  getNotifications: () => apiClient.get(API_ENDPOINTS.NOTIFICATIONS),
  getNotificationsByUser: (userId) =>
    apiClient.get(API_ENDPOINTS.NOTIFICATIONS_BY_USER(userId)),

  // File Upload
  uploadFile: (formData) => {
    return apiClient.post(API_ENDPOINTS.UPLOAD, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Statistics
  getDashboardStats: () => apiClient.get(API_ENDPOINTS.STATS.DASHBOARD),
  getClaimsStats: () => apiClient.get(API_ENDPOINTS.STATS.CLAIMS),
  getUsersStats: () => apiClient.get(API_ENDPOINTS.STATS.USERS),
  getHospitalsStats: () => apiClient.get(API_ENDPOINTS.STATS.HOSPITALS),
};

export default apiService;
