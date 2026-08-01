import { apiGet, apiPost, clearAuthToken, setAuthToken } from "./api";

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  referralCode: string;
  verified: boolean;
  status: string;
  identityVerified?: boolean;
  identityVerifiedAt?: string | null;
  demoBalance?: number | null;
  liveBalance?: number | null;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export async function signupUser(payload: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  referralCode?: string;
}) {
  const response = await apiPost<AuthResponse>("/api/auth/signup", payload);
  if (response?.token) {
    setAuthToken(response.token);
  }
  return response;
}

export async function loginUser(payload: { email: string; password: string }) {
  const response = await apiPost<AuthResponse>("/api/auth/login", payload);
  if (response?.token) {
    setAuthToken(response.token);
  }
  return response;
}

export async function forgotPassword(payload: { email: string }) {
  return apiPost<{ message: string }>("/api/auth/forgot-password", payload);
}

export async function resetPassword(payload: {
  token: string;
  password: string;
}) {
  return apiPost<{ message: string }>("/api/auth/reset-password", payload);
}

export async function fetchCurrentUser() {
  // With httpOnly cookie auth, server reads cookie and returns the user
  try {
    const response = await apiGet<{ user: AuthUser }>("/api/auth/me");
    return response.user;
  } catch {
    return null;
  }
}

export async function signOut() {
  try {
    await apiPost("/api/auth/logout", {});
  } catch {
    // ignore errors
  }
  clearAuthToken();
}
