import { useState, useCallback } from "react";

interface TabsPaginationResponse<T> {
  data: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface TabsPaginationParams {
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

interface UseTabsPaginationProps<P, T> {
  apiService: (params: P & TabsPaginationParams) => Promise<TabsPaginationResponse<T>>;
  pageSize?: number;
}

interface UseTabsPaginationReturn<P, T> {
  data: T[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
  fetchData: (reset?: boolean, params?: P) => Promise<void>;
  goToPage: (page: number) => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
}

/**
 * Custom hook for tabs-based pagination
 * Provides traditional page-based navigation with direct page access
 */
export default function useTabsPagination<P, T>({
  apiService,
  pageSize = 10,
}: UseTabsPaginationProps<P, T>): UseTabsPaginationReturn<P, T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [currentParams, setCurrentParams] = useState<P>();

  const fetchData = useCallback(
    async (reset = false, params?: P) => {
      setLoading(true);
      try {
        const page = reset ? 1 : currentPage;
        if (reset) {
          setCurrentPage(1);
          setCurrentParams(params);
        }

        const response = await apiService({
          ...params,
          page,
          limit: pageSize,
        } as P & TabsPaginationParams);

        setData(response.data);
        setTotalCount(response.totalCount);
        setTotalPages(response.totalPages);
        setCurrentPage(response.currentPage);
        setHasNext(response.hasNext);
        setHasPrevious(response.hasPrevious);
      } catch (error) {
        console.error("Error fetching tabs paginated data:", error);
        setData([]);
        setTotalCount(0);
        setTotalPages(0);
        setHasNext(false);
        setHasPrevious(false);
      } finally {
        setLoading(false);
      }
    },
    [apiService, pageSize, currentPage]
  );

  const goToPage = useCallback(
    async (page: number) => {
      if (page < 1 || page > totalPages || loading || page === currentPage) return;

      setLoading(true);
      try {
        const response = await apiService({
          ...currentParams,
          page,
          limit: pageSize,
        } as P & TabsPaginationParams);

        setData(response.data);
        setTotalCount(response.totalCount);
        setTotalPages(response.totalPages);
        setCurrentPage(response.currentPage);
        setHasNext(response.hasNext);
        setHasPrevious(response.hasPrevious);
      } catch (error) {
        console.error("Error fetching page:", error);
      } finally {
        setLoading(false);
      }
    },
    [apiService, currentParams, totalPages, loading, currentPage, pageSize]
  );

  const nextPage = useCallback(async () => {
    if (hasNext) {
      await goToPage(currentPage + 1);
    }
  }, [hasNext, currentPage, goToPage]);

  const prevPage = useCallback(async () => {
    if (hasPrevious) {
      await goToPage(currentPage - 1);
    }
  }, [hasPrevious, currentPage, goToPage]);

  return {
    data,
    loading,
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    hasNext,
    hasPrevious,
    fetchData,
    goToPage,
    nextPage,
    prevPage,
  };
}
