import { create } from "zustand";

const STORAGE_KEY = "smartlink_auth";

const EMPTY = { token: null, refreshToken: null, account: null };

const loadPersisted = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
};

export const useAuthStore = create((set, get) => ({
  ...loadPersisted(),
  setAuth: ({ token, refreshToken, account }) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, refreshToken, account }));
    set({ token, refreshToken, account });
  },
  // Called after a silent /auth/refresh exchange — rotates both tokens
  // without touching the cached account object.
  setTokens: ({ token, refreshToken }) => {
    const { account } = get();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, refreshToken, account }));
    set({ token, refreshToken });
  },
  updateAccount: (account) => {
    const { token, refreshToken } = get();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, refreshToken, account }));
    set({ account });
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    set(EMPTY);
  },
}));
