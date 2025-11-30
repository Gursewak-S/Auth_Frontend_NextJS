"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import { store, persistor } from "@/lib/store";
import { initializeAuth } from "@/lib/slices/authSlice";

/**
 * Providers component for Next.js App Router
 * Wraps the app with Redux Provider and PersistGate
 */
export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize auth state from storage when the app starts
    store.dispatch(initializeAuth());
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        {children}
      </PersistGate>
    </Provider>
  );
}
