import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as authApi from '../../api/authApi';
import { storage } from '../../api/apiClient';
import type { User } from '../../types';

// ── Thunks ───────────────────────────────────────────────────────────────────

export const initAuth = createAsyncThunk('auth/init', async (_, { rejectWithValue }) => {
  try {
    const cached = storage.getString('user');
    const token = storage.getString('accessToken');
    if (!cached || !token) return rejectWithValue(null);
    // Validate token with server
    const res = await authApi.fetchCurrentUser();
    return res.data.user;
  } catch {
    storage.delete('accessToken');
    storage.delete('refreshToken');
    storage.delete('user');
    return rejectWithValue(null);
  }
});

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await authApi.login(credentials);
      // Store tokens in encrypted MMKV (mobile equivalent of HttpOnly cookie)
      storage.set('accessToken', res.data.accessToken);
      storage.set('refreshToken', res.data.refreshToken);
      storage.set('user', JSON.stringify(res.data.user));
      return res.data.user;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Login failed');
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await authApi.register(data);
      storage.set('accessToken', res.data.accessToken);
      storage.set('refreshToken', res.data.refreshToken);
      storage.set('user', JSON.stringify(res.data.user));
      return res.data.user;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Registration failed');
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try { await authApi.logout(); } catch { /* ignore */ }
  storage.delete('accessToken');
  storage.delete('refreshToken');
  storage.delete('user');
});

// ── Slice ────────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  initialized: boolean;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    status: 'idle',
    error: null,
    initialized: false,
  } as AuthState,
  reducers: {
    clearError: state => { state.error = null; },
  },
  extraReducers: builder => {
    builder
      .addCase(initAuth.pending, state => { state.status = 'loading'; })
      .addCase(initAuth.fulfilled, (state, action) => {
        state.user = action.payload as User;
        state.status = 'succeeded';
        state.initialized = true;
      })
      .addCase(initAuth.rejected, state => {
        state.user = null;
        state.status = 'idle';
        state.initialized = true;
      })

      .addCase(loginUser.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload as User;
        state.status = 'succeeded';
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })

      .addCase(registerUser.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload as User;
        state.status = 'succeeded';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })

      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.status = 'idle';
      });
  },
});

export const { clearError } = authSlice.actions;

// Selectors
export const selectUser            = (state: any) => state.auth.user as User | null;
export const selectIsAuthenticated = (state: any) => !!state.auth.user;
export const selectIsAdmin         = (state: any) => state.auth.user?.role === 'admin';
export const selectAuthStatus      = (state: any) => state.auth.status as string;
export const selectAuthError       = (state: any) => state.auth.error as string | null;
export const selectAuthInitialized = (state: any) => state.auth.initialized as boolean;

export default authSlice.reducer;
