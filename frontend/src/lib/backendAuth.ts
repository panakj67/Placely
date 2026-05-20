export type AuthUser = { id: string; email: string; fullName?: string | null; roles?: string[] };

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export function getAuthToken() {
  const t = localStorage.getItem("auth_token");
  console.debug("backendAuth.getAuthToken ->", !!t, t ? `len=${t.length}` : null);
  return t;
}

export function getRefreshToken() {
  const r = localStorage.getItem("refresh_token");
  console.debug("backendAuth.getRefreshToken ->", !!r, r ? `len=${r.length}` : null);
  return r;
}

export function setAuthTokens(token: string, refreshToken?: string | null) {
  console.debug("backendAuth.setAuthTokens ->", { tokenLen: token ? token.length : 0, hasRefresh: !!refreshToken });
  localStorage.setItem("auth_token", token);
  if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
  else localStorage.removeItem("refresh_token");
}

export function clearAuthTokens() {
  console.debug("backendAuth.clearAuthTokens");
  localStorage.removeItem("auth_token");
  localStorage.removeItem("refresh_token");
}

export async function fetchMe(): Promise<AuthUser | null> {
  const token = getAuthToken();
  if (!token) return null;

  const parseUser = async (res: Response) => {
    const user = await res.json();
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName ?? null,
      roles: user.roles ?? [],
    } as AuthUser;
  };

  console.debug("backendAuth.fetchMe -> requesting /api/auth/me with token len", token.length);
  let res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  // OAuth logins can occasionally hit a short-lived access-token timing mismatch.
  // Retry via refresh token once before treating session as invalid.
  if (res.status === 401) {
    const refreshToken = getRefreshToken();
    console.debug("backendAuth.fetchMe -> received 401, hasRefresh:", !!refreshToken);
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        if (refreshed?.token) {
          console.debug("backendAuth.fetchMe -> refresh succeeded, tokenLen", String(refreshed.token).length);
          setAuthTokens(String(refreshed.token), refreshed.refreshToken ?? null);
          res = await fetch(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${String(refreshed.token)}` },
          });
        }
      }
    }
  }

  if (!res.ok) return null;
  return parseUser(res);
}

export async function requireAuthUser() {
  return fetchMe();
}

export function authHeaders(): HeadersInit {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
