import {
  blobToBase64,
  compressImageForUpload,
} from "./compressImage";
import { API_KEY, API_REQUEST_TIMEOUT_MS } from "./constants";
import { getApiBaseUrl } from "../../utils/api";

function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  }
  try {
    const saved = localStorage.getItem("currentUser");
    if (saved) {
      const user = JSON.parse(saved);
      if (user?.token) {
        headers.Authorization = `Token ${user.token}`;
      }
    }
  } catch {
    // ignore malformed session
  }
  return headers;
}

async function postDetect(detectUrl, options) {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    API_REQUEST_TIMEOUT_MS
  );

  try {
    const res = await fetch(detectUrl, {
      ...options,
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = "";
      try {
        const data = await res.json();
        const err = data?.error;
        detail = err
          ? `: ${typeof err === "string" ? err : JSON.stringify(err)}`
          : "";
      } catch {
        detail = "";
      }
      throw new Error(`Server error ${res.status} from ${detectUrl}${detail}`);
    }

    return res.json();
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error(
        `Request timeout after ${API_REQUEST_TIMEOUT_MS / 1000}s calling ${detectUrl}.`
      );
    }
    throw new Error(`${err.message} (${detectUrl})`);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function detectDamage(file) {
  const uploadBlob = await compressImageForUpload(file);
  const detectUrl = `${getApiBaseUrl()}/api/detect/`;
  const filename =
    (file && file.name ? String(file.name).replace(/\.[^.]+$/, "") : "upload") +
    ".jpg";

  // Always JSON+base64: reliable in Expo WebView and still fine on desktop.
  const imageBase64 = await blobToBase64(uploadBlob);
  return postDetect(detectUrl, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      image_base64: imageBase64,
      filename,
      content_type: "image/jpeg",
    }),
  });
}
