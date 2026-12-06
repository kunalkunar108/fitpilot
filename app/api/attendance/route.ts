import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGymContext } from "@/lib/supabase/gym-context";

function indiaDayBounds() {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const start = new Date(`${today}T00:00:00+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { today, start: start.toISOString(), end: end.toISOString() };
}

export async function GET() {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff", "trainer"].includes(context.role ?? "")) {
    return NextResponse.json({ error: "You do not have permission to view attendance" }, { status: 403 });
  }

  const { start, end } = indiaDayBounds();
  const { data: records, error } = await supabase
    .from("attendance_records")
    .select("id,member_id,check_in_at,check_out_at,method")
    .eq("gym_id", context.gymId)
    .gte("check_in_at", start)
    .lt("check_in_at", end)
    .order("check_in_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const [countResult, insideResult] = await Promise.all([
    supabase.from("attendance_records").select("id", { count: "exact", head: true })
      .eq("gym_id", context.gymId).gte("check_in_at", start).lt("check_in_at", end),
    supabase.from("attendance_records").select("id", { count: "exact", head: true })
      .eq("gym_id", context.gymId).gte("check_in_at", start).lt("check_in_at", end).is("check_out_at", null),
  ]);
  if (countResult.error) return NextResponse.json({ error: countResult.error.message }, { status: 400 });
  if (insideResult.error) return NextResponse.json({ error: insideResult.error.message }, { status: 400 });

  const memberIds = [...new Set((records ?? []).map((record) => record.member_id))];
  let memberMap = new Map<string, { full_name: string; member_code: string; phone: string | null }>();
  if (memberIds.length) {
    const { data: members, error: memberError } = await supabase
      .from("members")
      .select("id,full_name,member_code,phone")
      .eq("gym_id", context.gymId)
      .in("id", memberIds);
    if (memberError) return NextResponse.json({ error: memberError.message }, { status: 400 });
    memberMap = new Map((members ?? []).map((member) => [member.id, member]));
  }

  const todayRecords = (records ?? []).map((record) => ({
    ...record,
    member: memberMap.get(record.member_id) ?? null,
  }));

  return NextResponse.json({
    records: todayRecords,
    todayCount: todayRecords.length,
    currentlyInside: todayRecords.filter((record) => !record.check_out_at).length,
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff", "trainer"].includes(context.role ?? "")) {
    return NextResponse.json({ error: "You do not have permission to record attendance" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const memberId = typeof body?.member_id === "string" ? body.member_id : "";
  if (!memberId) return NextResponse.json({ error: "Select a member to check in" }, { status: 400 });

  const { data: member, error: memberError } = await supabase
    .from("members")
    .select("id,full_name,status")
    .eq("id", memberId)
    .eq("gym_id", context.gymId)
    .maybeSingle();

  if (memberError || !member) return NextResponse.json({ error: memberError?.message ?? "Member not found in this gym" }, { status: 404 });
  if (member.status !== "active") return NextResponse.json({ error: "This member is not active and cannot check in" }, { status: 409 });

  const { today } = indiaDayBounds();
  const { data: subscription, error: subscriptionError } = await supabase
    .from("member_subscriptions")
    .select("id")
    .eq("gym_id", context.gymId)
    .eq("member_id", memberId)
    .eq("status", "active")
    .gte("ends_on", today)
    .order("ends_on", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (subscriptionError) return NextResponse.json({ error: subscriptionError.message }, { status: 400 });
  if (!subscription) return NextResponse.json({ error: "Membership is expired or inactive. Renew the membership before check-in." }, { status: 409 });

  const { data: existing, error: existingError } = await supabase
    .from("attendance_records")
    .select("id")
    .eq("gym_id", context.gymId)
    .eq("member_id", memberId)
    .gte("check_in_at", new Date(`${today}T00:00:00+05:30`).toISOString())
    .is("check_out_at", null)
    .limit(1)
    .maybeSingle();

  if (existingError) return NextResponse.json({ error: existingError.message }, { status: 400 });
  if (existing) return NextResponse.json({ error: "This member is already checked in" }, { status: 409 });

  const { data: record, error } = await supabase
    .from("attendance_records")
    .insert({
      gym_id: context.gymId,
      member_id: memberId,
      method: "manual",
      marked_by: context.user.id,
    })
    .select("id,member_id,check_in_at,check_out_at,method")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ record: { ...record, member: { id: member.id, full_name: member.full_name } } }, { status: 201 });
}
export async function PATCH(request: Request) {
  const supabase = await createClient();
  const context = await getGymContext(supabase);
  if (!context.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!context.gymId) return NextResponse.json({ error: "Create a gym workspace first" }, { status: 409 });
  if (!["owner", "staff", "trainer"].includes(context.role ?? "")) {
    return NextResponse.json({ error: "You do not have permission to update attendance" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const attendanceId = typeof body?.attendance_id === "string" ? body.attendance_id : "";
  if (!attendanceId) return NextResponse.json({ error: "Attendance record is required" }, { status: 400 });

  const { data, error } = await supabase
    .from("attendance_records")
    .update({ check_out_at: new Date().toISOString() })
    .eq("id", attendanceId)
    .eq("gym_id", context.gymId)
    .is("check_out_at", null)
    .select("id,member_id,check_in_at,check_out_at,method")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Open attendance record not found" }, { status: 409 });
  return NextResponse.json({ record: data });
}
