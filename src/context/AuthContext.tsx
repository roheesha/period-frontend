// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";
import { User, AuthState } from "../types";

interface AuthContextType extends AuthState {
  login: (identifier: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    userData: Partial<User> & {
      password2?: string;
      confirmPassword?: string;
      username?: string;
      life_stage?: string;
    }
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  forgotPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---- Config ----
// Use env when possible: set VITE_API_BASE=http://127.0.0.1:8000/api in .env
const API_BASE =
  (import.meta as any)?.env?.VITE_API_BASE?.trim?.() ||
  "http://127.0.0.1:8000/api";

const LS_USER = "fertility_tracker_user";
const LS_ACCESS = "fertility_access";
const LS_REFRESH = "fertility_refresh";

// Base axios config
axios.defaults.baseURL = API_BASE;
axios.defaults.timeout = 15000; // helpful to surface network issues faster
console.log("[Auth] API_BASE =", axios.defaults.baseURL);

function setAxiosAuth(access: string | null) {
  if (access) axios.defaults.headers.common.Authorization = `Bearer ${access}`;
  else delete axios.defaults.headers.common.Authorization;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};

const normalizeUser = (raw: any, fallbackEmail?: string): User => ({
  id: String(raw?.id ?? raw?.pk ?? Date.now()),
  email: raw?.email ?? fallbackEmail ?? "",
  age: Number(raw?.age ?? 0),
  bmi: raw?.bmi == null || raw?.bmi === "" ? 0 : Number(raw?.bmi),
  life_stage: raw?.life_stage ?? "reproductive",
  tracking_duration_months: Number(raw?.tracking_duration_months ?? 0),
  created_at: raw?.created_at ?? new Date().toISOString(),
});

export function parseApiError(err: any): string {
  const data = err?.response?.data;
  if (typeof data === "string") return data;
  if (data?.detail) return String(data.detail);
  if (data && typeof data === "object") {
    try {
      const parts = Object.entries(data).map(([k, v]: any) =>
        Array.isArray(v) ? `${k}: ${v.join(" ")}` : `${k}: ${String(v)}`
      );
      if (parts.length) return parts.join(" | ");
    } catch { }
  }
  return err?.message || "Request failed.";
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // ---- Restore session on load
  useEffect(() => {
    const storedUser = localStorage.getItem(LS_USER);
    const access = localStorage.getItem(LS_ACCESS);
    if (storedUser && access) {
      try {
        setAxiosAuth(access);
        const user = JSON.parse(storedUser) as User;
        setAuthState({ isAuthenticated: true, user, loading: false });
      } catch {
        localStorage.removeItem(LS_USER);
        localStorage.removeItem(LS_ACCESS);
        localStorage.removeItem(LS_REFRESH);
        setAxiosAuth(null);
        setAuthState({ isAuthenticated: false, user: null, loading: false });
      }
    } else {
      setAxiosAuth(null);
      setAuthState({ isAuthenticated: false, user: null, loading: false });
    }
  }, []);

  // ---- Auto-refresh on 401
  useEffect(() => {
    const id = axios.interceptors.response.use(
      (r) => r,
      async (error) => {
        const original = error.config as any;
        if (error?.response?.status === 401 && !original?._retry) {
          original._retry = true;
          const refresh = localStorage.getItem(LS_REFRESH);
          if (!refresh) {
            logout();
            return Promise.reject(error);
          }
          try {
            const { data } = await axios.post(
              "/auth/refresh/",
              { refresh },
              { headers: { Authorization: undefined } }
            );
            const newAccess = data?.access as string;
            if (!newAccess) throw new Error("No access in refresh response");
            localStorage.setItem(LS_ACCESS, newAccess);
            setAxiosAuth(newAccess);
            original.headers = {
              ...(original.headers || {}),
              Authorization: `Bearer ${newAccess}`,
            };
            return axios.request(original);
          } catch (e) {
            logout();
            return Promise.reject(e);
          }
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(id);
  }, []);

  // ---- LOGIN (DRF typically expects "username" + "password")
  const login = async (identifier: string, password: string): Promise<boolean> => {
    const username = identifier.trim(); // can be a username or an email-as-username

    const save = (data: any, fallbackEmail?: string) => {
      const access = data?.access;
      const refresh = data?.refresh;
      if (!access || !refresh) throw new Error("Tokens missing");
      localStorage.setItem(LS_ACCESS, access);
      localStorage.setItem(LS_REFRESH, refresh);
      setAxiosAuth(access);
      const user = data?.user
        ? normalizeUser(data.user)
        : normalizeUser({ email: data?.email ?? fallbackEmail }, data?.email ?? fallbackEmail);
      localStorage.setItem(LS_USER, JSON.stringify(user));
      setAuthState({ isAuthenticated: true, user, loading: false });
    };

    try {
      console.log("[Auth] POST", axios.defaults.baseURL + "/auth/login/");
      const res = await axios.post(
        "/auth/login/",
        { username, password },
        { headers: { Authorization: undefined } }
      );
      const emailGuess = /\S+@\S+\.\S+/.test(username) ? username : undefined;
      save(res.data, emailGuess);
      return true;
    } catch (e: any) {
      console.error(
        "[Auth] Login failed",
        e?.message,
        e?.code,
        e?.response?.status,
        e?.response?.data
      );
      return false;
    }
  };

  // ---- REGISTER
  const register = async (
    email: string,
    password: string,
    userData: Partial<User> & {
      password2?: string;
      confirmPassword?: string;
      username?: string;
      life_stage?: string;
    }
  ): Promise<boolean> => {
    try {
      const username = (userData.username ?? email.split("@")[0]).trim();

      const payload: any = {
        username,
        email: email.trim(),
        password,
        password2: userData.confirmPassword ?? userData.password2 ?? password,
        age: userData.age != null ? Number(userData.age) : null,
        bmi:
          (userData as any).bmi === "" || userData.bmi == null
            ? null
            : Number(userData.bmi),
        life_stage: userData.life_stage ?? (userData as any).lifeStage ?? "reproductive",
      };

      console.log("[Auth] POST", axios.defaults.baseURL + "/auth/register/", payload);
      const { data } = await axios.post("/auth/register/", payload, {
        headers: { Authorization: undefined },
      });

      // If your register response returns tokens + user
      const access = data?.access;
      const refresh = data?.refresh;
      const rawUser = data?.user ?? (data?.email ? data : undefined);

      if (access && refresh && rawUser) {
        localStorage.setItem(LS_ACCESS, access);
        localStorage.setItem(LS_REFRESH, refresh);
        setAxiosAuth(access);

        // Merge submitted profile fields so Profile screen shows them immediately
        const merged = {
          ...rawUser,
          age: payload.age,
          bmi: payload.bmi,
          life_stage: payload.life_stage,
        };

        const user = normalizeUser(merged, email);
        localStorage.setItem(LS_USER, JSON.stringify(user));
        setAuthState({ isAuthenticated: true, user, loading: false });
        return true;
      }

      // Otherwise, try immediate login with the same credentials
      const ok = await login(email, password);
      return ok;
    } catch (e: any) {
      console.error(
        "[Auth] Registration error",
        e?.message,
        e?.code,
        e?.response?.status,
        e?.response?.data
      );
      // Re-throw so the Register page can show field errors from DRF
      throw e;
    }
  };

  const logout = () => {
    localStorage.removeItem(LS_USER);
    localStorage.removeItem(LS_ACCESS);
    localStorage.removeItem(LS_REFRESH);
    setAxiosAuth(null);
    setAuthState({ isAuthenticated: false, user: null, loading: false });
  };

  const updateUser = (userData: Partial<User>) => {
    if (!authState.user) return;
    const updated = { ...authState.user, ...userData };
    localStorage.setItem(LS_USER, JSON.stringify(updated));
    setAuthState((p) => ({ ...p, user: updated }));
  };

  const forgotPassword = async (_email: string) => {
    await new Promise((r) => setTimeout(r, 300));
    return true;
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    forgotPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
export default AuthContext;
