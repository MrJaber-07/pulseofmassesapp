import axios from 'axios';

const instance = axios.create({
  baseURL: 'https://localhost:7076/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. Request Interceptor: Attach the Token
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Access Token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Handle 401 and Refresh
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't retried yet
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Call your refresh endpoint
        const rs = await axios.post('https://localhost:7076/api/Auth/refresh', {
          token: localStorage.getItem('token'),
          refreshToken: refreshToken
        });

        const { newToken, newRefreshToken } = rs.data;

        localStorage.setItem('token', newToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        // Retry the original request with the new token
        instance.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        return instance(originalRequest);
      } catch (_error) {
        // If refresh fails, the refresh token is likely expired too
        localStorage.clear();
        window.location.href = '/login'; 
        return Promise.reject(_error);
      }
    }
    return Promise.reject(error);
  }
);

export default instance;