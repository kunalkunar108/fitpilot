import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGymContext } from "@/lib/supabase/gym-context";

function monthStart() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(new Date());
  return new Date(`${parts}-01T00:00:00+05:30`).toISOString();
}

export async function GET() {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff"].includes(context.role ?? "")) return NextResponse.json({ error: "You do not have permission to view payments" }, { status: 403 });

  const since = monthStart();
  const [recentResult, monthResult] = await Promise.all([
    supabase.from("payments")
      .select("id,member_id,member_subscription_id,amount,method,status,reference_number,paid_at,created_at,notes")
      .eq("gym_id", context.gymId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("payments")
      .select("amount,method")
      .eq("gym_id", context.gymId)
      .eq("status", "paid")
      .gte("paid_at", since),
  ]);
  if (recentResult.error) return NextResponse.json({ error: recentResult.error.message }, { status: 400 });
  if (monthResult.error) return NextResponse.json({ error: monthResult.error.message }, { status: 400 });

  const records = recentResult.data ?? [];
  const memberIds = [...new Set(records.map((record) => record.member_id))];
  let memberMap = new Map<string, { full_name: string; member_code: string }>();
  if (memberIds.length) {
    const { data, error } = await supabase.from("members")
      .select("id,full_name,member_code")
      .eq("gym_id", context.gymId)
      .in("id", memberIds);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    memberMap = new Map((data ?? []).map((member) => [member.id, member]));
  }

  const monthly = monthResult.data ?? [];
  const total = (method?: string) => monthly
    .filter((row) => !method || row.method === method)
    .reduce((sum, row) => sum + Number(row.amount), 0);

  return NextResponse.json({
    payments: records.map((record) => ({ ...record, member: memberMap.get(record.member_id) ?? null })),
    summary: { total: total(), cash: total("cash"), upi: total("upi"), count: monthly.length },
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff"].includes(context.role ?? "")) return NextResponse.json({ error: "You do not have permission to record payments" }, { status: 403 });

  const body = await request.json().catch(() => null);
  const memberId = typeof body?.member_id === "string" ? body.member_id : "";
  const amount = Number(body?.amount);
  const method = typeof body?.method === "string" ? body.method.toLowerCase() : "";
  const reference = typeof body?.reference_number === "string" ? body.reference_number.trim() : "";
  const notes = typeof body?.notes === "string" ? body.notes.trim() : "";

  if (!memberId) return NextResponse.json({ error: "Select a member" }, { status: 400 });
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return NextResponse.json({ error: "Enter a valid payment amount" }, { status: 400 });
  if (!["cash", "upi"].includes(method)) return NextResponse.json({ error: "Payment method must be Cash or UPI" }, { status: 400 });

  const { data: member, error: memberError } = await supabase.from("members")
    .select("id,full_name")
    .eq("id", memberId)
    .eq("gym_id", context.gymId)
    .maybeSingle();
  if (memberError || !member) return NextResponse.json({ error: memberError?.message ?? "Member not found in this gym" }, { status: 404 });

  const { data: subscription, error: subscriptionError } = await supabase.from("member_subscriptions")
    .select("id")
    .eq("gym_id", context.gymId)
    .eq("member_id", memberId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (subscriptionError) return NextResponse.json({ error: subscriptionError.message }, { status: 400 });

  const { data: payment, error } = await supabase.from("payments")
    .insert({
      gym_id: context.gymId,
      member_id: memberId,
      member_subscription_id: subscription?.id ?? null,
      amount,
      currency: "INR",
      method,
      status: "paid",
      reference_number: reference || null,
      paid_at: new Date().toISOString(),
      received_by: context.user.id,
      notes: notes || null,
    })
    .select("id,member_id,member_subscription_id,amount,method,status,reference_number,paid_at,created_at,notes")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ payment: { ...payment, member: { full_name: member.full_name } } }, { status: 201 });
}
