import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/lib/axios';

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  initialized: boolean; // Track if we've tried to load from storage
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  initialized: false,
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/users/login', credentials);
      const { access_token, user } = response.data;


      // Handle case where API doesn't return user data
      const userData = user || { email: credentials.email }; // Fallback to email if no user object

      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));

      return { access_token, user: userData };
    } catch (error: any) {
      console.error('Login error:', error);
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const signup = createAsyncThunk(
  'auth/signup',
  async (userData: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/users/register', userData);
      const { access_token, user } = response.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      return { access_token, user };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Signup failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    loadUserFromStorage: (state) => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        console.log('Loading from localStorage:', { 
          token: token || 'null/empty', 
          userStr: userStr || 'null/empty',
          userStrType: typeof userStr,
          userStrLength: userStr ? userStr.length : 0
        });

        if (token && userStr && userStr !== 'undefined') {
          try {
            const user = JSON.parse(userStr);
            console.log('Parsed user data:', user);
            if (user && typeof user === 'object') {
              state.token = token;
              state.user = user;
              state.isAuthenticated = true;
              state.initialized = true;
              console.log('Successfully loaded auth state');
            } else {
              // Invalid user object
              console.log('Invalid user object:', user);
              state.initialized = true;
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
          } catch (parseError) {
            console.error('Failed to parse user data from localStorage:', parseError, 'userStr:', userStr);
            // Clear corrupted data
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            state.initialized = true;
          }
        } else {
          // No valid data in localStorage
          console.log('No valid auth data in localStorage');
          state.initialized = true;
        }
      } catch (error) {
        console.error('Error loading user from storage:', error);
        // Clear any corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        state.initialized = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<{ token: string; user: User }>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Signup
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action: PayloadAction<{ token: string; user: User }>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, loadUserFromStorage } = authSlice.actions;
export default authSlice.reducer;
