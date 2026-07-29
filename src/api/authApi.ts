/**
 * Auth API — mobile uses Bearer tokens, not cookies
 */
import apiClient from './apiClient';
import type { AuthResponse, User, ApiResponse } from '../types';

// READ
export const fetchCurrentUser = (): Promise<ApiResponse<{ user: User }>> =>
  apiClient.get('/auth/me');

// WRITE
export const login = (credentials: {
  email: string;
  password: string;
}): Promise<AuthResponse & { data: { accessToken: string; refreshToken: string; user: User } }> =>
  apiClient.post('/auth/login', credentials);

export const register = (data: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse & { data: { accessToken: string; refreshToken: string; user: User } }> =>
  apiClient.post('/auth/register', data);

export const logout = (): Promise<{ success: boolean }> =>
  apiClient.post('/auth/logout');
