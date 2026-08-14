import axios from "axios";
import { router } from "expo-router";
import { getStorageItem, removeStorageItem, setStorageItem } from "./storage";

const API_BASE = "http://localhost:5102/api";

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use(
  async (config) => {
    const token = await getStorageItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await getStorageItem("refreshToken");
        const token = await getStorageItem("token");

        const res = await axios.post(`${API_BASE}/Auth/refresh`, {
          accessToken: token,
          refreshToken: refreshToken,
        });

        if (res.status === 200) {
          const newAccessToken = res.data.accessToken || res.data.token;
          const newRefreshToken = res.data.refreshToken;

          await setStorageItem("token", newAccessToken);
          await setStorageItem("refreshToken", newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        await removeStorageItem("token");
        await removeStorageItem("refreshToken");
        router.replace("/");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
