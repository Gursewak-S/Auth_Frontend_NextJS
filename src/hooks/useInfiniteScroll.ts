import { useCallback, useEffect, useState } from "react";

/**
 * Infinite Scroll Hook for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// Types for the hook
interface ApiResponse<T = any> {
  data?: {
    data?: T[];
    items?: T[];
    total?: number;
    hasMore?: boolean;
  };
  success?: boolean;
  message?: string;
}

interface UseInfiniteScrollParams<P> {
  apiService: (params: P) => Promise<ApiResponse>;
  limit?: number;
  apiParams?: Partial<P>;
}

interface UseInfiniteScrollReturn<D> {
  data: D[];
  hasMore: boolean;
  loading: boolean;
  apiResponse?: ApiResponse;
  setData: React.Dispatch<React.SetStateAction<D[]>>;
  loadMore: () => void;
  fetchData: (firstLoad?: boolean, otherParams?: { [key: string]: unknown }) => Promise<void>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const LIST_RECORDS_LIMIT = 20;

const useInfiniteScroll = <P, D>({
  apiService,
  limit = LIST_RECORDS_LIMIT,
  apiParams,
}: UseInfiniteScrollParams<P>): UseInfiniteScrollReturn<D> => {
  const [data, setData] = useState<D[]>([]);
  const [offset, setOffset] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [apiResponse, setApiResponse] = useState<ApiResponse>();

  /**
   * Fetch data
   */
  const fetchData = useCallback(
    async (firstLoad?: boolean, otherParams?: { [key: string]: unknown }) => {
      const currentOffset = firstLoad ? 0 : offset;
      
      if (firstLoad) {
        setData([]);
        setOffset(0);
      }
      
      setLoading(true);
      
      try {
        const params = {
          ...apiParams,
          ...otherParams,
          offset: currentOffset,
          limit: limit ?? LIST_RECORDS_LIMIT,
        } as P;

        const res = await apiService(params);
        setApiResponse(res);

        // Support both data.data and data.items response formats
        if (res.data) {
          const responseData = res.data as { data?: D[]; items?: D[]; total?: number };
          const info = responseData.data || responseData.items;

          if (info && Array.isArray(info)) {
            const hasMoreData = info.length >= (limit ?? LIST_RECORDS_LIMIT);
            setHasMore(hasMoreData);
            
            if (firstLoad) {
              setData(info);
              setOffset(info.length);
            } else {
              setData(prevData => [...prevData, ...info]);
              setOffset(prevOffset => prevOffset + info.length);
            }
          } else {
            setHasMore(false);
            if (firstLoad) setData([]);
          }
        } else {
          setHasMore(false);
          if (firstLoad) setData([]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setHasMore(false);
        if (firstLoad) setData([]);
      }

      setLoading(false);
    },
    [apiService, apiParams, limit, offset]
  );

  useEffect(() => {
    return () => {
      setApiResponse(undefined);
      setLoading(false);
    };
  }, []);

  /**
   * Load more data on scroll
   */
  const loadMore = useCallback(() => {
    if (hasMore && !loading) {
      fetchData(false);
    }
  }, [hasMore, loading, fetchData]);

  return {
    data,
    hasMore,
    loading,
    apiResponse,
    setData,
    loadMore,
    fetchData,
    setLoading,
  };
};

export default useInfiniteScroll;
