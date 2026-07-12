import axios from 'axios';

// Vite proxies relative API calls locally, avoiding browser CORS failures.
const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
  baseURL: VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Inject auth token on every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('transitops_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('transitops_token');
      localStorage.removeItem('transitops_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Normalized error handler interceptor/helper
export const handleApiError = (error) => {
  if (error.response) {
    const data = error.response.data;
    return {
      success: false,
      message: data.message || `Server responded with status ${error.response.status}`,
      errors: data.errors || [],
      status: error.response.status
    };
  } else if (error.request) {
    return {
      success: false,
      message: 'No response received from the server. Please verify the API is running.',
      errors: []
    };
  } else {
    return {
      success: false,
      message: error.message || 'An error occurred during request creation.',
      errors: []
    };
  }
};

export default apiClient;
