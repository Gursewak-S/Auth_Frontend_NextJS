import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

import { authAPI } from "@/lib/api";
import { AuthState, User, UserLogin, UserRegistration, UserProfile, AuthResponse } from "@/types";
import secureStorage from "@/utils/secureStorage";

import { AppRootState } from "../store";

/**
 * Authentication Redux slice with TypeScript for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// Initial state
const initialState: AuthState = {
  token: null, // Will be loaded from storage in the component
  user: null,
  isAuthenticated: false, // Will be set based on token presence
  loading: false,
  error: null,
};

// Async thunks for API calls
export const loginUser = createAsyncThunk<AuthResponse, UserLogin, { rejectValue: string }>(
  "auth/login",
  async (userData: UserLogin, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(userData);
      // Store token in secure storage
      secureStorage.setItem("token", response.token);
      return response;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to login";
      return rejectWithValue(errorMessage);
    }
  }
);

export const googleLogin = createAsyncThunk<
  { token: string; user: User },
  string,
  { rejectValue: string }
>("auth/googleLogin", async (token: string, { rejectWithValue }) => {
  try {
    // Store token in secure storage
    secureStorage.setItem("token", token);

    // Fetch user data using the token
    const userData = await authAPI.getUser();
    return { token, user: userData };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to complete Google login";
    return rejectWithValue(errorMessage);
  }
});

export const registerUser = createAsyncThunk<
  AuthResponse & { userData: UserRegistration },
  UserRegistration,
  { rejectValue: string }
>("auth/register", async (userData: UserRegistration, { rejectWithValue }) => {
  try {
    const response = await authAPI.register(userData);
    // Store token in secure storage
    secureStorage.setItem("token", response.token);
    return { ...response, userData };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to register";
    return rejectWithValue(errorMessage);
  }
});

export const getCurrentUser = createAsyncThunk<
  User | null,
  void,
  { rejectValue: string; state: AppRootState }
>(
  "auth/getUser",
  async (_, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();

      // Don't fetch if we don't have a token
      if (!auth.token) return null;

      // Skip fetching if we already have user data to prevent unnecessary API calls
      if (auth.user && Object.keys(auth.user).length > 0) {
        return auth.user;
      }

      const userData = await authAPI.getUser();
      return userData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to get user";
      return rejectWithValue(errorMessage);
    }
  },
  {
    // Only allow one getCurrentUser action to be running at a time
    condition: (_, { getState }) => {
      const { auth } = getState();
      // If we're already loading user data, don't start another request
      return !auth.loading;
    },
  }
);

export const updateUserProfile = createAsyncThunk<User, UserProfile, { rejectValue: string }>(
  "auth/updateProfile",
  async (userData: UserProfile, { rejectWithValue }) => {
    try {
      // Call the API endpoint for updating user profile
      const response = await authAPI.updateProfile(userData);
      return response;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      return rejectWithValue(errorMessage);
    }
  }
);

export const logoutUser = createAsyncThunk<null, void>("auth/logout", async () => {
  secureStorage.removeItem("token");
  return null;
});

export const deleteAccount = createAsyncThunk<null, void, { rejectValue: string }>(
  "auth/deleteAccount",
  async (_, { rejectWithValue }) => {
    try {
      await authAPI.deleteAccount();
      secureStorage.removeItem("token");
      return null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete account";
      return rejectWithValue(errorMessage);
    }
  }
);

// Initialize auth state from storage
export const initializeAuth = createAsyncThunk<
  { token: string | null; isAuthenticated: boolean; user?: User },
  void
>("auth/initialize", async () => {
  const token = secureStorage.getItem("token");
  
  if (!token) {
    return {
      token: null,
      isAuthenticated: false,
    };
  }

  try {
    // Validate token by fetching user data
    const userData = await authAPI.getUser();
    return {
      token,
      isAuthenticated: true,
      user: userData,
    };
  } catch (error) {
    // Token is invalid, clear it
    secureStorage.removeItem("token");
    return {
      token: null,
      isAuthenticated: false,
    };
  }
});

// Create the auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Initialize auth cases
    builder.addCase(initializeAuth.fulfilled, (state, action) => {
      state.token = action.payload.token;
      state.isAuthenticated = action.payload.isAuthenticated;
      if (action.payload.user) {
        state.user = action.payload.user;
      }
    });

    // Google Login cases
    builder.addCase(googleLogin.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(
      googleLogin.fulfilled,
      (state, action: PayloadAction<{ token: string; user: User }>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
      }
    );
    builder.addCase(googleLogin.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Google login failed";
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
    });

    // Login cases
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Login failed";
    });

    // Register cases
    builder.addCase(registerUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(
      registerUser.fulfilled,
      (state, action: PayloadAction<AuthResponse & { userData: UserRegistration }>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
      }
    );
    builder.addCase(registerUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Registration failed";
    });

    // Get current user cases
    builder.addCase(getCurrentUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getCurrentUser.fulfilled, (state, action: PayloadAction<User | null>) => {
      state.loading = false;
      if (action.payload) {
        state.user = action.payload;
      }
    });
    builder.addCase(getCurrentUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Failed to get user";
    });

    // Update profile cases
    builder.addCase(updateUserProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.user = action.payload;
    });
    builder.addCase(updateUserProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Profile update failed";
    });

    // Logout cases
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
    });

    // Delete account cases
    builder.addCase(deleteAccount.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteAccount.fulfilled, (state) => {
      state.loading = false;
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
    });
    builder.addCase(deleteAccount.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Account deletion failed";
    });
  },
});

export const { clearErrors } = authSlice.actions;
export default authSlice.reducer;
