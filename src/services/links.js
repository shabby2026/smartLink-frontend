import { api } from "./api";

export const createLink = (payload) => api.post("/links", payload).then((r) => r.data);

export const checkSlugAvailability = (slug) =>
  api.get("/links/check-slug", { params: { slug } }).then((r) => r.data);

export const getLinks = ({ page = 1, limit = 20, search = "", status = "" } = {}) =>
  api.get("/links", { params: { page, limit, search, status } }).then((r) => r.data);

export const getLinkById = (id) => api.get(`/links/${id}`).then((r) => r.data);

export const updateLink = (id, payload) => api.patch(`/links/${id}`, payload).then((r) => r.data);

export const archiveLink = (id) => api.delete(`/links/${id}`).then((r) => r.data);

export const getLinkAnalytics = (id, { from, to } = {}) =>
  api.get(`/links/${id}/analytics`, { params: { from, to } }).then((r) => r.data);

export const getRecentClicks = (id, { page = 1, limit = 20 } = {}) =>
  api.get(`/links/${id}/clicks`, { params: { page, limit } }).then((r) => r.data);

export const getAccountSummary = () => api.get("/account/summary").then((r) => r.data);

export const getAnalyticsOverview = ({ days = 30 } = {}) =>
  api.get("/analytics/overview", { params: { days } }).then((r) => r.data);

// The QR endpoint needs the Authorization header, so it can't be a plain
// <img src>; fetch it as a blob and hand the caller an object URL instead.
export const getLinkQrCodeUrl = (id) =>
  api.get(`/links/${id}/qr`, { responseType: "blob" }).then((r) => URL.createObjectURL(r.data));

export const shortUrlFor = (slug) =>
  `${(import.meta.env.VITE_REDIRECT_BASE_URL || "http://localhost:4100").replace(/\/$/, "")}/${slug}`;
