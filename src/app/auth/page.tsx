"use client";

import BrandLogo from "@/components/brand-logo";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();

    try {
      if (mode === "sign-up") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }

      router.push("/");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) throw authError;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Google sign-in failed.");
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-visual">
          <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=1200&q=90" alt="" />
          <div className="auth-visual-copy">
            <BrandLogo variant="full" className="auth-visual-logo" />
            <p>Good style deserves<br />another chapter.</p>
            <span>PRE-LOVED. STYLE-FORWARD.</span>
          </div>
        </aside>
        <section className="auth-panel">
          <div className="auth-card">
            <BrandLogo variant="full" className="auth-brand" />
            <p className="auth-eyebrow">YOUR PRELUVD ACCOUNT</p>
            <h1>{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
            <p className="auth-intro">Sign in to continue your pre-loved journey.</p>

            <div className="auth-mode-switch" role="tablist" aria-label="Account action">
              <button type="button" role="tab" aria-selected={mode === "sign-in"} className={mode === "sign-in" ? "is-active" : ""} onClick={() => setMode("sign-in")}>Sign in</button>
              <button type="button" role="tab" aria-selected={mode === "sign-up"} className={mode === "sign-up" ? "is-active" : ""} onClick={() => setMode("sign-up")}>Create account</button>
            </div>

            <button type="button" onClick={handleGoogleLogin} className="auth-google-button">
              <span aria-hidden="true">G</span> Continue with Google
            </button>
            <div className="auth-divider"><span>or continue with email</span></div>

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === "sign-up" && (
                <label>
                  <span>Full name</span>
                  <input type="text" required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" />
                </label>
              )}
              <label>
                <span>Email address</span>
                <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </label>
              <label>
                <span>Password</span>
                <input type="password" required autoComplete={mode === "sign-in" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
              </label>
              {mode === "sign-in" && <a className="auth-forgot-link" href="/auth/forgot-password">Forgot password?</a>}
              {error && <p role="alert" className="auth-error">{error}</p>}
              <button type="submit" className="auth-submit-button" disabled={loading}>
                {loading ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p className="auth-terms">By continuing, you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
