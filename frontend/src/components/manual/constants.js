import { API_BASE_URL } from "../../utils/api";

export { API_BASE_URL };

export const API_KEY = import.meta.env.VITE_API_KEY || "";

// Phone hotspot + YOLO can be slow; keep this generous.
export const API_REQUEST_TIMEOUT_MS = 180000;

export const REQUIRED_IMAGE_COUNT = 5;
