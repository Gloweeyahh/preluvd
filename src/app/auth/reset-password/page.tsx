"use client";

import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) throw updateError;

      router.push("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8f8] px-6 py-16">
      <div className="w-full max-w-md rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
          Preluvd
        </p>
        <h1 className="mt-4 text-3xl font-black text-[#1a1a1a]">Choose a new password</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">New password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
              placeholder="••••••••"
            />
          </div>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#b63d5f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}
