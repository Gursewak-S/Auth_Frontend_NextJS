import secureStorage from "./secureStorage";

/**
 * Custom storage engine for Redux Persist using SecureLS
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

interface ReduxPersistStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const secureReduxStorage: ReduxPersistStorage = {
  /**
   * Get item from secure storage for Redux Persist
   */
  getItem: async (key: string): Promise<string | null> => {
    try {
      return secureStorage.getItem(key);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to get item from secure storage";
      console.error("SecureReduxStorage getItem error:", errorMessage);
      return null;
    }
  },

  /**
   * Set item in secure storage for Redux Persist
   */
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      secureStorage.setItem(key, value);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to set item in secure storage";
      console.error("SecureReduxStorage setItem error:", errorMessage);
      throw error;
    }
  },

  /**
   * Remove item from secure storage for Redux Persist
   */
  removeItem: async (key: string): Promise<void> => {
    try {
      secureStorage.removeItem(key);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to remove item from secure storage";
      console.error("SecureReduxStorage removeItem error:", errorMessage);
      throw error;
    }
  },
};

export default secureReduxStorage;
