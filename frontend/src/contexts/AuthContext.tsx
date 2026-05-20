import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authHeaders, clearAuthTokens, fetchMe } from "@/lib/backendAuth";

type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  college: string | null;
  branch: string | null;
  graduation_year: number | null;
  target_companies: string[];
  is_premium?: boolean;
};

type AuthUser = { id: string; email?: string | null };
type Session = { access_token: string };

type AuthContextValue = {
  user: AuthUser | null;
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const me = await fetchMe();
      if (!me) {
        setProfile(null);
        setIsAdmin(false);
        setUser(null);
        setSession(null);
        return;
      }
      setUser({ id: me.id, email: me.email ?? null });
      setSession({ access_token: localStorage.getItem("auth_token") || "" });
      setIsAdmin((me.roles ?? []).includes("admin"));

      const res = await fetch(`${API_BASE}/api/profiles/me`, { headers: authHeaders() });
      if (res.ok) {
        const p = await res.json();
        setProfile({
          id: p.id,
          full_name: p.fullName ?? null,
          avatar_url: p.avatarUrl ?? null,
          college: p.college ?? null,
          branch: p.branch ?? null,
          graduation_year: p.graduationYear ?? null,
          target_companies: p.targetCompanies ?? [],
        });
      }
    } catch {
      // Keep auth state stable on transient network issues.
    }
  };

  useEffect(() => {
    loadProfile().finally(() => setLoading(false));
  }, []);

  const signOut = async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, { method: "POST", headers: authHeaders() });
    } catch {
      // ignore
    }
    clearAuthTokens();
    setUser(null);
    setSession(null);
    setProfile(null);
    setIsAdmin(false);
  };

  const refreshProfile = async () => {
    await loadProfile();
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, isAdmin, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
