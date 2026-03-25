import axios from "axios";

// Using Docker local mapping when accessing from frontend dev server
// When accessing via container use NEXT_PUBLIC_API_URL or relative routes.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const apiClient = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: {
        "Content-Type": "application/json",
    },
});

export const authApiClient = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: {
        "Content-Type": "application/json",
    },
});

// A simple interceptor to attach bearer token
authApiClient.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        // Basic mock logic. In prod, use HTTP-only cookies or NextAuth.
        const token = localStorage.getItem("prerender_session_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});
