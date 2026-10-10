"use client";

import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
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
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
      }

      router.push("/home");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8f8] px-6 py-16">
      <div className="w-full max-w-md rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Preluvd
          </p>
          <h1 className="mt-3 text-3xl font-black text-[#1a1a1a]">
            {mode === "sign-in" ? "Welcome back" : "Create your account"}
          </h1>
        </div>

        <div className="mb-6 flex rounded-full bg-[#fce8e8] p-1">
          <button
            type="button"
            onClick={() => setMode("sign-in")}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === "sign-in" ? "bg-white text-[#1a1a1a] shadow-sm" : "text-[#6a5050]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("sign-up")}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === "sign-up" ? "bg-white text-[#1a1a1a] shadow-sm" : "text-[#6a5050]"
            }`}
          >
            Sign up
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#f0d8d8] bg-white px-4 py-3 text-sm font-semibold text-[#1a1a1a] transition hover:bg-[#fff5f5]"
        >
          <span>G</span>
          Continue with Google
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#f0d8d8]" />
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#a07070]">or</span>
          <div className="h-px flex-1 bg-[#f0d8d8]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none transition focus:border-[#c94b6b]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none transition focus:border-[#c94b6b]"
              placeholder="••••••••"
            />
          </div>

          {mode === "sign-in" ? (
            <div className="text-right">
              <a href="/auth/forgot-password" className="text-sm font-medium text-[#c94b6b]">
                Forgot password?
              </a>
            </div>
          ) : null}

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#b63d5f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </main>
  );
}
