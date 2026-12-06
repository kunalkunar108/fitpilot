"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function checkWorkspace() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }
      const { data: gyms, error: gymsError } = await supabase
        .from("gyms")
        .select("id")
        .order("created_at", { ascending: true })
        .limit(1);
      if (!active) return;
      if (gymsError) setError(gymsError.message);
      else if (gyms?.length) router.replace("/");
      setChecking(false);
    }
    checkWorkspace();
    return () => { active = false; };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setLoading(false);
      setError("Your session expired. Please sign in again.");
      router.replace("/login");
      return;
    }

    const baseSlug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "my-gym";
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 6)}`;
    const { error: createError } = await supabase.from("gyms").insert({
      name: name.trim(),
      slug,
      city: city.trim() || null,
      state: state.trim() || null,
      created_by: user.id,
    });

    setLoading(false);
    if (createError) {
      setError(createError.message);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  if (checking) return <main className="min-h-screen grid place-items-center text-sm text-slate-500">Preparing your workspace...</main>;

  return (
    <main className="min-h-screen bg-[#f6f8fb] px-5 py-12 flex items-center justify-center">
      <section className="w-full max-w-lg rounded-2xl border border-[#e9edf3] bg-white p-8 shadow-sm">
        <div className="text-sm font-bold text-[#6558e8]">FITPILOT SETUP</div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#182230]">Create your gym workspace</h1>
        <p className="mt-2 text-sm leading-6 text-[#7c8798]">Your account will become the owner of this gym. You can invite staff and trainers later.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-[#344054]">Gym name
            <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="e.g. FitZone Gym" />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#344054]">City
              <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="City" />
            </label>
            <label className="block text-sm font-semibold text-[#344054]">State
              <input value={state} onChange={(e) => setState(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dce2ea] px-3 py-3 text-sm outline-none focus:border-[#6558e8]" placeholder="State" />
            </label>
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-lg bg-[#6558e8] px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? "Creating workspace..." : "Create gym workspace"}</button>
        </form>
      </section>
    </main>
  );
}
