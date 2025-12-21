"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";

import { googleLogin } from "@/lib/slices/authSlice";
import { AppDispatch } from "@/lib/store";
import { ROUTES } from "@/constants/commonConstant";

/**
 * Google OAuth Callback Page Component for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 *
 * This component handles the callback from Google OAuth after successful authentication.
 * It extracts the JWT token from the URL and logs the user in.
 */
export default function GoogleCallbackPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    const error = searchParams.get("error");

    if (error) {
      // Handle OAuth error
      console.error("Google OAuth error:", error);
      router.push(`${ROUTES.LOGIN}?error=google_auth_failed`);
      return;
    }

    if (token) {
      // Dispatch googleLogin action to handle token and fetch user data
      dispatch(googleLogin(token))
        .unwrap()
        .then(() => {
          // Success - redirect to dashboard
          router.push(ROUTES.DASHBOARD);
        })
        .catch((error: unknown) => {
          // Error - redirect to login
          console.error("Google login failed:", error);
          router.push(`${ROUTES.LOGIN}?error=google_auth_failed`);
        });
    } else {
      // No token received, redirect to login
      router.push(`${ROUTES.LOGIN}?error=no_token`);
    }
  }, [searchParams, router, dispatch]);

  return (
    <div className="main-content">
      <div className="container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <h3>Completing Google Sign-In...</h3>
          <p>Please wait while we verify your account and redirect you to your dashboard.</p>
        </div>
      </div>
    </div>
  );
}
