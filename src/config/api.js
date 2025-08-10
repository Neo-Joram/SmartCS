// API Configuration
const API_BASE_URL =
  process.env.REACT_APP_SERVER_URL || "http://localhost:8080";

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: `${API_BASE_URL}/auth`,

  // Users
  USERS: `${API_BASE_URL}/users`,
  USER_BY_ID: (id) => `${API_BASE_URL}/users/${id}`,

  // Claims
  CLAIMS: `${API_BASE_URL}/claims`,
  CLAIM_BY_ID: (id) => `${API_BASE_URL}/claims/${id}`,
  CLAIMS_BY_USER: (userId) => `${API_BASE_URL}/claims/user/${userId}`,
  CLAIMS_BY_STATUS: (status) => `${API_BASE_URL}/claims/status/${status}`,

  // Feedbacks
  FEEDBACKS: `${API_BASE_URL}/feedbacks`,
  FEEDBACK_BY_ID: (id) => `${API_BASE_URL}/feedbacks/${id}`,

  // Hospitals
  HOSPITALS: `${API_BASE_URL}/hospitals`,
  HOSPITAL_BY_ID: (id) => `${API_BASE_URL}/hospitals/${id}`,
  HOSPITAL_VERIFICATION: `${API_BASE_URL}/hospitalVerification`,
  HOSPITAL_VERIFICATION_BY_CLAIM: (claimId) =>
    `${API_BASE_URL}/hospitalVerification/claim/${claimId}`,

  // Notifications
  NOTIFICATIONS: `${API_BASE_URL}/notifications`,
  NOTIFICATIONS_BY_USER: (userId) =>
    `${API_BASE_URL}/notifications/user/${userId}`,

  // Files/Upload
  UPLOAD: {
    SINGLE: `${API_BASE_URL}/upload/single`,
    MULTIPLE: `${API_BASE_URL}/upload/multiple`,
    DOWNLOAD: (fileId) => `${API_BASE_URL}/upload/download/${fileId}`,
    DOWNLOAD_BY_NAME: (filename) => `${API_BASE_URL}/upload/download/${filename}`, // Updated to use the correct endpoint
    INFO: (fileId) => `${API_BASE_URL}/upload/info/${fileId}`,
    BY_CLAIM: (claimId) => `${API_BASE_URL}/upload/claim/${claimId}`,
    EVIDENCE_BY_CLAIM: (claimId) =>
      `${API_BASE_URL}/upload/claim/${claimId}/evidence`,
    RESOLUTION_BY_CLAIM: (claimId) =>
      `${API_BASE_URL}/upload/claim/${claimId}/resolution`,
    BY_USER: (userId) => `${API_BASE_URL}/upload/user/${userId}`,
    BY_CATEGORY: (category) => `${API_BASE_URL}/upload/category/${category}`,
    DELETE: (fileId) => `${API_BASE_URL}/upload/${fileId}`,
    ALL: `${API_BASE_URL}/upload/all`,
  },

  // Statistics/Reports
  STATS: {
    DASHBOARD: `${API_BASE_URL}/stats/dashboard`,
    CLAIMS: `${API_BASE_URL}/stats/claims`,
    USERS: `${API_BASE_URL}/stats/users`,
    HOSPITALS: `${API_BASE_URL}/stats/hospitals`,
  },
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: 30000, // 30 seconds
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

export default API_ENDPOINTS;
