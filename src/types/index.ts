import React from "react";

/**
 * Next.js Frontend TypeScript types and interfaces
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// User related types
export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  googleId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserRegistration {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserProfile {
  name: string;
  email: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[] | Record<string, string>;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Redux State types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  [key: string]: string;
}

// Component Props types
export interface ProtectedRouteProps {
  children: React.ReactNode;
}

export interface LoadingSpinnerProps {
  size?: "small" | "medium" | "large";
  color?: string;
}

// API Error types
export interface ApiError {
  message: string;
  status?: number;
  errors?: ValidationError[];
}

// Google OAuth types
export interface GoogleCallbackParams {
  token?: string;
  error?: string;
}

// Next.js specific types
export interface PageProps {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

// Event handler types
export type FormSubmitHandler<T> = (data: T) => void | Promise<void>;
export type ButtonClickHandler = (event: React.MouseEvent<HTMLButtonElement>) => void;
export type InputChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => void;
