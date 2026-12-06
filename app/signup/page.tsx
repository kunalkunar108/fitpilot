"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const supabase = createClient();
    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      },
    });
    setLoading(false);

    if (signupError) {
      setError(signupError.message);
      return;
    }

    if (data.session) {
      router.replace("/onboarding");
      router.refresh();
      return;
    }

    setMessage("Account created. Check your email to confirm your address, then sign in.");
  }

  return (
    <main className="min-h-screen bg-[#f6f8fb] px-5 py-12 flex items-center justify-center">
      <section className="w-full max-w-md rounded-2xl border border-[#e9edf3] bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#6558e8] text-xl font-black text-white">F</div>
          <div><div className="text-xl font-bold tracking-tight text-[#182230]">FitPilot</div><div className="text-xs tracking-[.18em] text-[#9aa3b1]">GYM MANAGEMENT</div></div>
        </div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#8a94a4]">Get started</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#182230]">Create your account</h1>
        <p className="mt-2 text-sm text-[#7c8798]">Set up your gym workspace in a few steps.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-[#344054]">Full name
            <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="Your name" />
          </label>
          <label className="block text-sm font-semibold text-[#344054]">Email
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="you@example.com" />
          </label>
          <label className="block text-sm font-semibold text-[#344054]">Password
            <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="At least 8 characters" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>}
          <button disabled={loading} className="w-full rounded-lg bg-[#6558e8] px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-[#7c8798]">Already registered? <Link className="font-bold text-[#6558e8]" href="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
