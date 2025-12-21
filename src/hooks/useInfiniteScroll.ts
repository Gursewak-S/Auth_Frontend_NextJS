import { useCallback, useEffect, useState } from "react";

import {
	IUseInfiniteScrollParams,
	IUseInfiniteScrollReturn,
} from "@/interfaces/commonInterfaces";
import { LIST_RECORDS_LIMIT } from "@/constants/commonConstant";
import ApiResponse from "@/interfaces/IApiResponse";

const useInfiniteScroll = <P, D>({
	apiService,
	limit = LIST_RECORDS_LIMIT,
	apiParams,
}: IUseInfiniteScrollParams<P>): IUseInfiniteScrollReturn<D> => {
	const [data, setData] = useState<D[]>([]);
	const [offset, setOffset] = useState<number>(0);
	const [hasMore, setHasMore] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);
	const [apiResponse, setApiResponse] = useState<ApiResponse>();
	const [currentParams, setCurrentParams] = useState<{ [key: string]: unknown }>({});

	/**
	 * Fetch data
	 */
	const fetchData = useCallback(
		async (firstLoad?: boolean, otherParams?: { [key: string]: unknown }) => {
			if (firstLoad) {
				setData([]);
				setOffset(0);
				// Store current parameters for loadMore
				setCurrentParams(otherParams || {});
			}
			setLoading(true);
			try {
				const currentOffset = firstLoad ? 0 : offset;
				const res = await apiService({
					...apiParams,
					...otherParams,
					offset: currentOffset,
					limit: limit ? limit : LIST_RECORDS_LIMIT,
				} as P);

				setApiResponse(res);
				
				// Support both data.data and data.items response formats
				if (res.data) {
					const responseData = res.data as { data?: D[]; items?: D[] };
					const info = responseData.data || responseData.items;
					
					if (info && Array.isArray(info)) {
						if (info.length < (limit ?? LIST_RECORDS_LIMIT)) {
							setHasMore(false);
						} else {
							setHasMore(true);
						}
						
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
			fetchData(false, currentParams);
		}
	}, [hasMore, loading, fetchData, currentParams]);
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
