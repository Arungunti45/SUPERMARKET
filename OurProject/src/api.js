import axios from "axios";
import { API_BASE_URL } from "./config";

/**
 * Shared Axios instance configured with the backend base URL and
 * automatic Bearer token injection from localStorage.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((cfg) => {
  try {
    const raw = localStorage.getItem("userToken");
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed?.token) {
      cfg.headers.Authorization = `Bearer ${parsed.token}`;
    }
  } catch {
    // ignore malformed localStorage
  }
  return cfg;
});

export default api;
