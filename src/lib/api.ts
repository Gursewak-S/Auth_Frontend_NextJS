import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";

import { User, UserLogin, UserRegistration, UserProfile, ApiResponse, AuthResponse } from "@/types";
import secureStorage from "@/utils/secureStorage";
import { API_ENDPOINTS } from "@/constants/commonConstant";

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

  // Debug: Log token info
  console.log("API Request - Token from storage:", token ? `${token.substring(0, 20)}...` : "No token");
  console.log("API Request - URL:", config.url);

  // If we have a token, add it to the request headers
  if (token) {
    config.headers["x-auth-token"] = token;
  }

  return config;
});

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.response?.data?.message === "Token is not valid") {
      // Token is expired or invalid, clear it from storage
      console.log("Token expired, clearing storage and redirecting to login");
      secureStorage.removeItem("token");
      
      // Redirect to login page
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Collection of authentication API functions
export const authAPI = {
  // Register a new user
  register: async (userData: UserRegistration): Promise<AuthResponse> => {
    try {
      // Send POST request to /api/auth/register with user data
      const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post(
        API_ENDPOINTS.AUTH.REGISTER,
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
        API_ENDPOINTS.AUTH.LOGIN,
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
      const response: AxiosResponse<ApiResponse<User>> = await api.get(API_ENDPOINTS.AUTH.USER);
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
      const response: AxiosResponse<ApiResponse<User>> = await api.put(API_ENDPOINTS.AUTH.PROFILE, userData);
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
      await api.delete(API_ENDPOINTS.AUTH.ACCOUNT);
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Get all users (admin functionality) - Updated for useInfiniteScroll hook
  getAllUsers: async (params?: {
    limit?: number;
    offset?: number;
    search?: string;
    filter?: string;
  }) => {
    try {
      // Build query parameters
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.offset) queryParams.append("offset", params.offset.toString());
      if (params?.search) queryParams.append("search", params.search);
      if (params?.filter) queryParams.append("filter", params.filter);

      // Send GET request to /api/auth/users with query parameters
      const response: AxiosResponse<{
        success: boolean;
        data: User[];
        pagination: {
          total: number;
          limit: number;
          offset: number;
          hasMore: boolean;
        };
      }> = await api.get(`${API_ENDPOINTS.AUTH.USERS}?${queryParams.toString()}`);
      
      // Return in the format expected by useInfiniteScroll hook
      return {
        success: response.data.success,
        data: {
          data: response.data.data, // Users array
        },
        pagination: response.data.pagination,
      };
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Get users with cursor-based pagination
  getUsersWithCursor: async (params?: {
    limit?: number;
    cursor?: string;
    direction?: "next" | "prev";
    search?: string;
    filter?: string;
  }) => {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("paginationType", "cursor");
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.cursor) queryParams.append("cursor", params.cursor);
      if (params?.direction) queryParams.append("direction", params.direction);
      if (params?.search) queryParams.append("search", params.search);
      if (params?.filter) queryParams.append("filter", params.filter);

      const response = await api.get(`${API_ENDPOINTS.AUTH.USERS}?${queryParams.toString()}`);
      
      // Transform response to match hook expectations
      return {
        data: response.data.data,
        nextCursor: response.data.nextCursor,
        prevCursor: response.data.prevCursor,
        hasNext: response.data.hasNext,
        hasPrevious: response.data.hasPrevious,
        totalCount: response.data.totalCount,
      };
    } catch (error: unknown) {
      console.error("API error:", error);
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Get users with tabs-based pagination
  getUsersWithTabs: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    filter?: string;
  }) => {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("paginationType", "tabs");
      if (params?.page) queryParams.append("page", params.page.toString());
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.search) queryParams.append("search", params.search);
      if (params?.filter) queryParams.append("filter", params.filter);

      const response = await api.get(`${API_ENDPOINTS.AUTH.USERS}?${queryParams.toString()}`);
      // Transform response to match hook expectations
      return {
        data: response.data.data,
        totalCount: response.data.totalCount,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        pageSize: response.data.pageSize,
        hasNext: response.data.hasNext,
        hasPrevious: response.data.hasPrevious,
      };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },

  // Delete a specific user (admin functionality)
  deleteUser: async (userId: number): Promise<void> => {
    try {
      // Send DELETE request to /api/auth/users/:id
      await api.delete(`${API_ENDPOINTS.AUTH.USERS}/${userId}`);
    } catch (error: unknown) {
      // If there's an error, throw the error message
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { message: "Network error" };
    }
  },
};

export default api;
