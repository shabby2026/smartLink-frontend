import axios from "axios";
import { useAuthStore } from "../store/authStore";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4100/api",
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A plain axios instance (not `api`) so the refresh call itself never loops
// back through this response interceptor.
const refreshClient = axios.create({ baseURL: api.defaults.baseURL });

// The access token is short-lived (15 minutes) by design, so an ordinary
// session will hit a 401 from plain expiry many times a day. Rather than
// forcing a full logout each time, this swaps in a fresh access token via
// the refresh token and silently retries the original request once.
// Concurrent 401s during that window share a single in-flight refresh call
// instead of each firing their own.
let refreshPromise = null;

const doRefresh = () => {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) return Promise.reject(new Error("No refresh token."));
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/refresh", { refreshToken })
      .then((res) => {
        useAuthStore.getState().setTokens(res.data.data);
        return res.data.data.token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error;
    if (response?.status !== 401 || config?._retried || config?.url === "/auth/refresh") {
      return Promise.reject(error);
    }

    try {
      const token = await doRefresh();
      config._retried = true;
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch {
      useAuthStore.getState().logout();
      return Promise.reject(error);
    }
  }
);
