export async function apiPost<T = any>(
  path: string,
  body: unknown,
  token?: string,
): Promise<T> {
  const authToken = token || getAuthToken();
  const res = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error || "Request failed");
  }
  return payload as T;
}

export async function apiGet<T = any>(
  path: string,
  token?: string,
): Promise<T> {
  const authToken = token || getAuthToken();
  const res = await fetch(path, {
    method: "GET",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error || "Request failed");
  }
  return payload as T;
}

export function setAuthToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("qe-token", token);
  }
}

export function getAuthToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("qe-token");
  }
  return null;
}

export function clearAuthToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("qe-token");
  }
}
