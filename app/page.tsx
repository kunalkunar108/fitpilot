"use client";

import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, ChevronDown,
  CircleHelp, CreditCard, Dumbbell, LayoutDashboard, Menu, MoreHorizontal,
  Search, Settings, ShieldCheck, Users, UserRoundCog, Wallet, MessageCircle,
  Clock3, Plus, TrendingUp, X
} from "lucide-react";
import { useState } from "react";

const members = [
  { name: "Aarav Sharma", email: "aarav.sharma@email.com", plan: "Premium · 3 months", expiry: "08 Dec 2026", status: "Active", initials: "AS", color: "#e9e6ff" },
  { name: "Priya Verma", email: "priya.verma@email.com", plan: "Standard · 1 month", expiry: "09 Dec 2026", status: "Expiring", initials: "PV", color: "#ffe9df" },
  { name: "Rohan Gupta", email: "rohan.gupta@email.com", plan: "Premium · 6 months", expiry: "14 Dec 2026", status: "Active", initials: "RG", color: "#dff4ec" },
  { name: "Ananya Singh", email: "ananya.singh@email.com", plan: "Basic · 1 month", expiry: "15 Dec 2026", status: "Active", initials: "AS", color: "#e2efff" },
];

const navGroups = [
  { label: "WORKSPACE", items: [{ name: "Overview", icon: LayoutDashboard }, { name: "Members", icon: Users }, { name: "Memberships", icon: ShieldCheck }, { name: "Attendance", icon: CalendarDays }, { name: "Payments", icon: Wallet }] },
  { label: "MANAGEMENT", items: [{ name: "Staff & Trainers", icon: UserRoundCog }, { name: "WhatsApp Alerts", icon: MessageCircle }, { name: "Reports", icon: Activity }] },
  { label: "PREFERENCES", items: [{ name: "Settings", icon: Settings }, { name: "Help & Support", icon: CircleHelp }] },
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotice, setShowNotice] = useState(true);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="flex items-center gap-3 px-2">
          <div className="brand-mark">F</div>
          <div className="brand-copy"><div className="brand-name">fitpilot</div><div className="brand-caption">GYM MANAGEMENT</div></div>
        </div>
        <div className="mt-8 rounded-xl border border-[#edf0f5] bg-[#fafbfe] p-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#eae8ff] text-xs font-bold text-[#6558e8]">PF</div>
            <div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">Pulse Fitness</div><div className="mt-0.5 text-[10px] text-[#929baa]">Owner workspace</div></div>
            <ChevronDown size={14} className="text-[#9aa3b1]" />
          </div>
        </div>
        <nav className="mt-2 flex-1">
          {navGroups.map((group) => <div key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map((item) => <button key={item.name} onClick={() => setActive(item.name)} className={`nav-link w-full text-left ${active === item.name ? "active" : ""}`}>
              <item.icon /><span>{item.name}</span>
              {item.name === "WhatsApp Alerts" && <span className="ml-auto rounded-full bg-[#e8f8ef] px-2 py-0.5 text-[9px] font-bold text-[#23945b]">NEW</span>}
            </button>)}
          </div>)}
        </nav>
        <div className="sidebar-footer rounded-xl bg-[#f7f7ff] p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6558e8]"><ShieldCheck size={15}/> Standard Plan</div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e6e4fb]"><div className="h-full w-[68%] rounded-full bg-[#6558e8]"/></div>
          <div className="mt-2 text-[10px] text-[#929baa]">342 of 500 members used</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button className="hidden rounded-lg border border-[#edf0f5] p-2 text-[#7c8798] max-[620px]:block" onClick={() => setMenuOpen(!menuOpen)}><Menu size={17}/></button>
            <div className="relative hidden sm:block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a1a9b6]"/><input aria-label="Search" placeholder="Search anything..." className="h-9 w-60 rounded-lg border border-[#edf0f5] bg-[#fbfcfe] pl-9 pr-3 text-xs outline-none focus:border-[#b7b0ff]"/></div>
          </div>
          <div className="flex items-center gap-4">
            <button aria-label="Notifications" className="relative text-[#8b95a4]"><Bell size={18}/><span className="absolute -right-1 -top-1 h-2 w-2 rounded-full border border-white bg-[#f17c67]"/></button>
            <div className="h-7 w-px bg-[#edf0f5]"/>
            <button className="flex items-center gap-2 text-left"><div className="grid h-8 w-8 place-items-center rounded-full bg-[#eae8ff] text-[10px] font-bold text-[#6558e8]">KK</div><div className="hidden sm:block"><div className="text-xs font-bold">Kunal Kumar</div><div className="text-[10px] text-[#9aa3b1]">Gym Owner</div></div><ChevronDown size={13} className="text-[#9aa3b1]"/></button>
          </div>
        </header>

        {menuOpen && <div className="fixed inset-0 z-20 bg-black/20 p-4 min-[621px]:hidden" onClick={() => setMenuOpen(false)}><div className="w-64 rounded-xl bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}><div className="mb-4 flex items-center justify-between font-bold">Navigation <button onClick={() => setMenuOpen(false)}><X size={17}/></button></div>{navGroups.flatMap(g => g.items).map(item => <button key={item.name} onClick={() => {setActive(item.name);setMenuOpen(false)}} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-[#657184]"><item.icon size={16}/>{item.name}</button>)}</div></div>}

        <div className="content">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><div className="eyebrow">Sunday, 6 December 2026</div><h1 className="page-title">Good afternoon, Kunal <span>👋</span></h1><p className="mt-2 text-xs text-[#8993a2]">Here’s what’s happening at your gym today.</p></div>
            <div className="flex gap-2"><button className="flex h-9 items-center gap-2 rounded-lg border border-[#e7ebf1] bg-white px-3 text-xs font-semibold text-[#657184]"><CalendarDays size={14}/> This month <ChevronDown size={13}/></button><button className="flex h-9 items-center gap-2 rounded-lg bg-[#6558e8] px-3 text-xs font-semibold text-white shadow-sm"><Plus size={15}/> Add member</button></div>
          </div>

          {showNotice && <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#f6dfbd] bg-[#fffaf1] px-4 py-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#fff0d8] text-[#c88b32]"><Clock3 size={16}/></div>
            <div className="min-w-0 flex-1"><div className="text-xs font-bold text-[#815b24]">12 memberships are expiring soon</div><div className="mt-0.5 text-[11px] text-[#a17c48]">Review upcoming expiries and send renewal reminders to members.</div></div>
            <button className="hidden rounded-lg border border-[#f0d9b5] bg-white px-3 py-2 text-[10px] font-bold text-[#9b6c2b] sm:block" onClick={() => setActive("Memberships")}>Review now</button>
            <button aria-label="Dismiss notice" onClick={() => setShowNotice(false)} className="text-[#b28b55]"><X size={15}/></button>
          </div>}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {label:"Total members",value:"342",change:"+12.8%",note:"vs. last month",icon:Users,bg:"#eeedff",fg:"#6558e8",up:true},
              {label:"Active memberships",value:"298",change:"+8.2%",note:"vs. last month",icon:ShieldCheck,bg:"#e8f7ef",fg:"#279563",up:true},
              {label:"Monthly revenue",value:"₹2,84,500",change:"+14.5%",note:"vs. last month",icon:Wallet,bg:"#fff3e7",fg:"#d18b3c",up:true},
              {label:"Today's attendance",value:"86",change:"-2.4%",note:"vs. yesterday",icon:Activity,bg:"#eaf3ff",fg:"#4786c9",up:false},
            ].map((s) => <div key={s.label} className="panel stat-card">
              <div className="flex items-center justify-between"><span className="stat-label">{s.label}</span><span className="stat-icon" style={{background:s.bg,color:s.fg}}><s.icon/></span></div>
              <div className="stat-value">{s.value}</div>
              <div className="mt-3 flex items-center gap-1 text-[10px]"><span className={`flex items-center gap-0.5 font-bold ${s.up?"text-[#269563]":"text-[#df806d]"}`}>{s.up?<ArrowUpRight size={12}/>:<ArrowDownRight size={12}/>} {s.change}</span><span className="text-[#a0a8b4]">{s.note}</span></div>
            </div>)}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
            <section className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Revenue overview</h2><p className="mt-1 text-[10px] text-[#9aa3b1]">Track your gym’s financial performance</p></div><button className="rounded-lg border border-[#edf0f5] px-3 py-2 text-[10px] font-semibold text-[#6d7888]">Last 7 months <ChevronDown size={12} className="ml-1 inline"/></button></div>
              <div className="mt-5 flex items-end gap-3"><div className="text-2xl font-extrabold tracking-tight">₹2,84,500</div><div className="mb-1 flex items-center gap-1 text-[10px] font-bold text-[#279563]"><TrendingUp size={12}/> 14.5%</div></div>
              <div className="chart-bars">{[38,55,46,72,61,84,69,96,76,88,67,100].map((h,i)=><div key={i} className={`chart-bar ${i===11?"highlight":""}`} style={{height:`${h}%`}}/>)}</div>
              <div className="chart-labels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
            </section>
            <section className="panel p-5">
              <div className="flex items-center justify-between"><div><h2 className="text-sm font-bold">Membership overview</h2><p className="mt-1 text-[10px] text-[#9aa3b1]">Current member distribution</p></div><button aria-label="More options" className="text-[#a1a9b6]"><MoreHorizontal size={18}/></button></div>
              <div className="mt-7 flex items-center justify-center"><div className="relative grid h-40 w-40 place-items-center rounded-full" style={{background:"conic-gradient(#6558e8 0 62%, #28a879 62% 83%, #f1b85d 83% 94%, #e9edf3 94% 100%)"}}><div className="grid h-[116px] w-[116px] place-items-center rounded-full bg-white text-center"><div><div className="text-2xl font-extrabold">342</div><div className="text-[10px] text-[#9aa3b1]">Total members</div></div></div></div></div>
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-[10px]">{[{name:"Active",value:"212",color:"#6558e8"},{name:"Premium",value:"71",color:"#28a879"},{name:"Expiring soon",value:"38",color:"#f1b85d"},{name:"Expired",value:"21",color:"#cbd2dc"}].map(x=><div key={x.name} className="flex items-center justify-between"><span className="flex items-center gap-2 text-[#8791a0]"><i className="h-2 w-2 rounded-full" style={{background:x.color}}/>{x.name}</span><b className="text-[#485365]">{x.value}</b></div>)}</div>
            </section>
          </div>

          <section className="panel mt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="text-sm font-bold">Recent members</h2><p className="mt-1 text-[10px] text-[#9aa3b1]">Latest member activity in your gym</p></div><button onClick={() => setActive("Members")} className="text-[11px] font-bold text-[#6558e8]">View all members →</button></div>
            <div className="table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Membership plan</th><th>Expiry date</th><th>Status</th><th/></tr></thead><tbody>{members.map(m=><tr key={m.email}><td><div className="flex items-center gap-3"><div className="avatar" style={{background:m.color,color:"#5b5a76"}}>{m.initials}</div><div><div className="font-bold text-[#344054]">{m.name}</div><div className="mt-0.5 text-[10px] text-[#a0a8b4]">{m.email}</div></div></div></td><td>{m.plan}</td><td>{m.expiry}</td><td><span className={`pill ${m.status==="Active"?"bg-[#eaf7ef] text-[#258b58]":"bg-[#fff4e4] text-[#b77b2e]"}`}>{m.status}</span></td><td><button aria-label={`More options for ${m.name}`} className="text-[#a1a9b6]"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div>
            <div className="flex items-center justify-between border-t border-[#f0f2f6] px-5 py-3 text-[10px] text-[#9aa3b1]"><span>Showing 4 of 342 members</span><span className="font-semibold text-[#6558e8]">View member directory</span></div>
          </section>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#a0a8b4]"><span>© 2026 FitPilot. All rights reserved.</span><span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#2ca66f]"/> All systems operational</span></div>
        </div>
      </main>
    </div>
  );
}