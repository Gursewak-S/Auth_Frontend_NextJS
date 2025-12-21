"use client";

import React from "react";
import "./CursorPagination.css";

interface CursorPaginationProps {
  hasNext: boolean;
  hasPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
  loading: boolean;
  currentCursor?: string;
  totalCount?: number;
}

/**
 * Cursor-based pagination component
 * Uses cursor tokens to navigate through data efficiently
 */
export default function CursorPagination({
  hasNext,
  hasPrevious,
  onNext,
  onPrevious,
  loading,
  currentCursor,
  totalCount,
}: CursorPaginationProps) {
  return (
    <div className="cursor-pagination">
      <div className="pagination-info">
        <span className="pagination-type">Cursor Pagination</span>
        {totalCount && (
          <span className="total-count">Total: {totalCount} items</span>
        )}
        {currentCursor && (
          <span className="current-cursor">
            Cursor: {currentCursor.substring(0, 8)}...
          </span>
        )}
      </div>

      <div className="pagination-controls">
        <button
          className="pagination-btn prev-btn"
          onClick={onPrevious}
          disabled={!hasPrevious || loading}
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
          Previous
        </button>

        <div className="pagination-status">
          <span className="status-text">
            {loading ? "Loading..." : (hasNext ? "More available" : "End reached")}
          </span>
        </div>

        <button
          className="pagination-btn next-btn"
          onClick={onNext}
          disabled={!hasNext || loading}
          title="Next page"
        >
          Next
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
      </div>

      <div className="pagination-description">
        <p>
          Cursor pagination provides efficient navigation through large datasets
          by using cursor tokens instead of page numbers.
        </p>
      </div>
    </div>
  );
}
