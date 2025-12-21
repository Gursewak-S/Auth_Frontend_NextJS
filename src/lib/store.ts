import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";

import secureReduxStorage from "@/utils/secureReduxStorage";

import authReducer from "./slices/authSlice";
import usersReducer from "./slices/usersSlice";

/**
 * Redux store configuration with persistence for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// Configure Redux Persist with secure storage
const persistConfig = {
  key: "root", // key for secure storage
  storage: secureReduxStorage,
  whitelist: ["auth"], // only persist auth, not users data
};

// Combine all reducers
const rootReducer = combineReducers({
  auth: authReducer,
  users: usersReducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure the store
export const store = configureStore({
  reducer: persistedReducer,
  // Redux Toolkit includes thunk middleware by default
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore non-serializable values in the redux-persist actions
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
  devTools: process.env.NODE_ENV !== "production",
});

// Create persistor
export const persistor = persistStore(store);

// Export types for TypeScript
export type AppDispatch = typeof store.dispatch;
export type AppRootState = ReturnType<typeof store.getState>;
