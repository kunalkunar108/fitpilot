import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGymContext } from "@/lib/supabase/gym-context";

function memberStatus(memberStatus: string, subscription?: { status: string; ends_on: string } ) {
  if (memberStatus !== "active") return "Expired";
  if (!subscription) return "Pending";
  if (subscription.status !== "active" || subscription.ends_on < new Date().toISOString().slice(0, 10)) return "Expired";
  const daysLeft = Math.ceil((new Date(subscription.ends_on).getTime() - Date.now()) / 86400000);
  return daysLeft <= 7 ? "Expiring" : "Active";
}

function toClientMember(row: any, subscription?: any) {
  const fullName = row.full_name ?? "Member";
  return {
    id: row.id,
    name: fullName,
    phone: row.phone ?? "",
    email: row.email ?? "",
    plan: subscription?.plan_name_snapshot ?? "No active plan",
    joined: row.joined_on,
    expiry: subscription?.ends_on ?? "—",
    amount: Number(subscription?.amount ?? 0),
    status: memberStatus(row.status, subscription),
    initials: fullName.split(/\s+/).map((part: string) => part[0]).slice(0, 2).join("").toUpperCase(),
  };
}

export async function GET() {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });

  const { data: rows, error } = await supabase
    .from("members")
    .select("id,full_name,phone,email,joined_on,status")
    .eq("gym_id", context.gymId)
    .order("joined_on", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const ids = (rows ?? []).map((row) => row.id);
  let subscriptions: any[] = [];
  if (ids.length) {
    const result = await supabase
      .from("member_subscriptions")
      .select("id,member_id,plan_name_snapshot,starts_on,ends_on,amount,status,created_at")
      .eq("gym_id", context.gymId)
      .in("member_id", ids)
      .order("created_at", { ascending: false });
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 400 });
    subscriptions = result.data ?? [];
  }

  const latestByMember = new Map<string, any>();
  for (const subscription of subscriptions) {
    if (!latestByMember.has(subscription.member_id)) latestByMember.set(subscription.member_id, subscription);
  }

  return NextResponse.json({ members: (rows ?? []).map((row) => toClientMember(row, latestByMember.get(row.id))) });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff"].includes(context.role ?? "")) {
    return NextResponse.json({ error: "You do not have permission to add members" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const fullName = typeof body?.full_name === "string" ? body.full_name.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const planName = typeof body?.plan_name === "string" ? body.plan_name.trim() : "";

  if (!fullName || !phone) {
    return NextResponse.json({ error: "Full name and phone number are required" }, { status: 400 });
  }

  let plan: any = null;
  if (planName) {
    const { data, error } = await supabase
      .from("membership_plans")
      .select("id,name,duration_days,price")
      .eq("gym_id", context.gymId)
      .eq("name", planName)
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) return NextResponse.json({ error: error?.message ?? "Selected membership plan was not found" }, { status: 400 });
    plan = data;
  }

  const { data: member, error: memberError } = await supabase
    .from("members")
    .insert({
      gym_id: context.gymId,
      member_code: `FP-${Date.now().toString(36).toUpperCase()}`,
      full_name: fullName,
      phone,
      email: email || null,
      created_by: context.user.id,
    })
    .select("id,full_name,phone,email,joined_on,status")
    .single();

  if (memberError) return NextResponse.json({ error: memberError.message }, { status: 400 });

  let subscription: any = null;
  if (plan) {
    const start = new Date();
    const end = new Date(start);
    end.setDate(end.getDate() + Number(plan.duration_days));
    const { data, error } = await supabase
      .from("member_subscriptions")
      .insert({
        gym_id: context.gymId,
        member_id: member.id,
        plan_id: plan.id,
        plan_name_snapshot: plan.name,
        starts_on: start.toISOString().slice(0, 10),
        ends_on: end.toISOString().slice(0, 10),
        amount: plan.price,
        status: "active",
        created_by: context.user.id,
      })
      .select("id,member_id,plan_name_snapshot,starts_on,ends_on,amount,status,created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: "Member was created, but membership activation failed: " + error.message, member: toClientMember(member) }, { status: 207 });
    }
    subscription = data;
  }

  return NextResponse.json({ member: toClientMember(member, subscription) }, { status: 201 });
}
