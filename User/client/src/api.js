import axios from "axios";

function getBaseUrl() {
  const raw =
    typeof window !== "undefined" && window._CONFIG_ ? window._CONFIG_.VITE_API_BASE_URL : "";
  return typeof raw === "string" ? raw.replace(/\/$/, "") : "";
}

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Fix multipart uploads (let the browser set the boundary)
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

export default api;
