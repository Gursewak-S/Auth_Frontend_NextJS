"use client";

import React from "react";
import "./TabsPagination.css";

interface TabsPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  loading: boolean;
  totalCount?: number;
  pageSize: number;
}

/**
 * Tabs-based pagination component
 * Shows numbered page tabs for easy navigation
 */
export default function TabsPagination({
  currentPage,
  totalPages,
  onPageChange,
  loading,
  totalCount,
  pageSize,
}: TabsPaginationProps) {
  // Calculate visible page numbers
  const getVisiblePages = () => {
    const delta = 2; // Number of pages to show on each side of current page
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const visiblePages = totalPages > 1 ? getVisiblePages() : [1];
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount || 0);

  return (
    <div className="tabs-pagination">
      <div className="pagination-info">
        <span className="pagination-type">Tabs Pagination</span>
        {totalCount && (
          <span className="items-info">
            Showing {startItem}-{endItem} of {totalCount} items
          </span>
        )}
        <span className="page-info">
          Page {currentPage} of {totalPages}
        </span>
      </div>

      <div className="pagination-controls">
        {/* First page button */}
        <button
          className="pagination-btn first-btn"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1 || loading}
          title="First page"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M11 19L4 12L11 5M20 19L13 12L20 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Previous page button */}
        <button
          className="pagination-btn prev-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || loading}
          title="Previous page"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18L9 12L15 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Page number tabs */}
        <div className="page-tabs">
          {visiblePages.map((page, index) => (
            <React.Fragment key={index}>
              {page === "..." ? (
                <span className="page-dots">...</span>
              ) : (
                <button
                  className={`page-tab ${
                    page === currentPage ? "active" : ""
                  }`}
                  onClick={() => onPageChange(page as number)}
                  disabled={loading}
                >
                  {page}
                </button>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Next page button */}
        <button
          className="pagination-btn next-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || loading}
          title="Next page"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 18L15 12L9 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Last page button */}
        <button
          className="pagination-btn last-btn"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages || loading}
          title="Last page"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M13 19L20 12L13 5M4 19L11 12L4 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {loading && (
        <div className="pagination-loading">
          <div className="loading-spinner">
            <div className="spinner"></div>
            Loading page {currentPage}...
          </div>
        </div>
      )}

      <div className="pagination-description">
        <p>
          Tabs pagination allows you to jump directly to any page and provides
          a clear overview of your position in the dataset.
        </p>
      </div>
    </div>
  );
}
