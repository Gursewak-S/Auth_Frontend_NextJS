import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

import { authAPI } from "@/lib/api";
import { User } from "@/types";

import { AppRootState } from "../store";

/**
 * Users management Redux slice with TypeScript for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

interface UsersState {
  users: User[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: string;
  hasMore: boolean;
  total: number;
  offset: number;
  limit: number;
}

// Initial state
const initialState: UsersState = {
  users: [],
  loading: false,
  loadingMore: false,
  error: null,
  searchTerm: "",
  statusFilter: "all",
  hasMore: true,
  total: 0,
  offset: 0,
  limit: 10,
};

// Async thunk to fetch users (initial load or reset)
export const fetchUsers = createAsyncThunk<
  {
    users: User[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  },
  { reset?: boolean; search?: string; filter?: string },
  { rejectValue: string; state: AppRootState }
>(
  "users/fetchUsers",
  async (params, { rejectWithValue, getState }) => {
    try {
      const { users: usersState } = getState();
      const { reset = false, search = "", filter = "" } = params;
      
      const offset = reset ? 0 : usersState.offset;
      const result = await authAPI.getAllUsers({
        limit: usersState.limit,
        offset,
        search,
        filter,
      });
      
      // Transform API response to match Redux slice expected format
      return {
        users: result.data.data,
        pagination: result.pagination,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch users";
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to load more users (infinite scroll)
export const loadMoreUsers = createAsyncThunk<
  {
    users: User[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  },
  { search?: string; filter?: string },
  { rejectValue: string; state: AppRootState }
>(
  "users/loadMore",
  async (params, { rejectWithValue, getState }) => {
    try {
      const { users: usersState } = getState();
      const { search = "", filter = "" } = params;
      
      if (!usersState.hasMore || usersState.loadingMore) {
        return {
          users: [],
          pagination: {
            total: usersState.total,
            limit: usersState.limit,
            offset: usersState.offset,
            hasMore: usersState.hasMore,
          },
        };
      }
      
      const nextOffset = usersState.offset + usersState.limit;
      const result = await authAPI.getAllUsers({
        limit: usersState.limit,
        offset: nextOffset,
        search,
        filter,
      });
      
      // Transform API response to match Redux slice expected format
      return {
        users: result.data.data,
        pagination: result.pagination,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to load more users";
      return rejectWithValue(errorMessage);
    }
  }
);

// Create the users slice
const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setStatusFilter: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch users cases (initial load or reset)
    builder.addCase(fetchUsers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchUsers.fulfilled, (state, action) => {
      state.loading = false;
      state.users = action.payload.users;
      state.total = action.payload.pagination.total;
      state.offset = action.payload.pagination.offset;
      state.hasMore = action.payload.pagination.hasMore;
    });
    builder.addCase(fetchUsers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string || "Failed to fetch users";
    });

    // Load more users cases (infinite scroll)
    builder.addCase(loadMoreUsers.pending, (state) => {
      state.loadingMore = true;
      state.error = null;
    });
    builder.addCase(loadMoreUsers.fulfilled, (state, action) => {
      state.loadingMore = false;
      if (action.payload.users.length > 0) {
        state.users = [...state.users, ...action.payload.users];
        state.offset = action.payload.pagination.offset;
        state.hasMore = action.payload.pagination.hasMore;
      }
    });
    builder.addCase(loadMoreUsers.rejected, (state, action) => {
      state.loadingMore = false;
      state.error = action.payload as string || "Failed to load more users";
    });
  },
});

export const { setSearchTerm, setStatusFilter, clearError } = usersSlice.actions;
export default usersSlice.reducer;
