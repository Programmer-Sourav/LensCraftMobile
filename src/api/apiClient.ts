/**
 * API Client — React Native
 * Mobile uses Bearer tokens stored in MMKV (encrypted native storage)
 * instead of HttpOnly cookies (browser-only).
 * MMKV is the React Native equivalent — hardware-encrypted, JS-inaccessible at rest.
 */
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { MMKV } from 'react-native-mmkv';

// Encrypted MMKV storage — equivalent to HttpOnly cookie security on mobile
export const storage = new MMKV({
  id: 'lenscraft-auth',
  encryptionKey: 'lenscraft-secure-key-change-in-prod',
});

const BASE_URL = __DEV__
  ? 'http://10.0.2.2:5000/api'   // Android emulator → localhost
  : 'https://your-api.lenscraft.com/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor — attach Bearer token ─────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.getString('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

// ── Response interceptor — auto-refresh expired tokens ───────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(promise => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  response => response.data,
  async error => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = storage.getString('refreshToken');
        const response: any = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });
        const newToken = response.data?.accessToken;
        storage.set('accessToken', newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Clear tokens — force re-login
        storage.delete('accessToken');
        storage.delete('refreshToken');
        storage.delete('user');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error);
  },
);

export default apiClient;
