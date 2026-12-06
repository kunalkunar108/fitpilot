"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, CreditCard,
  Download, Dumbbell, Ellipsis, FileBarChart, Filter, LayoutDashboard,
  Menu, MessageCircle, Plus, Search, Settings, ShieldCheck, Users,
  UserRoundCog, Wallet, X, TrendingUp, Send, Smartphone, Building2,
  UserPlus, IndianRupee, ClipboardList, BarChart3, LogOut, Eye, Edit,
  Trash2, CheckCircle2, AlertCircle, CalendarCheck, QrCode, Receipt,
  SlidersHorizontal, Mail, Phone, MapPin, LockKeyhole, Crown, Zap
} from "lucide-react";

type Plan = { id: string; name: string; description: string | null; duration_days: number; price: number; is_active: boolean };
type Member = { id: string | number; name: string; phone: string; email: string; plan: string; joined: string; expiry: string; amount: number; status: "Active" | "Expiring" | "Expired" | "Pending"; initials: string };\ntype AttendanceRecord = { id: string; member_id: string; check_in_at: string; check_out_at: string | null; method: string; member: { id: string; full_name: string; member_code: string; phone: string | null } | null };
const initialMembers: Member[] = [
  { id: 1, name: "Aarav Sharma", phone: "+91 98765 43210", email: "aarav.sharma@email.com", plan: "Premium · 3 months", joined: "08 Sep 2026", expiry: "08 Dec 2026", amount: 4500, status: "Expiring", initials: "AS" },
  { id: 2, name: "Priya Verma", phone: "+91 98765 43211", email: "priya.verma@email.com", plan: "Standard · 1 month", joined: "09 Nov 2026", expiry: "09 Dec 2026", amount: 1200, status: "Expiring", initials: "PV" },
  { id: 3, name: "Rohan Gupta", phone: "+91 98765 43212", email: "rohan.gupta@email.com", plan: "Premium · 6 months", joined: "14 Jun 2026", expiry: "14 Dec 2026", amount: 8400, status: "Active", initials: "RG" },
  { id: 4, name: "Ananya Singh", phone: "+91 98765 43213", email: "ananya.singh@email.com", plan: "Basic · 1 month", joined: "15 Nov 2026", expiry: "15 Dec 2026", amount: 800, status: "Active", initials: "AS" },
  { id: 5, name: "Vivaan Patel", phone: "+91 98765 43214", email: "vivaan.patel@email.com", plan: "Standard · 3 months", joined: "01 Aug 2026", expiry: "01 Nov 2026", amount: 3300, status: "Expired", initials: "VP" },
  { id: 6, name: "Isha Das", phone: "+91 98765 43215", email: "isha.das@email.com", plan: "Premium · 1 month", joined: "20 Nov 2026", expiry: "20 Dec 2026", amount: 1600, status: "Active", initials: "ID" },
  { id: 7, name: "Kabir Mehta", phone: "+91 98765 43216", email: "kabir.mehta@email.com", plan: "Basic · 1 month", joined: "22 Nov 2026", expiry: "22 Dec 2026", amount: 800, status: "Active", initials: "KM" },
];
const navGroups = [
  { label: "WORKSPACE", items: [{ name: "Overview", icon: LayoutDashboard }, { name: "Members", icon: Users }, { name: "Memberships", icon: ShieldCheck }, { name: "Attendance", icon: CalendarDays }, { name: "Payments", icon: Wallet }] },
  { label: "MANAGEMENT", items: [{ name: "Staff & Trainers", icon: UserRoundCog }, { name: "WhatsApp Alerts", icon: MessageCircle }, { name: "Reports", icon: FileBarChart }] },
  { label: "PREFERENCES", items: [{ name: "Settings", icon: Settings }, { name: "Help & Support", icon: CircleHelp }] },
];

