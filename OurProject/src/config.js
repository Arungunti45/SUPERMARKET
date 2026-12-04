// Unified API Configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://mymern-e51y.onrender.com";

export const LOCAL_API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export const config = {
  API_BASE_URL,
  LOCAL_API_URL,
};

export default config;
