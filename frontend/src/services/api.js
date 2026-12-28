
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================
// Attach ReDine JWT automatically
// ==========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // Ensure headers exist
    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// Handle Authentication Errors
// ==========================================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error(
        "Authentication failed. Please check your login session."
      );
    }

    return Promise.reject(error);
  }
);

export default api;