const staff = [{ name: "Rahul Kumar", role: "Gym Manager", phone: "+91 98111 11111", status: "Active", initials: "RK" }, { name: "Neha Singh", role: "Front Desk", phone: "+91 98222 22222", status: "Active", initials: "NS" }, { name: "Amit Das", role: "Trainer", phone: "+91 98333 33333", status: "Active", initials: "AD" }, { name: "Sneha Roy", role: "Trainer", phone: "+91 98444 44444", status: "Invited", initials: "SR" }];
const payments = [{ id: "FP-1024", member: "Rohan Gupta", date: "06 Dec 2026", method: "UPI", amount: 8400, status: "Paid" }, { id: "FP-1023", member: "Ananya Singh", date: "05 Dec 2026", method: "Cash", amount: 800, status: "Paid" }, { id: "FP-1022", member: "Priya Verma", date: "04 Dec 2026", method: "UPI", amount: 1200, status: "Paid" }, { id: "FP-1021", member: "Vivaan Patel", date: "03 Dec 2026", method: "Cash", amount: 3300, status: "Paid" }];
const currency = (n: number) => "₹" + n.toLocaleString("en-IN");
const initials = (name: string) => name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();

function Status({ value }: { value: string }) {
  const styles: Record<string, string> = { Active: "bg-emerald-50 text-emerald-700", Paid: "bg-emerald-50 text-emerald-700", Expiring: "bg-amber-50 text-amber-700", Expired: "bg-rose-50 text-rose-700", Pending: "bg-slate-100 text-slate-600", Invited: "bg-blue-50 text-blue-700", Delivered: "bg-emerald-50 text-emerald-700", Scheduled: "bg-violet-50 text-violet-700", Failed: "bg-rose-50 text-rose-700" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[value] || "bg-slate-100 text-slate-600"}`}>{value}</span>;
}
function Button({ children, onClick, variant = "primary", type = "button" }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost"; type?: "button" | "submit" }) {
  const cls = variant === "primary" ? "bg-[#6558e8] text-white hover:bg-[#5548d4]" : variant === "secondary" ? "border border-[#e7ebf1] bg-white text-[#536071] hover:bg-slate-50" : "text-[#7b8797] hover:bg-slate-100";
  return <button type={type} onClick={onClick} className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition ${cls}`}>{children}</button>;
}
function Field({ label, placeholder, value, onChange, type = "text" }: { label: string; placeholder?: string; value?: string; onChange?: (v: string) => void; type?: string }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-[#667085]">{label}</span><input type={type} value={value} onChange={e => onChange?.(e.target.value)} placeholder={placeholder} className="h-10 w-full rounded-lg border border-[#e5e9f0] bg-white px-3 text-xs outline-none focus:border-[#a9a1ff] focus:ring-2 focus:ring-[#6558e8]/10" /></label>;
}
function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="eyebrow">{eyebrow}</div><h1 className="page-title">{title}</h1><p className="mt-2 text-xs text-[#8993a2]">{description}</p></div>{action}</div>;
}
function Stat({ label, value, note, icon: Icon, tone = "violet" }: { label: string; value: string; note: string; icon: any; tone?: string }) {
  const tones: Record<string, string> = { violet: "bg-violet-50 text-violet-600", green: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600", blue: "bg-blue-50 text-blue-600" };
  return <div className="panel p-5"><div className="flex items-center justify-between"><span className="stat-label">{label}</span><span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon size={17}/></span></div><div className="mt-3 text-[26px] font-extrabold tracking-tight text-[#202b3c]">{value}</div><div className="mt-2 text-[10px] text-[#9aa3b1]">{note}</div></div>;
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [members, setMembers] = useState<Member[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<Plan[]>([]);
  const [planName, setPlanName] = useState("");
  const [planDuration, setPlanDuration] = useState("30");
  const [planPrice, setPlanPrice] = useState("");
  const [planDescription, setPlanDescription] = useState("");
  const [membersLoading, setMembersLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState("");
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPlan, setMemberPlan] = useState("Standard · 1 month");
  const [noticeOn, setNoticeOn] = useState(true);
  const [days, setDays] = useState(["7", "3", "1", "0"]);
  const [template, setTemplate] = useState("Hi {{name}}, your {{gym}} membership expires on {{expiry}}. Renew today to continue your fitness journey!");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [period, setPeriod] = useState("This month");
  const [staffTab, setStaffTab] = useState("All");
  const [settingsTab, setSettingsTab] = useState("Gym profile");
  const [attendanceMode, setAttendanceMode] = useState("Manual check-in");\n  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);\n  const [attendanceStats, setAttendanceStats] = useState({ todayCount: 0, currentlyInside: 0 });\n  const [attendanceMemberId, setAttendanceMemberId] = useState("");\n  const [attendanceLoading, setAttendanceLoading] = useState(false);\n  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [newPayment, setNewPayment] = useState({ member: "Aarav Sharma", amount: "1200", method: "UPI" });

  const visibleMembers = useMemo(() => members.filter(m => (filter === "All" || m.status === filter) && (m.name.toLowerCase().includes(search.toLowerCase()) || m.phone.includes(search) || m.email.toLowerCase().includes(search.toLowerCase()))), [members, filter, search]);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const addMember = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!memberName.trim() || !memberPhone.trim()) return;
  try {
    const response = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: memberName.trim(), phone: memberPhone.trim(), email: memberEmail.trim(), plan_name: memberPlan }),
    });
    const payload = await response.json();
    if (!response.ok && response.status !== 207) { notify(payload.error || "Could not add member"); return; }
    if (payload.member) setMembers(current => [payload.member, ...current]);
    setModal(""); setMemberName(""); setMemberPhone(""); setMemberEmail("");
    notify(response.status === 207 ? "Member saved; membership activation needs attention" : "Member saved to your gym workspace");
  } catch { notify("Could not connect to the FitPilot backend"); }
};
  const createPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/membership-plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: planName, duration_days: Number(planDuration), price: Number(planPrice), description: planDescription }) });
      const payload = await response.json();
      if (!response.ok) { notify(payload.error || "Could not create plan"); return; }
      setMembershipPlans(current => [...current, payload.plan]);
      setPlanName(""); setPlanDuration("30"); setPlanPrice(""); setPlanDescription(""); setModal("");
      notify("Membership plan saved to your gym");
    } catch { notify("Could not connect to the FitPilot backend"); }
  };
  const sendReminder = (m: Member) => { setSent([...sent, String(m.id)]); notify("Demo reminder queued for " + m.name); };
  const changePage = (name: string) => { setActive(name); setMobileNav(false); setSearch(""); setFilter("All"); };\n  const loadAttendance = async () => {\n    setAttendanceLoading(true);\n    try {\n      const response = await fetch("/api/attendance", { cache: "no-store" });\n      const payload = await response.json();\n      if (!response.ok) throw new Error(payload.error || "Unable to load attendance");\n      setAttendanceRecords(payload.records ?? []);\n      setAttendanceStats({ todayCount: payload.todayCount ?? 0, currentlyInside: payload.currentlyInside ?? 0 });\n    } catch (error) { notify(error instanceof Error ? error.message : "Unable to load attendance"); }\n    finally { setAttendanceLoading(false); }\n  };\n  const checkOutAttendance = async (attendanceId: string) => {
    try {
      const response = await fetch("/api/attendance", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ attendance_id: attendanceId }) });
      const payload = await response.json();
      if (!response.ok) { notify(payload.error || "Could not check out member"); return; }
      notify("Member checked out successfully");
      await loadAttendance();
    } catch { notify("Could not connect to the attendance service"); }
  };
  const recordAttendance = async () => {\n    if (!attendanceMemberId) { notify("Select a member first"); return; }\n    setAttendanceSubmitting(true);\n    try {\n      const response = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ member_id: attendanceMemberId }) });\n      const payload = await response.json();\n      if (!response.ok) { notify(payload.error || "Could not record check-in"); return; }\n      setAttendanceMemberId("");\n      notify("Attendance saved for " + (payload.record?.member?.full_name || "member"));\n      await loadAttendance();\n    } catch { notify("Could not connect to the attendance service"); }\n    finally { setAttendanceSubmitting(false); }\n  };\n  const renderAttendance = () => <><PageHeading eyebrow="DAILY CHECK-IN" title="Attendance" description="Record member visits and review today's check-in activity." action={<Button onClick={()=>setAttendanceMode(attendanceMode==="Manual check-in"?"QR check-in":"Manual check-in")}><QrCode size={15}/> {attendanceMode==="Manual check-in"?"QR check-in":"Manual check-in"}</Button>}/><div className="grid grid-cols-1 gap-4 sm:grid-cols-3"><Stat label="Today's check-ins" value={String(attendanceStats.todayCount)} note="Live records for today" icon={CalendarCheck} tone="green"/><Stat label="Currently inside" value={String(attendanceStats.currentlyInside)} note="No check-out recorded yet" icon={Users}/><Stat label="Attendance mode" value="Manual" note="QR camera integration is not active" icon={Clock3} tone="amber"/></div><div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr]"><section className="panel p-5"><h2 className="text-sm font-bold">{attendanceMode}</h2><p className="mt-1 text-[11px] text-[#98a2b3]">{attendanceMode==="Manual check-in"?"Select an eligible member and save their visit.":"QR scanner preview only. Camera scanning is not connected yet."}</p>{attendanceMode==="Manual check-in"?<><div className="mt-5"><label className="mb-1.5 block text-[11px] font-semibold text-[#667085]">Select member</label><select value={attendanceMemberId} onChange={e=>setAttendanceMemberId(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e9f0] bg-white px-3 text-xs"><option value="">Choose an active member...</option>{members.filter(m=>m.status==="Active"||m.status==="Expiring").map(m=><option key={m.id} value={m.id}>{m.name} — {m.phone}</option>)}</select><p className="mt-2 text-[10px] text-[#98a2b3]">Expired or inactive memberships are rejected by the server.</p></div><div className="mt-5"><Button onClick={recordAttendance}>{attendanceSubmitting?<Activity size={15} className="animate-spin"/>:<Check size={15}/>} {attendanceSubmitting?"Saving...":"Record check-in"}</Button></div></>:<div className="mt-5 grid min-h-52 place-items-center rounded-xl border-2 border-dashed border-violet-200 bg-violet-50/40 text-center"><div><QrCode size={50} className="mx-auto text-violet-500"/><p className="mt-3 text-xs font-bold">QR scanner preview</p><p className="mt-1 text-[10px] text-[#98a2b3]">Camera integration will be connected later.</p></div></div>}</section><section className="panel"><div className="p-5"><div className="flex items-center justify-between"><div><h2 className="text-sm font-bold">Today's check-ins</h2><p className="mt-1 text-[10px] text-[#98a2b3]">Latest attendance activity from your gym</p></div><Button variant="secondary" onClick={loadAttendance}><Activity size={14}/> Refresh</Button></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Check-in</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>{attendanceRecords.map(record=><tr key={record.id}><td className="font-semibold text-[#344054]">{record.member?.full_name || "Member"}</td><td>{new Date(record.check_in_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</td><td className="capitalize">{record.method}</td><td><Status value={record.check_out_at?"Checked out":"Checked in"}/></td><td>{!record.check_out_at&&<Button variant="ghost" onClick={()=>checkOutAttendance(record.id)}>Check out</Button>}</td></tr>)}{attendanceRecords.length===0&&<tr><td colSpan={5} className="py-8 text-center text-xs text-[#98a2b3]">{attendanceLoading?"Loading attendance...":"No check-ins recorded today."}</td></tr>}</tbody></table></div></section></div></>;