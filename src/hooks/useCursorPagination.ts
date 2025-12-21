import { useState, useCallback, useRef } from "react";

interface CursorPaginationResponse<T> {
  data: T[];
  nextCursor?: string;
  prevCursor?: string;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount?: number;
}

interface CursorPaginationParams {
  cursor?: string;
  limit?: number;
  direction?: "next" | "prev";
  [key: string]: unknown;
}

interface UseCursorPaginationProps<P, T> {
  apiService: (params: P & CursorPaginationParams) => Promise<CursorPaginationResponse<T>>;
  limit?: number;
}

interface UseCursorPaginationReturn<P, T> {
  data: T[];
  loading: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  currentCursor?: string;
  totalCount?: number;
  fetchData: (reset?: boolean, params?: P) => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
}

/**
 * Custom hook for cursor-based pagination
 * Provides efficient navigation through large datasets using cursor tokens
 */
export default function useCursorPagination<P, T>({
  apiService,
  limit = 10,
}: UseCursorPaginationProps<P, T>): UseCursorPaginationReturn<P, T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [currentCursor, setCurrentCursor] = useState<string>();
  const [nextCursor, setNextCursor] = useState<string>();
  const [prevCursor, setPrevCursor] = useState<string>();
  const [totalCount, setTotalCount] = useState<number>();
  const [currentParams, setCurrentParams] = useState<P>();
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(
    async (reset = false, params?: P) => {
      setLoading(true);
      try {
        if (reset) {
          setCurrentCursor(undefined);
          setCurrentParams(params);
        }

        const response = await apiService({
          ...params,
          cursor: reset ? undefined : currentCursor,
          limit,
          direction: "next",
        } as P & CursorPaginationParams);

        setData(response.data);
        setHasNext(response.hasNext);
        setHasPrevious(response.hasPrevious);
        setNextCursor(response.nextCursor);
        setPrevCursor(response.prevCursor);
        setTotalCount(response.totalCount);

        // Don't update currentCursor in fetchData - it should only be updated in nextPage/prevPage
      } catch (error) {
        console.error("Error fetching cursor paginated data:", error);
        setData([]);
        setHasNext(false);
        setHasPrevious(false);
      } finally {
        setLoading(false);
      }
    },
    [apiService, limit, currentCursor]
  );

  const nextPage = useCallback(async () => {
    if (!hasNext || loading || !nextCursor) {
      return;
    }

    setLoading(true);
    
    try {
      const response = await apiService({
        ...currentParams,
        cursor: nextCursor,
        limit,
        direction: "next",
      } as P & CursorPaginationParams);

      setData(response.data);
      setHasNext(response.hasNext);
      setHasPrevious(response.hasPrevious);
      setCurrentCursor(nextCursor);
      setNextCursor(response.nextCursor);
      setPrevCursor(response.prevCursor);
      setTotalCount(response.totalCount);
    } catch (error) {
      console.error("Error fetching next page:", error);
    } finally {
      setLoading(false);
    }
  }, [apiService, currentParams, hasNext, loading, nextCursor, limit]);

  const prevPage = useCallback(async () => {
    if (!hasPrevious || loading || !prevCursor) return;

    setLoading(true);
    
    try {
      const response = await apiService({
        ...currentParams,
        cursor: prevCursor,
        limit,
        direction: "prev",
      } as P & CursorPaginationParams);

      setData(response.data);
      setHasNext(response.hasNext);
      setHasPrevious(response.hasPrevious);
      setCurrentCursor(prevCursor);
      setNextCursor(response.nextCursor);
      setPrevCursor(response.prevCursor);
      setTotalCount(response.totalCount);
    } catch (error) {
      console.error("Error fetching previous page:", error);
    } finally {
      setLoading(false);
    }
  }, [apiService, currentParams, hasPrevious, loading, prevCursor, limit]);

  return {
    data,
    loading,
    hasNext,
    hasPrevious,
    currentCursor,
    totalCount,
    fetchData,
    nextPage,
    prevPage,
  };
}
