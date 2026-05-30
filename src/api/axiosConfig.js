import axios from 'axios';

// iOS Simulator / same Mac: use localhost. Physical phone on WiFi: use your Mac IP (e.g. http://10.12.72.250:3001).
export const BASE_URL = 'http://localhost:3001';
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Normalize errors into a friendly, predictable shape for the UI layer.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Something went wrong. Please try again.';

    if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. Check your connection.';
    } else if (!error.response) {
      message = 'Network error. Please check your internet connection.';
    } else {
      const status = error.response.status;
      if (status === 404) message = 'Requested resource was not found.';
      else if (status >= 500) message = 'Server error. Please try again later.';
      else if (status === 401 || status === 403) message = 'You are not authorized.';
    }

    return Promise.reject({ ...error, friendlyMessage: message });
  }
);

export default api;
