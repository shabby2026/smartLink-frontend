import { api } from "./api";

export const login = (payload) => api.post("/auth/login", payload).then((r) => r.data);
// Called with { refreshToken } — fire-and-forget by the caller is fine
// since local state gets cleared regardless of whether this succeeds.
export const logout = (refreshToken) => api.post("/auth/logout", { refreshToken }).then((r) => r.data);
export const getMe = () => api.get("/auth/me").then((r) => r.data);
export const updateMe = (payload) => api.patch("/auth/me", payload).then((r) => r.data);
export const changePassword = (payload) => api.post("/auth/change-password", payload).then((r) => r.data);
export const forgotPassword = (email) => api.post("/auth/forgot-password", { email }).then((r) => r.data);
export const resetPassword = (token, password) =>
  api.post("/auth/reset-password", { token, password }).then((r) => r.data);
