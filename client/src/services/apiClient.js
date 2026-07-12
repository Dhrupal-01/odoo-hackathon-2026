import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

let authTokenGetter = () => null;
let unauthorizedHandler = null;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

export function configureApiClientAuth({ getToken, onUnauthorized }) {
  authTokenGetter = typeof getToken === 'function' ? getToken : () => null;
  unauthorizedHandler = typeof onUnauthorized === 'function' ? onUnauthorized : null;
}

export function normalizeApiError(error) {
  if (error.response) {
    const { status, data = {} } = error.response;
    const errors = Array.isArray(data.errors) ? data.errors : [];
    const fieldErrors = Object.fromEntries(
      errors
        .filter(issue => issue?.field)
        .map(issue => [issue.field, issue.message])
    );

    return {
      success: false,
      status,
      message: data.message || `Server responded with status ${status}`,
      errors,
      fieldErrors
    };
  }

  if (error.request) {
    return {
      success: false,
      status: 0,
      message: 'No response received from the server. Please verify the API is running and accessible.',
      errors: [],
      fieldErrors: {}
    };
  }

  return {
    success: false,
    status: null,
    message: error.message || 'An error occurred during request creation.',
    errors: [],
    fieldErrors: {}
  };
}

export const handleApiError = normalizeApiError;

apiClient.interceptors.request.use((requestConfig) => {
  const token = authTokenGetter();

  if (token) {
    requestConfig.headers.Authorization = `Bearer ${token}`;
  }

  return requestConfig;
});

apiClient.interceptors.response.use(
  response => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    if (status === 401 && unauthorizedHandler && !isLoginRequest) {
      unauthorizedHandler(normalizeApiError(error));
    }

    return Promise.reject(error);
  }
);

export default apiClient;
