"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import useInfiniteScroll from "@/hooks/useInfiniteScroll";
import useCursorPagination from "@/hooks/useCursorPagination";
import useTabsPagination from "@/hooks/useTabsPagination";
import { authAPI } from "@/lib/api";
import { User } from "@/types";
import { UsersApiParams } from "@/interfaces/commonInterfaces";
import { AppRootState } from "@/lib/store";
import { CursorPaginationParams, TabsPaginationParams } from "@/types/pagination";
import ConfirmationModal from "@/components/ConfirmationModal";
import Notification from "@/components/Notification";
import PaginationSelector, { PaginationMode } from "@/components/pagination/PaginationSelector";
import CursorPagination from "@/components/pagination/CursorPagination";
import TabsPagination from "@/components/pagination/TabsPagination";
import "./users.css";

/**
 * Enhanced Users Management Page with Multiple Pagination Models
 * Supports: Infinite Scroll, Cursor Pagination, and Tabs Pagination
 */
export default function UsersPage() {
  // Get authentication state from Redux
  const { isAuthenticated, token } = useSelector((state: AppRootState) => state.auth);
  const router = useRouter();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paginationMode, setPaginationMode] = useState<PaginationMode>("infinite");
  
  // Modal and notification states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    title: string;
    message: string;
    isVisible: boolean;
  }>({
    type: "info",
    title: "",
    message: "",
    isVisible: false,
  });

  const loadingRef = useRef<HTMLDivElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // API service wrappers for different pagination models
  const infiniteScrollService = useCallback((params: UsersApiParams) => authAPI.getAllUsers(params), []);
  const cursorService = useCallback((params: CursorPaginationParams) => authAPI.getUsersWithCursor(params), []);
  const tabsService = useCallback((params: TabsPaginationParams) => authAPI.getUsersWithTabs(params), []);

  // Infinite scroll hook
  const infiniteScroll = useInfiniteScroll<UsersApiParams, User>({
    apiService: infiniteScrollService,
    limit: 10,
  });

  // Cursor pagination hook
  const cursorPagination = useCursorPagination<CursorPaginationParams, User>({
    apiService: cursorService,
    limit: 10,
  });

  // Tabs pagination hook
  const tabsPagination = useTabsPagination<TabsPaginationParams, User>({
    apiService: tabsService,
    pageSize: 10,
  });

  // Get current pagination data based on selected mode
  const getCurrentPaginationData = (): {
    users: User[];
    loading: boolean;
    fetchData: (firstLoad?: boolean, otherParams?: { [key: string]: unknown }) => Promise<void>;
  } => {
    switch (paginationMode) {
      case "cursor":
        return {
          users: cursorPagination.data,
          loading: cursorPagination.loading,
          fetchData: cursorPagination.fetchData,
        };
      case "tabs":
        return {
          users: tabsPagination.data,
          loading: tabsPagination.loading,
          fetchData: tabsPagination.fetchData,
        };
      default:
        return {
          users: infiniteScroll.data,
          loading: infiniteScroll.loading,
          fetchData: infiniteScroll.fetchData,
        };
    }
  };

  const { users, loading, fetchData } = getCurrentPaginationData();

  // Handle pagination mode change
  const handlePaginationModeChange = (mode: PaginationMode) => {
    setPaginationMode(mode);
    // Trigger data fetch for the new pagination mode
    setTimeout(() => {
      const params = {
        search: debouncedSearch,
        filter: statusFilter === "all" ? "" : statusFilter,
      };
      
      switch (mode) {
        case "cursor":
          cursorPagination.fetchData(true, params);
          break;
        case "tabs":
          tabsPagination.fetchData(true, params);
          break;
        default:
          infiniteScroll.fetchData(true, params);
          break;
      }
    }, 100);
  };

  // Redirect to login if not authenticated and combined data fetch
  useEffect(() => {
    // Redirect unauthenticated users to login
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    // Only fetch data if user is authenticated and has a token
    if (!token) {
      return;
    }

    const params = {
      search: debouncedSearch,
      filter: statusFilter === "all" ? "" : statusFilter,
    };

    fetchData(true, params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, statusFilter, isAuthenticated, token, router]);

  // Intersection Observer for infinite scroll (only active in infinite mode)
  useEffect(() => {
    if (paginationMode !== "infinite") return;

    const currentLoadingRef = loadingRef.current;
    if (!currentLoadingRef) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && infiniteScroll.hasMore && !infiniteScroll.loading) {
          infiniteScroll.loadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "50px",
      }
    );

    observer.observe(currentLoadingRef);

    return () => {
      observer.disconnect();
    };
  }, [paginationMode, infiniteScroll.hasMore, infiniteScroll.loading, infiniteScroll.loadMore]);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Handle status filter change
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  // Format date for display
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get user avatar or default
  const getUserAvatar = (user: User) => {
    if (user.avatar) {
      return user.avatar;
    }
    // Generate a simple avatar based on user name
    const initials = user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=40`;
  };

  // Show notification helper
  const showNotification = (type: "success" | "error" | "info", title: string, message: string) => {
    setNotification({
      type,
      title,
      message,
      isVisible: true,
    });
  };

  // Handle delete button click - show confirmation modal
  const handleDeleteUser = (userId: number, userName: string) => {
    setUserToDelete({ id: userId, name: userName });
    setShowDeleteModal(true);
  };

  // Handle actual user deletion after confirmation
  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    setIsDeleting(true);
    
    try {
      await authAPI.deleteUser(userToDelete.id);
      
      // Refresh the users list after successful deletion
      fetchData(true, {
        search: debouncedSearch,
        filter: statusFilter === "all" ? "" : statusFilter,
      });
      
      showNotification("success", "User Deleted", `User "${userToDelete.name}" has been deleted successfully.`);
      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (error) {
      console.error("Error deleting user:", error);
      showNotification("error", "Delete Failed", `Failed to delete user "${userToDelete.name}". Please try again.`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle cancel deletion
  const cancelDeleteUser = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
    setIsDeleting(false);
  };

  // Show loading state while authentication is being restored
  if (!isAuthenticated || !token) {
    return (
      <div className="users-container">
        <div className="users-header">
          <h1>Users Management</h1>
          <p>Advanced pagination models: Infinite Scroll, Cursor & Tabs</p>
        </div>
        <div className="loading-auth">
          <p>Loading authentication state...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="users-container">
      <div className="users-header">
        <h1>Users Management</h1>
        <p>Advanced pagination models: Infinite Scroll, Cursor & Tabs</p>
      </div>

      {/* Pagination Mode Selector */}
      <PaginationSelector
        currentMode={paginationMode}
        onModeChange={handlePaginationModeChange}
      />

      <div className="users-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>

        <div className="filter-container">
          <select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="status-filter"
          >
            <option value="all">All Users</option>
            <option value="email">Email Users</option>
            <option value="google">Google Users</option>
          </select>
        </div>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Auth Method</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <img
                    src={getUserAvatar(user)}
                    alt={`${user.name} avatar`}
                    className="user-avatar"
                  />
                </td>
                <td className="user-name">{user.name}</td>
                <td className="user-email">{user.email}</td>
                <td className="auth-method">
                  <span className={`auth-badge ${user.googleId ? "google" : "email"}`}>
                    {user.googleId ? "Google" : "Email"}
                  </span>
                </td>
                <td className="created-date">{formatDate(user.createdAt || new Date())}</td>
                <td className="actions">
                  <button
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    className="delete-btn"
                    title={`Delete ${user.name}`}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && !loading && (
          <div className="no-users">
            <p>No users found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Pagination Controls Based on Selected Mode */}
      {paginationMode === "cursor" && (
        <CursorPagination
          hasNext={cursorPagination.hasNext}
          hasPrevious={cursorPagination.hasPrevious}
          onNext={cursorPagination.nextPage}
          onPrevious={cursorPagination.prevPage}
          loading={cursorPagination.loading}
          currentCursor={cursorPagination.currentCursor}
          totalCount={cursorPagination.totalCount}
        />
      )}

      {paginationMode === "tabs" && (
        <TabsPagination
          currentPage={tabsPagination.currentPage}
          totalPages={tabsPagination.totalPages}
          onPageChange={tabsPagination.goToPage}
          loading={tabsPagination.loading}
          totalCount={tabsPagination.totalCount}
          pageSize={tabsPagination.pageSize}
        />
      )}

      {paginationMode === "infinite" && (
        <div ref={loadingRef} className="loading-indicator">
          {loading && (
            <div className="loading-content">
              <div className="spinner"></div>
              <p>Loading more users...</p>
            </div>
          )}
          {!infiniteScroll.hasMore && users.length > 0 && (
            <div className="end-message">
              <p>🎉 You've reached the end! Total users: {users.length}</p>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="table-stats">
        <p>
          Showing {users.length} users
          {searchTerm && ` matching "${searchTerm}"`}
          {statusFilter !== "all" && ` with ${statusFilter} authentication`}
          {paginationMode === "tabs" && ` (Page ${tabsPagination.currentPage} of ${tabsPagination.totalPages})`}
        </p>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete User"
        message={`Are you sure you want to delete user "${userToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteUser}
        onCancel={cancelDeleteUser}
        isLoading={isDeleting}
      />

      {/* Notification */}
      <Notification
        type={notification.type}
        title={notification.title}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={() => setNotification(prev => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
