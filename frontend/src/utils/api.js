// Prefer env override when non-empty.
// Expo WebView injects window.__EXPO_API_BASE_URL (PC LAN IP) so the phone
// never tries localhost (which is the phone itself).
const envBase = (import.meta.env.VITE_API_BASE_URL || "").trim();

export function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    const fromExpo = (window.__EXPO_API_BASE_URL || "").trim();
    if (fromExpo) return fromExpo.replace(/\/$/, "");
  }
  if (envBase) return envBase.replace(/\/$/, "");
  if (typeof window !== "undefined" && window.location?.hostname) {
    const host = window.location.hostname;
    // Defensive: never keep localhost when running inside Expo WebView
    if (
      (host === "localhost" || host === "127.0.0.1") &&
      typeof window !== "undefined" &&
      window.ReactNativeWebView
    ) {
      return "http://192.168.43.28:9000";
    }
    return `http://${host}:9000`;
  }
  return "http://127.0.0.1:9000";
}

/** @deprecated Prefer getApiBaseUrl() so Expo injection is always respected */
export const API_BASE_URL = getApiBaseUrl();
