import SecureLS from "secure-ls";

/**
 * Secure storage utilities using SecureLS for token encryption
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

// Define SecureLS types since @types/secure-ls doesn't exist
interface SecureLSConfig {
  encodingType?: string;
  isCompression?: boolean;
  encryptionSecret?: string;
}

interface SecureLSInstance {
  set(key: string, value: unknown): void;
  get(key: string): unknown;
  remove(key: string): void;
  removeAll(): void;
}

interface SecureStorageInterface {
  setItem(key: string, value: string): void;
  getItem(key: string): string | null;
  removeItem(key: string): void;
  clear(): void;
}

class SecureStorage implements SecureStorageInterface {
  private secureLS: SecureLSInstance | null = null;

  constructor() {
    // Only initialize SecureLS on the client side
    if (typeof window !== "undefined") {
      const config: SecureLSConfig = {
        encodingType: "aes", // Use AES encryption
        isCompression: true, // Enable compression
        encryptionSecret: process.env.NEXT_PUBLIC_ENCRYPTION_SECRET || "oauth-app-secret-key-2024",
      };

      this.secureLS = new (SecureLS as unknown as new (config: SecureLSConfig) => SecureLSInstance)(
        config
      );
    }
  }

  /**
   * Store an item securely with encryption
   * @param key - Storage key
   * @param value - Value to store
   */
  setItem(key: string, value: string): void {
    if (typeof window === "undefined") return; // Skip on server side
    
    try {
      if (this.secureLS) {
        this.secureLS.set(key, value);
      } else {
        localStorage.setItem(key, value);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to store item securely";
      console.error("SecureStorage setItem error:", errorMessage);
      // Fallback to regular localStorage if SecureLS fails
      localStorage.setItem(key, value);
    }
  }

  /**
   * Retrieve an item securely with decryption
   * @param key - Storage key
   * @returns Decrypted value or null
   */
  getItem(key: string): string | null {
    if (typeof window === "undefined") return null; // Skip on server side
    
    try {
      if (this.secureLS) {
        const value = this.secureLS.get(key);
        return value ? String(value) : null;
      } else {
        return localStorage.getItem(key);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to retrieve item securely";
      console.error("SecureStorage getItem error:", errorMessage);
      // Fallback to regular localStorage if SecureLS fails
      return localStorage.getItem(key);
    }
  }

  /**
   * Remove an item securely
   * @param key - Storage key
   */
  removeItem(key: string): void {
    if (typeof window === "undefined") return; // Skip on server side
    
    try {
      if (this.secureLS) {
        this.secureLS.remove(key);
      } else {
        localStorage.removeItem(key);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to remove item securely";
      console.error("SecureStorage removeItem error:", errorMessage);
      // Fallback to regular localStorage if SecureLS fails
      localStorage.removeItem(key);
    }
  }

  /**
   * Clear all items from secure storage
   */
  clear(): void {
    if (typeof window === "undefined") return; // Skip on server side
    
    try {
      if (this.secureLS) {
        this.secureLS.removeAll();
      } else {
        localStorage.clear();
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to clear secure storage";
      console.error("SecureStorage clear error:", errorMessage);
      // Fallback to regular localStorage if SecureLS fails
      localStorage.clear();
    }
  }
}

// Create and export a singleton instance
const secureStorage = new SecureStorage();
export default secureStorage;

// Export the class for testing purposes
export { SecureStorage };
