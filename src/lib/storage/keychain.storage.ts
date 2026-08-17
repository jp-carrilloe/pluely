import { getItem, saveItem, removeItem } from "tauri-plugin-keychain";
import { safeLocalStorage } from "./helper";

const KEYCHAIN_PREFIX = "pluely_api_key_";

/**
 * Check if running within native Tauri desktop environment
 */
export const isTauriDesktop = (): boolean => {
  return (
    typeof window !== "undefined" &&
    Boolean((window as any).__TAURI_INTERNALS__)
  );
};

/**
 * Securely store an API key in the macOS Keychain (with local storage fallback)
 */
export async function setSecureApiKey(
  providerId: string,
  apiKey: string
): Promise<void> {
  const normalizedKey = `${KEYCHAIN_PREFIX}${providerId.toLowerCase().trim()}`;

  // Always mirror in safeLocalStorage for fast sync and non-tauri contexts
  if (!apiKey || apiKey.trim() === "") {
    safeLocalStorage.removeItem(normalizedKey);
  } else {
    safeLocalStorage.setItem(normalizedKey, apiKey.trim());
  }

  // Save to native macOS Keychain if running in desktop app
  if (isTauriDesktop()) {
    try {
      if (!apiKey || apiKey.trim() === "") {
        await removeItem(normalizedKey);
      } else {
        await saveItem(normalizedKey, apiKey.trim());
      }
    } catch (err) {
      console.warn("Keychain storage warning:", err);
    }
  }
}

/**
 * Retrieve an API key from macOS Keychain (or local storage fallback)
 */
export async function getSecureApiKey(
  providerId: string
): Promise<string | null> {
  const normalizedKey = `${KEYCHAIN_PREFIX}${providerId.toLowerCase().trim()}`;

  // If in desktop Tauri, attempt retrieval from native macOS Keychain first
  if (isTauriDesktop()) {
    try {
      const keychainVal = await getItem(normalizedKey);
      if (keychainVal && typeof keychainVal === "string" && keychainVal.trim() !== "") {
        return keychainVal;
      }
    } catch (err) {
      // Fallback silently
    }
  }

  // Fallback to local storage
  return safeLocalStorage.getItem(normalizedKey);
}

/**
 * Remove an API key from macOS Keychain and local storage
 */
export async function removeSecureApiKey(providerId: string): Promise<void> {
  const normalizedKey = `${KEYCHAIN_PREFIX}${providerId.toLowerCase().trim()}`;
  safeLocalStorage.removeItem(normalizedKey);

  if (isTauriDesktop()) {
    try {
      await removeItem(normalizedKey);
    } catch {
      // Ignore
    }
  }
}
