import { api } from "./api";

export const getPermissions = () => api.get("/admin/permissions").then((r) => r.data);
export const getUsers = () => api.get("/admin/users").then((r) => r.data);
export const createUser = (payload) => api.post("/admin/users", payload).then((r) => r.data);
export const updateUser = (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data);
export const resetUserPassword = (id) => api.post(`/admin/users/${id}/reset-password`).then((r) => r.data);
