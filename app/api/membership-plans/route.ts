import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGymContext } from "@/lib/supabase/gym-context";

export async function GET() {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });

  const { data, error } = await supabase
    .from("membership_plans")
    .select("id,name,description,duration_days,price,is_active,created_at")
    .eq("gym_id", context.gymId)
    .order("created_at", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ plans: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (context.role !== "owner") return NextResponse.json({ error: "Only gym owners can create membership plans" }, { status: 403 });

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const durationDays = Number(body?.duration_days);
  const price = Number(body?.price);
  if (!name || name.length > 60) return NextResponse.json({ error: "Plan name is required (maximum 60 characters)" }, { status: 400 });
  if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 3650) return NextResponse.json({ error: "Duration must be between 1 and 3650 days" }, { status: 400 });
  if (!Number.isFinite(price) || price < 0 || price > 10000000) return NextResponse.json({ error: "Enter a valid plan price" }, { status: 400 });

  const { data, error } = await supabase.from("membership_plans").insert({
    gym_id: context.gymId, name, description: description || null,
    duration_days: durationDays, price, created_by: context.user.id,
  }).select("id,name,description,duration_days,price,is_active,created_at").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ plan: data }, { status: 201 });
}
