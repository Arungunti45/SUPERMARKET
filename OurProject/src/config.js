// Unified API Configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://supermarket-jn89.onrender.com";

export const LOCAL_API_URL =
  import.meta.env.VITE_API_URL || "https://supermarket-jn89.onrender.com";

export const config = {
  API_BASE_URL,
  LOCAL_API_URL,
};

export default config;
