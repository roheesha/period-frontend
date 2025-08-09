// src/api/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

export const API_BASE = "http://127.0.0.1:8000/api";

export const api = axios.create({ baseURL: API_BASE });

// add token if it's missing; avoid replacing headers object
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("fertility_access");
    if (token) {
        // Axios v1: headers may be AxiosHeaders (has .set) or a plain object
        const h = config.headers as any;
        if (h?.set) {
            h.set("Authorization", `Bearer ${token}`);
        } else {
            // mutate key only; don't replace the whole headers object
            (config.headers as Record<string, any>) = config.headers || {};
            (config.headers as Record<string, any>)["Authorization"] = `Bearer ${token}`;
        }
    }
    return config;
});

// Optional: helper to make DRF errors readable
const parseApiError = (err: any): string => {
    const e = err as AxiosError<any>;
    const data = e.response?.data;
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
    return e.message || "Request failed.";
};

export const fetchCycles = async () => {
    try {
        const { data } = await api.get("/cycles/");
        return data;
    } catch (err) {
        console.error("fetchCycles error:", (err as any)?.response?.data || err);
        throw new Error(parseApiError(err));
    }
};

export const createCycle = async (payload: {
    start_date: string;
    cycle_length: number;
    period_length: number;
    notes?: string;
}) => {
    try {
        const { data } = await api.post("/cycles/", payload);
        return data;
    } catch (err) {
        console.error("createCycle error:", (err as any)?.response?.data || err);
        throw new Error(parseApiError(err));
    }
};
