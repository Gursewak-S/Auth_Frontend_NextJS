/**
 * Common constants for the application
 */

export const LIST_RECORDS_LIMIT = 10;

/**
 * API Endpoints Constants
 */
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    USER: "/auth/user",
    PROFILE: "/auth/profile",
    ACCOUNT: "/auth/account",
    USERS: "/auth/users",
    GOOGLE: "/auth/google",
  },
} as const;

/**
 * Frontend Route Constants
 */
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  LOGIN: "/login",
  REGISTER: "/register",
  USERS: "/users",
  AUTH: {
    GOOGLE_CALLBACK: "/auth/google/callback",
  },
} as const;

/**
 * Protected Routes Array
 */
export const PROTECTED_ROUTES = [ROUTES.DASHBOARD, ROUTES.USERS] as const;

/**
 * Auth Routes Array (should redirect to dashboard if authenticated)
 */
export const AUTH_ROUTES = [ROUTES.LOGIN, ROUTES.REGISTER] as const;
