import axios from 'axios';

// Load base API URL from environment variables, fallback to local default
const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: VITE_API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Normalized error handler interceptor/helper
export const handleApiError = (error) => {
  if (error.response) {
    // The server responded with a status code outside the 2xx range
    const data = error.response.data;
    return {
      success: false,
      message: data.message || `Server responded with status ${error.response.status}`,
      errors: data.errors || []
    };
  } else if (error.request) {
    // The request was made but no response was received
    return {
      success: false,
      message: 'No response received from the server. Please verify the API is running and accessible.',
      errors: []
    };
  } else {
    // Something happened in setting up the request that triggered an Error
    return {
      success: false,
      message: error.message || 'An error occurred during request creation.',
      errors: []
    };
  }
};

export default apiClient;
