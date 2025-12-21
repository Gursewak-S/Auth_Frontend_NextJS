/**
 * Common interfaces for infinite scroll functionality
 */
import ApiResponse from "./IApiResponse";

export interface IUseInfiniteScrollParams<P> {
  apiService: (params: P) => Promise<ApiResponse>;
  limit?: number;
  apiParams?: Partial<P>;
}

export interface IUseInfiniteScrollReturn<D> {
  data: D[];
  hasMore: boolean;
  loading: boolean;
  apiResponse?: ApiResponse;
  setData: (data: D[]) => void;
  loadMore: () => void;
  fetchData: (firstLoad?: boolean, otherParams?: { [key: string]: unknown }) => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export interface UsersApiParams {
  limit?: number;
  offset?: number;
  search?: string;
  filter?: string;
}
