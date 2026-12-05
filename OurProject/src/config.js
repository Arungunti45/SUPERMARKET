// Unified API Configuration
const DEFAULT_API = import.meta.env.DEV
  ? "http://localhost:5000"
  : import.meta.env.VITE_API_URL || "https://supermarket-jn89.onrender.com";

export const API_BASE_URL = DEFAULT_API;

export const LOCAL_API_URL = DEFAULT_API;

export const config = {
  API_BASE_URL,
  LOCAL_API_URL,
};

export default config;
