"use client";

import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";

import { getCurrentUser, deleteAccount } from "@/lib/slices/authSlice";
import { AppDispatch, AppRootState } from "@/lib/store";

/**
 * Dashboard Page Component for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */
export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { user, loading, error, isAuthenticated } = useSelector(
    (state: AppRootState) => state.auth
  );

  // Mock user data for demonstration if real user data is not available
  const displayUser = user || {
    name: "Test User",
    email: "test@gmail.com",
    id: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    
    if (isAuthenticated && !user && !loading) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, user, isAuthenticated, loading, error, router]);

  // Handle account deletion
  const handleDeleteAccount = (): void => {
    if (
      window.confirm("Are you sure you want to delete your account? This action cannot be undone.")
    ) {
      dispatch(deleteAccount());
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard">
          <h2>Dashboard</h2>
          <div className="welcome-message">
            <h3>Welcome {displayUser.name}!</h3>
            <p>You are now logged in!</p>
          </div>
          {error && <div className="alert">Error loading user data: {error}</div>}
          <div className="user-info">
            <h4>Your Profile:</h4>
            <ul>
              <li>
                <strong>Name:</strong> {displayUser.name}
              </li>
              <li>
                <strong>Email:</strong> {displayUser.email}
              </li>
              {!user && (
                <li style={{ fontStyle: "italic", color: "#666" }}>
                  {isAuthenticated
                    ? "🔄 Loading your profile information..."
                    : "Demo Mode - Please login for real data"}
                </li>
              )}
            </ul>
          </div>

          <div className="danger-zone">
            <h4>Danger Zone</h4>
            <button onClick={handleDeleteAccount} className="btn btn-danger" disabled={loading}>
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
