import { api } from "./api";

// Active countries only — for the link-creation country picker.
export const getCountries = () => api.get("/countries").then((r) => r.data);

// SuperAdmin management — includes INACTIVE rows too.
export const getAllCountries = () => api.get("/admin/countries").then((r) => r.data);

export const updateCountryStatus = (id, status) =>
  api.patch(`/admin/countries/${id}`, { status }).then((r) => r.data);
