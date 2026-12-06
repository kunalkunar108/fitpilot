"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    const next = searchParams.get("next");
    router.replace(next?.startsWith("/") ? next : "/onboarding");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#f6f8fb] px-5 py-12 flex items-center justify-center">
      <section className="w-full max-w-md rounded-2xl border border-[#e9edf3] bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#6558e8] text-xl font-black text-white">F</div>
          <div><div className="text-xl font-bold tracking-tight text-[#182230]">FitPilot</div><div className="text-xs tracking-[.18em] text-[#9aa3b1]">GYM MANAGEMENT</div></div>
        </div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#8a94a4]">Welcome back</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#182230]">Sign in to FitPilot</h1>
        <p className="mt-2 text-sm text-[#7c8798]">Manage your gym from one place.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-[#344054]">Email
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="you@example.com" />
          </label>
          <label className="block text-sm font-semibold text-[#344054]">Password
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="Your password" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-lg bg-[#6558e8] px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-[#7c8798]">New to FitPilot? <Link className="font-bold text-[#6558e8]" href="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<main className="min-h-screen grid place-items-center text-sm text-slate-500">Loading...</main>}><LoginForm /></Suspense>;
}
