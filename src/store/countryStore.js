import { create } from "zustand";
import { getCountries } from "../services/countries";

// Active countries, fetched once and shared across the app — the country
// picker and the pages that build/parse "+<dialCode> <number>" strings
// (CreateLink, LinkDetail) both read from here instead of each fetching
// their own copy.
export const useCountryStore = create((set, get) => ({
  countries: [],
  loaded: false,
  loading: false,
  ensureLoaded: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    try {
      const res = await getCountries();
      set({ countries: res.data || [], loaded: true });
    } catch {
      set({ countries: [] });
    } finally {
      set({ loading: false });
    }
  },
}));
