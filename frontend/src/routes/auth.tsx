import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { clearAuthTokens, setAuthTokens } from "@/lib/backendAuth";
import { toast } from "sonner";
import { Sparkles, Loader2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : "/",
  }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const passwordSchema = z.string().min(8, "At least 8 characters").max(72);
const nameSchema = z.string().trim().min(1, "Required").max(100);

function AuthPage() {
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showVerify, setShowVerify] = useState(false);
  const [showSetPassword, setShowSetPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [needsPasswordSet, setNeedsPasswordSet] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "otp-reset">("email");

  useEffect(() => {
    if (!authLoading && user) {
      navigate({ to: search.redirect || "/" });
    }
  }, [authLoading, user, navigate, search.redirect]);

  useEffect(() => {
    const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const idToken = params.get("id_token");
    const state = params.get("state");
    const expectedState = sessionStorage.getItem("google_oauth_state");
    // Avoid duplicate processing if the page triggers multiple loads/updates
    const processingKey = "google_oauth_processing";
    if (sessionStorage.getItem(processingKey) === "1") {
      console.debug("AuthPage: google oauth already processing, ignoring duplicate");
      return;
    }
    if (!idToken || !state || !expectedState || state !== expectedState) return;
    sessionStorage.setItem(processingKey, "1");

    (async () => {
      setSubmitting(true);
      let tokensSet = false;
      try {
        const res = await fetch(`${API_BASE}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || data.error || "Google sign-in failed");
        setAuthTokens(data.token, data.refreshToken);
        console.debug("Google sign-in response tokens:", { token: data.token, refreshToken: data.refreshToken });
        tokensSet = true;
        await refreshProfile().catch(() => {});
        toast.success("Welcome!");
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        sessionStorage.removeItem("google_oauth_state");
        sessionStorage.removeItem(processingKey);
        navigate({ to: search.redirect || "/" });
      } catch (err) {
        if (!tokensSet) clearAuthTokens();
        sessionStorage.removeItem(processingKey);
        toast.error(err instanceof Error ? err.message : "Google sign-in failed");
      } finally {
        setSubmitting(false);
      }
    })();
  }, [navigate, refreshProfile, search.redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const emailRes = emailSchema.safeParse(email);
      const passRes = passwordSchema.safeParse(password);
      if (!emailRes.success) throw new Error(emailRes.error.issues[0].message);
      if (!passRes.success) throw new Error(passRes.error.issues[0].message);

      const endpoint = mode === "signup" ? "/api/auth/register" : "/api/auth/login";
      const body = mode === "signup"
        ? { email: emailRes.data, password: passRes.data, fullName: nameSchema.parse(fullName) }
        : { email: emailRes.data, password: passRes.data };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));

      // Handle 403 with requiresOtp flag (login with unverified or Google-only user)
      if (res.status === 403 && data.requiresOtp) {
        setPendingEmail(body.email);
        setNeedsPasswordSet(data.needsPasswordSet || false);
        setShowVerify(true);
        toast.success(data.message || "OTP sent. Check your email.");
        return;
      }

      if (!res.ok) {
        throw new Error(data.message || data.error || "Authentication failed");
      }

      // If registration returned without tokens, assume OTP flow
      if (mode === "signup" && !data.token) {
        setPendingEmail(body.email);
        setNeedsPasswordSet(false);
        setShowVerify(true);
        toast.success(data.message || "OTP sent. Check your email.");
        return;
      }

      setAuthTokens(data.token, data.refreshToken);

      await refreshProfile();
      toast.success(mode === "signup" ? "Welcome! Account created." : "Welcome back!");
      navigate({ to: search.redirect || "/" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
      clearAuthTokens();
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setVerifying(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail || email, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "OTP verification failed");

      // If password needs to be set (Google-only user), show password form
      if (data.needsPasswordSet || data.requiresPasswordEntry) {
        setShowVerify(false);
        setShowSetPassword(true);
        toast.success("OTP verified. Please set your password.");
        return;
      }

      // Otherwise, OTP verified and user is ready to login
      setAuthTokens(data.token, data.refreshToken);
      await refreshProfile();
      toast.success("Account verified — welcome!");
      setShowVerify(false);
      navigate({ to: search.redirect || "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail || email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Resend failed");
      toast.success(data.message || "OTP resent");
      if (data.otp) toast.success(`OTP (dev): ${data.otp}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Resend failed");
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const passRes = passwordSchema.safeParse(newPassword);
      if (!passRes.success) throw new Error(passRes.error.issues[0].message);

      const res = await fetch(`${API_BASE}/api/auth/set-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail || email, password: passRes.data }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Failed to set password");

      setAuthTokens(data.token, data.refreshToken);
      await refreshProfile();
      toast.success("Password set successfully — welcome!");
      setShowSetPassword(false);
      navigate({ to: search.redirect || "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set password");
    } finally {
      setVerifying(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const emailRes = emailSchema.safeParse(email);
      if (!emailRes.success) throw new Error(emailRes.error.issues[0].message);

      const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailRes.data }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Forgot password request failed");

      setPendingEmail(emailRes.data);
      setOtp("");
      setForgotStep("otp-reset");
      toast.success(data.message || "OTP sent to your email");
      if (data.otp) toast.success(`OTP (dev): ${data.otp}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Forgot password request failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const passRes = passwordSchema.safeParse(newPassword);
      if (!passRes.success) throw new Error(passRes.error.issues[0].message);

      const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, otp, newPassword: passRes.data }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Password reset failed");

      toast.success(data.message || "Password reset successfully. Please sign in.");
      // Reset forgot password flow
      setMode("login");
      setEmail("");
      setPassword("");
      setOtp("");
      setNewPassword("");
      setPendingEmail("");
      setForgotStep("email");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleGoogle = async () => {
    if (!GOOGLE_CLIENT_ID) {
        const data = await res.json().catch(() => ({}));
      return;
    }
    const state = crypto.randomUUID();
    const nonce = crypto.randomUUID();
    sessionStorage.setItem("google_oauth_state", state);
    const redirectUri = window.location.origin + "/auth";
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: "id_token",
      scope: "openid email profile",
      nonce,
      state,
      prompt: "select_account",
    });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Placely</span>
        </Link>

        <div className="rounded-2xl border border-border bg-card p-7 shadow-elevated">
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "login" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset password"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login"
              ? "Sign in to continue your placement prep."
              : mode === "signup"
              ? "Start preparing for TCS, Infosys, Wipro & more."
              : "Enter your email to receive a password reset code."}
          </p>

          <button
            onClick={handleGoogle}
            disabled={submitting || mode === "forgot"}
            className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-border bg-surface text-sm font-medium transition-colors hover:bg-surface-elevated disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.83z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/>
            </svg>
            Continue with Google
          </button>

          {mode !== "forgot" && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          <form
            onSubmit={
              mode === "forgot"
                ? forgotStep === "email"
                  ? handleForgotPassword
                  : handleResetPassword
                : handleSubmit
            }
            className="space-y-3"
          >
            {mode === "signup" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Full name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                  placeholder="Aarav Rao"
                  autoComplete="name"
                />
              </div>
            )}
            {mode !== "forgot" || forgotStep === "email" ? (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                    placeholder="you@college.edu"
                    autoComplete="email"
                    required
                  />
                </div>
                {mode !== "forgot" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                      placeholder="At least 8 characters"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      required
                      minLength={8}
                    />
                  </div>
                )}
              </>
            ) : null}

            {mode === "forgot" && forgotStep === "otp-reset" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Enter OTP</label>
                  <input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                    placeholder="123456"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">New password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting || verifying}
              className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-primary text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {(submitting || verifying) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === "forgot" ? (forgotStep === "email" ? "Send Reset Code" : "Reset Password") : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          {mode === "forgot" && forgotStep === "otp-reset" && (
            <button
              type="button"
              onClick={() => {
                setOtp("");
                setNewPassword("");
                setForgotStep("email");
              }}
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-input bg-surface text-sm font-medium"
            >
              Change email
            </button>
          )}

          {showVerify && (
            <form onSubmit={handleVerifyOtp} className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Enter OTP</label>
                <input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                  placeholder="123456"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={verifying} className="flex-1 inline-flex h-10 items-center justify-center rounded-lg bg-gradient-primary text-sm font-medium text-primary-foreground">
                  {verifying ? "Verifying..." : "Verify OTP"}
                </button>
                <button type="button" onClick={handleResend} className="inline-flex h-10 items-center justify-center rounded-lg border border-input bg-surface px-4 text-sm">
                  Resend
                </button>
              </div>
            </form>
          )}

          {showSetPassword && (
            <form onSubmit={handleSetPassword} className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Set Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                />
              </div>
              <button
                type="submit"
                disabled={verifying}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-primary text-sm font-medium text-primary-foreground"
              >
                {verifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {verifying ? "Setting..." : "Set Password & Login"}
              </button>
            </form>
          )}

          <div className="mt-5 space-y-2 text-center text-xs text-muted-foreground">
            {mode === "forgot" ? (
              <p>
                Remember your password?{" "}
                <button
                  onClick={() => {
                    setMode("login");
                    setEmail("");
                    setPassword("");
                    setOtp("");
                    setNewPassword("");
                    setForgotStep("email");
                  }}
                  className="font-medium text-foreground hover:underline"
                >
                  Sign in
                </button>
              </p>
            ) : (
              <>
                <p>
                  {mode === "login" ? "New to Placely?" : "Already have an account?"}{" "}
                  <button
                    onClick={() => setMode(mode === "login" ? "signup" : "login")}
                    className="font-medium text-foreground hover:underline"
                  >
                    {mode === "login" ? "Create an account" : "Sign in"}
                  </button>
                </p>
                {mode === "login" && (
                  <p>
                    <button
                      onClick={() => {
                        setMode("forgot");
                        setEmail("");
                        setPassword("");
                        setOtp("");
                        setNewPassword("");
                        setForgotStep("email");
                      }}
                      className="font-medium text-foreground hover:underline"
                    >
                      Forgot password?
                    </button>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
