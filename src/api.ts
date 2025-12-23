import axios from "axios";
import { startGlobalLoading, stopGlobalLoading } from "./utility/loadingBus";

export const BASE_URL = import.meta.env.VITE_BASE_URL;

export const apiService = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

let requestCount = 0;

// Request Interceptor to Dynamically Set Content-Type
apiService.interceptors.request.use(
  (config) => {
    requestCount++;
    startGlobalLoading();
    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else {
      config.headers["Content-Type"] = "application/json";
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiService.interceptors.response.use(
  async (response) => {
    requestCount--;
    if (requestCount === 0) stopGlobalLoading();

    return response;
  },
  async (error) => {
    requestCount--;
    if (requestCount === 0) stopGlobalLoading();
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await apiService.post("api/auth/refresh");
        return apiService(originalRequest);
      } catch (refreshError) {
        console.log("Refresh API Failed");
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
