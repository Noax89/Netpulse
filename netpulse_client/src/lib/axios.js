import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
});

// Speed test specifically needs longer timeout
api.interceptors.request.use((config) => {
  if (config.url === '/speed') {
    config.timeout = 60000;
  }
  
  if (import.meta.env.VITE_ENV === 'development') {
    console.log(`[Axios] Request: ${config.method.toUpperCase()} ${config.url}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorData = {
      error: true,
      status: error.response?.status || 'fail',
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
    };

    if (import.meta.env.VITE_ENV === 'development') {
      console.error('[Axios] Error:', errorData);
    }

    return Promise.reject(errorData);
  }
);

export default api;
