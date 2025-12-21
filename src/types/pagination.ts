/**
 * Pagination-related TypeScript interfaces
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

export interface CursorPaginationParams {
  limit?: number;
  cursor?: string;
  direction?: "next" | "prev";
  search?: string;
  filter?: string;
}

export interface TabsPaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  filter?: string;
}

export interface CursorPaginationResponse<T> {
  data: T[];
  nextCursor?: string;
  prevCursor?: string;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount: number;
}

export interface TabsPaginationResponse<T> {
  data: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface InfiniteScrollResponse<T> {
  success: boolean;
  data: {
    data: T[];
  };
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}
