import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";

import {
  User,
  UserLogin,
  UserRegistration,
  UserProfile,
  ApiResponse,
  AuthResponse,
} from "@/types";
import secureStorage from "@/utils/secureStorage";

/**
 * API service layer with TypeScript for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// The base URL for our API (our backend server)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Create an axios instance with default settings
// This is like a pre-configured version of axios
const api: AxiosInstance = axios.create({
  baseURL: API_URL, // Set the base URL for all requests
  headers: {
    "Content-Type": "application/json", // Set default headers for JSON
  },
});

// This automatically adds the token to every request we make
// So we don't have to manually add it each time
api.interceptors.request.use((config) => {
  // Get the token from secure storage
  const token = secureStorage.getItem("token");

  // If we have a token, add it to the request headers
  if (token) {
    config.headers["x-auth-token"] = token;
  }

  return config;
});

// Collection of authentication API functions
export const authAPI = {
  // Register a new user
  register: async (userData: UserRegistration): Promise<AuthResponse> => {
    try {
      // Send POST request to /api/auth/register with user data
      const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post(
        "/auth/register",
        userData
      );
      return response.data.data!; // Return just the data part of the response
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Login an existing user
  login: async (userData: UserLogin): Promise<AuthResponse> => {
    try {
      // Send POST request to /api/auth/login with user credentials
      const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post(
        "/auth/login",
        userData
      );
      return response.data.data!; // Return just the data part of the response
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Get the current user's profile
  getUser: async (): Promise<User> => {
    try {
      // Send GET request to /api/auth/user
      // The token will be added automatically by the interceptor
      const response: AxiosResponse<ApiResponse<User>> = await api.get("/auth/user");
      return response.data.data!; // Return just the data part of the response
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Update user profile
  updateProfile: async (userData: UserProfile): Promise<User> => {
    try {
      // Send PUT request to /api/auth/profile with updated user data
      const response: AxiosResponse<ApiResponse<User>> = await api.put("/auth/profile", userData);
      return response.data.data!; // Return just the data part of the response
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Delete user account
  deleteAccount: async (): Promise<void> => {
    try {
      // Send DELETE request to /api/auth/account
      await api.delete("/auth/account");
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },
};

export default api;
