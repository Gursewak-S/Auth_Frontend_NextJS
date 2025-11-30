"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useInfiniteScroll from "@/hooks/useInfiniteScroll";
import { 
  fetchUsers, 
  getStatusOptions,
  User,
  UsersApiParams 
} from "@/lib/usersApi";

/**
 * Users Table Page with Infinite Scroll, Search, and Filtering
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */
export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  const tableRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // API service wrapper
  const apiService = useCallback(
    (params: UsersApiParams) => fetchUsers(params),
    []
  );

  // Infinite scroll hook
  const {
    data: users,
    hasMore,
    loading,
    fetchData,
    loadMore,
  } = useInfiniteScroll<UsersApiParams, User>({
    apiService,
    limit: 20,
  });

  // Initial data fetch
  useEffect(() => {
    fetchData(true, {
      search: "",
      status: "",
    });
  }, []); // Only run once on mount

  // Fetch data when filters change
  useEffect(() => {
    const params = {
      search: debouncedSearch,
      status: status === "all" ? "" : status,
    };
    
    fetchData(true, params);
  }, [debouncedSearch, status]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const currentLoadingRef = loadingRef.current;
    
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !loading) {
          console.log("Loading more users...", { hasMore, loading, usersCount: users.length });
          loadMore();
        }
      },
      { 
        threshold: 0.1,
        rootMargin: "100px"
      }
    );

    if (currentLoadingRef) {
      observer.observe(currentLoadingRef);
    }

    return () => {
      if (currentLoadingRef) {
        observer.unobserve(currentLoadingRef);
      }
      observer.disconnect();
    };
  }, [hasMore, loading, loadMore, users.length]);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };


  return (
    <div className="main-content">
      <div className="container">
        <div className="users-table-container">
          <div className="users-header">
            <h1>Users Management</h1>
            <p>Infinite scroll table with search and filtering capabilities</p>
          </div>

          {/* Filters Section */}
          <div className="filters-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>

            <div className="filter-controls">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="filter-select"
              >
                {getStatusOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table Section */}
          <div className="table-wrapper" ref={tableRef}>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Avatar</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Auth</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="table-row">
                    <td>
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="user-avatar"
                      />
                    </td>
                    <td className="user-name">{user.name}</td>
                    <td className="user-email">{user.email}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="auth-info">
                      {user.googleId ? (
                        <span className="google-auth">🔗 Google</span>
                      ) : (
                        <span className="email-auth">📧 Email</span>
                      )}
                    </td>
                    <td className="created-date">{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Loading indicator */}
            <div ref={loadingRef} className="loading-indicator">
              {loading && (
                <div className="loading-content">
                  <div className="loading-spinner"></div>
                  <p>Loading more users...</p>
                </div>
              )}
              {!hasMore && users.length > 0 && (
                <div className="end-message">
                  <p>🎉 You&apos;ve reached the end! Total users: {users.length}</p>
                </div>
              )}
            </div>

            {/* Empty state */}
            {!loading && users.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>No users found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="table-stats">
            <p>
              Showing {users.length} users
              {debouncedSearch && ` matching "${debouncedSearch}"`}
              {status !== "all" && ` with status "${status}"`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
