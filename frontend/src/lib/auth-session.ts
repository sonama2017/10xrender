import axios from "axios";

import { authApiClient, apiClient } from "@/lib/api";

const TOKEN_STORAGE_KEY = "prerender_session_token";
const RAW_API_KEY_STORAGE_KEY = "prerender_demo_api_key";
const DEMO_EMAIL = "test@example.com";
const DEMO_PASSWORD = "password123";

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredRawApiKey() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(RAW_API_KEY_STORAGE_KEY);
}

export function persistSessionToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function persistRawApiKey(rawKey: string) {
  localStorage.setItem(RAW_API_KEY_STORAGE_KEY, rawKey);
}

export function clearStoredRawApiKey() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RAW_API_KEY_STORAGE_KEY);
}

export function clearLocalWorkspace() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  clearStoredRawApiKey();
}

function isUnauthorizedError(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

async function provisionDemoUser() {
  try {
    await apiClient.post("/users/register", {
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      plan: "free",
    });
  } catch {
    // Demo user may already exist.
  }
}

async function loginDemoUser() {
  await provisionDemoUser();
  return loginWithPassword(DEMO_EMAIL, DEMO_PASSWORD);
}

async function ensureAuthenticatedSession() {
  const token = getStoredToken();

  if (!token) {
    return loginDemoUser();
  }

  try {
    await authApiClient.get("/users/me");
    return token;
  } catch (error) {
    if (!isUnauthorizedError(error)) throw error;
    clearLocalWorkspace();
    return loginDemoUser();
  }
}

export async function loginWithPassword(email: string, password: string) {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await apiClient.post("/users/token", formData, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  const token = response.data.access_token as string;
  persistSessionToken(token);
  clearStoredRawApiKey();
  return token;
}

export async function ensureDemoWorkspace() {
  let token = await ensureAuthenticatedSession();

  let rawApiKey = getStoredRawApiKey();
  if (!rawApiKey) {
    try {
      const response = await authApiClient.post("/keys", {
        name: "Dashboard demo key",
        daily_limit: 5000,
      });
      rawApiKey = response.data.raw_key as string;
      persistRawApiKey(rawApiKey);
    } catch (error) {
      if (!isUnauthorizedError(error)) throw error;
      clearLocalWorkspace();
      token = await loginDemoUser();

      const response = await authApiClient.post("/keys", {
        name: "Dashboard demo key",
        daily_limit: 5000,
      });
      rawApiKey = response.data.raw_key as string;
      persistRawApiKey(rawApiKey);
    }
  }

  return { token, rawApiKey };
}