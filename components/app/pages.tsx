"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AtSign, CheckCheck, Circle, RefreshCw, UserPlus } from "lucide-react";
import { useStore } from "@/components/providers";
import { Avatar, PriorityIcon, StatusIcon, cn, fmtDate } from "@/components/ui";
import { PEOPLE, STATUSES, TEAMS, TODAY, person } from "@/lib/data";
import { useShell } from "./shell";
import { Select } from "./menu";

const card = "rounded-[10px] bg-paper p-5 shadow-[0_0_0_1px_var(--line)]";
const tip = { contentStyle: { background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 8, fontSize: 12.5, color: "var(--ink)" }, cursor: { fill: "var(--soft)" } };
// fixed pseudo-random numbers so the charts look the same on every visit
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------------- Cycles ---------------- */
export function Cycles() {
  const { issues } = useStore();
  const { team, openIssue } = useShell();
  const scope = issues.filter(i => i.cycle && (team === "all" || i.team === team));
  const done = scope.filter(i => i.status === "done").length;
  const pct = scope.length ? done / scope.length : 0;
  const days = 14, today = 8;
  const burn = Array.from({ length: days + 1 }, (_, d) => {
    const ideal = Math.round(scope.length * (1 - d / days));
    const actual = d <= today ? Math.round(scope.length - (scope.length - (scope.length - done)) * 0 - (done * Math.min(1, d / today)) + (d > 3 && d < 6 ? 1 : 0)) : undefined;
    return { day: `D${d}`, ideal, actual };
  });
  const r = 54, c = 2 * Math.PI * r;
  return (
    <div className="grid gap-3 px-5 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-[24px] font-semibold tracking-[-0.02em]">Cycle 24</h1><p className="text-[14px] text-muted">{team === "all" ? "All teams" : TEAMS.find(t => t.id === team)?.name}, Nov 26 to Dec 10, 6 days left</p></div>
        <span className="rounded-md bg-done-soft px-2.5 py-1 text-[13px] font-semibold text-done-ink">On track</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-[280px_1fr]">
        <div className={cn(card, "grid place-items-center")}>
          <svg viewBox="0 0 140 140" className="w-[170px]" role="img" aria-label={`${Math.round(pct * 100)}% of the cycle done`}>
            <circle cx="70" cy="70" r={r} fill="none" stroke="var(--soft)" strokeWidth="14" />
            <motion.circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-ember)" strokeWidth="14" strokeLinecap="round" transform="rotate(-90 70 70)" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 1.1, ease: [.23, 1, .32, 1] }} />
            <text x="70" y="68" textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--ink)">{Math.round(pct * 100)}%</text>
            <text x="70" y="88" textAnchor="middle" fontSize="11" fill="var(--muted)">{done} of {scope.length} done</text>
          </svg>
        </div>
        <div className={card}>
          <p className="flex items-center justify-between text-[14px] font-semibold">Burndown <span className="flex gap-4 text-[12.5px] font-medium text-muted"><span className="flex items-center gap-1.5"><i className="h-0.5 w-4 bg-ember" />Remaining</span><span className="flex items-center gap-1.5"><i className="h-0.5 w-4 border-t border-dashed border-faint" />Ideal</span></span></p>
          <div className="mt-3 h-[220px]">
            <ResponsiveContainer><LineChart data={burn} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} /><Line dataKey="ideal" stroke="var(--faint)" strokeDasharray="4 4" dot={false} name="Ideal" /><Line dataKey="actual" stroke="var(--color-ember)" strokeWidth={2.5} dot={false} name="Remaining" connectNulls={false} />
            </LineChart></ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className={card}>
        <p className="text-[14px] font-semibold">Scope: {scope.length} issues</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STATUSES.filter(s => s.id !== "backlog").map(s => {
            const list = scope.filter(i => i.status === s.id);
            return (
              <div key={s.id}>
                <p className="flex items-center gap-2 text-[13px] font-semibold"><StatusIcon s={s.id} />{s.name}<span className="text-muted">{list.length}</span></p>
                <ul className="mt-2 grid gap-1">{list.map(i => <li key={i.id}><button onClick={() => openIssue(i.id)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-sunk"><PriorityIcon p={i.priority} size={12} /><span className="truncate">{i.title}</span><span className="ml-auto"><Avatar p={person(i.assignee)} size={18} /></span></button></li>)}</ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Insights ---------------- */
export function Insights() {
  const { issues } = useStore();
  const [range, setRange] = useState<30 | 90>(30);
  const data = useMemo(() => {
    const r = rng(range === 30 ? 7 : 11), weeks = range === 30 ? 5 : 13;
    const perWeek = Array.from({ length: weeks }, (_, k) => ({ w: `W${49 - weeks + 1 + k}`, done: Math.round(12 + r() * 10 + k * (range === 30 ? 1.4 : .5)) }));
    const cycle = Array.from({ length: weeks }, (_, k) => ({ w: perWeek[k].w, Web: +(3.2 - k * .12 + r() * .5).toFixed(1), Mobile: +(4 - k * .08 + r() * .7).toFixed(1), Platform: +(3.6 - k * .1 + r() * .6).toFixed(1) }));
    const spark = (base: number, up: boolean) => Array.from({ length: 12 }, (_, k) => ({ v: base + (up ? k : -k) * .6 + r() * 3 }));
    return { perWeek, cycle, spark };
  }, [range]);
  const open = issues.filter(i => i.status !== "done");
  const load = PEOPLE.map(p => ({ name: p.name.split(" ")[0], open: open.filter(i => i.assignee === p.id).length, color: p.color })).sort((a, b) => b.open - a.open);
  const shipped = data.perWeek.reduce((s, w) => s + w.done, 0);
  const kpis = [
    { k: "Issues shipped", v: shipped, d: range === 30 ? "+18%" : "+11%", up: true, spark: data.spark(10, true) },
    { k: "Avg cycle time", v: "2.1 days", d: "−0.4 d", up: true, spark: data.spark(14, false) },
    { k: "Open bugs", v: issues.filter(i => i.labels.includes("bug") && i.status !== "done").length, d: "−3", up: true, spark: data.spark(12, false) },
    { k: "Scope added mid-cycle", v: "9%", d: "+2 pts", up: false, spark: data.spark(8, true) },
  ];
  return (
    <div className="grid gap-3 px-5 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-[24px] font-semibold tracking-[-0.02em]">Insights</h1><p className="text-[14px] text-muted">How the team is shipping, updated every hour.</p></div>
        <div role="radiogroup" aria-label="Date range" className="inline-flex rounded-[8px] bg-paper p-1 shadow-[0_0_0_1px_var(--line)]">
          {([30, 90] as const).map(v => (
            <button key={v} role="radio" aria-checked={range === v} onClick={() => setRange(v)} className="relative rounded-md px-3 py-1.5 text-[13px] font-semibold">
              {range === v && <motion.span layoutId="range" className="absolute inset-0 rounded-md bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className={cn("relative", range === v ? "text-paper" : "text-muted")}>Last {v} days</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(k => (
          <div key={k.k} className={card}>
            <p className="text-[13px] text-muted">{k.k}</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.03em] tabular-nums">{k.v}</p>
            <div className="mt-1 flex items-end justify-between"><span className={cn("text-[12.5px] font-semibold", k.up ? "text-done" : "text-urgent")}>{k.d}</span>
              <div className="h-9 w-[110px]"><ResponsiveContainer><AreaChart data={k.spark}><defs><linearGradient id={`g${k.k.length}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-ember)" stopOpacity=".3" /><stop offset="1" stopColor="var(--color-ember)" stopOpacity="0" /></linearGradient></defs><Area dataKey="v" stroke="var(--color-ember)" strokeWidth={1.6} fill={`url(#g${k.k.length})`} isAnimationActive /></AreaChart></ResponsiveContainer></div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        <div className={card}>
          <p className="text-[14px] font-semibold">Issues completed per week</p>
          <div className="mt-3 h-[240px]"><ResponsiveContainer><BarChart data={data.perWeek} margin={{ left: -20, right: 4, top: 8 }}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} /><Tooltip {...tip} /><Bar dataKey="done" name="Completed" fill="var(--color-ember)" radius={[4, 4, 0, 0]} animationDuration={300} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className={card}>
          <p className="flex items-center justify-between text-[14px] font-semibold">Cycle time by team <span className="text-[12.5px] font-medium text-muted">days</span></p>
          <div className="mt-3 h-[240px]"><ResponsiveContainer><LineChart data={data.cycle} margin={{ left: -20, right: 8, top: 8 }}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} /><Tooltip {...tip} /><Line dataKey="Web" stroke="var(--color-ember)" strokeWidth={2} dot={false} animationDuration={300} /><Line dataKey="Mobile" stroke="var(--color-review)" strokeWidth={2} dot={false} animationDuration={300} /><Line dataKey="Platform" stroke="var(--color-teal)" strokeWidth={2} dot={false} animationDuration={300} /></LineChart></ResponsiveContainer></div>
          <p className="mt-2 flex gap-4 text-[12.5px] text-muted">{[["Web", "var(--color-ember)"], ["Mobile", "var(--color-review)"], ["Platform", "var(--color-teal)"]].map(([n, c]) => <span key={n} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: c }} />{n}</span>)}</p>
        </div>
      </div>
      <div className={card}>
        <p className="text-[14px] font-semibold">Open issues per person</p>
        <ul className="mt-4 grid gap-2.5">
          {load.map(p => (
            <li key={p.name} className="grid grid-cols-[90px_1fr_32px] items-center gap-3 text-[13.5px]">
              <span className="truncate">{p.name}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-soft"><motion.i className="block h-full rounded-full" style={{ background: p.color }} initial={{ width: 0 }} animate={{ width: `${(p.open / Math.max(1, load[0].open)) * 100}%` }} transition={{ duration: .8, ease: [.23, 1, .32, 1] }} /></span>
              <span className="text-right tabular-nums text-muted">{p.open}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Inbox ---------------- */
export function InboxView() {
  const { notes, markRead, markAllRead } = useStore();
  const { openIssue } = useShell();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const list = notes.filter(n => !onlyUnread || !n.read);
  const icon = { mention: AtSign, assign: UserPlus, status: RefreshCw };
  return (
    <div className="mx-auto max-w-[860px] px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Inbox</h1>
        <div className="flex gap-2">
          <button onClick={() => setOnlyUnread(u => !u)} aria-pressed={onlyUnread} className={cn("btn btn-sm", onlyUnread ? "btn-dark" : "btn-line")}>Unread only</button>
          <button onClick={markAllRead} className="btn btn-line btn-sm"><CheckCheck size={14} />Mark all read</button>
        </div>
      </div>
      <ul className="mt-4 overflow-hidden rounded-[10px] bg-paper shadow-[0_0_0_1px_var(--line)]">
        {list.map(n => {
          const I = icon[n.kind], p = person(n.who)!;
          return (
            <motion.li layout key={n.id} className="border-b border-line last:border-0">
              <div className="flex items-center gap-3 px-4 py-3.5 hover:bg-sunk">
                <button onClick={() => { markRead(n.id); openIssue(n.issue); }} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="relative"><Avatar p={p} size={32} /><I size={13} className="absolute -bottom-1 -right-1 rounded-full bg-paper p-[2px] text-ember" /></span>
                  <span className="min-w-0 flex-1"><span className={cn("block truncate text-[14px]", !n.read && "font-semibold")}>{p.name.split(" ")[0]} {n.text}</span><span className="text-[12.5px] text-muted"><span className="font-mono">{n.issue}</span> · {fmtDate(n.at)}</span></span>
                </button>
                <button onClick={() => markRead(n.id, !n.read)} aria-label={n.read ? "Mark as unread" : "Mark as read"} className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft">
                  <Circle size={10} className={n.read ? "text-faint" : "fill-ember text-ember"} />
                </button>
              </div>
            </motion.li>
          );
        })}
        {!list.length && <li className="px-4 py-14 text-center text-[14px] text-muted">You’re all caught up.</li>}
      </ul>
    </div>
  );
}

/* ---------------- Settings ---------------- */
const ROLES = ["Admin", "Member", "Member", "Member", "Admin", "Guest"];
export function SettingsView() {
  const { settings, setSettings, theme, setTheme, reset, toast } = useStore();
  const [name, setName] = useState(settings.name);
  const [ws, setWs] = useState(settings.workspace);
  const [roles, setRoles] = useState(ROLES);
  return (
    <div className="mx-auto grid max-w-[860px] gap-3 px-5 py-4">
      <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Settings</h1>
      <form className={card} onSubmit={e => { e.preventDefault(); setSettings({ name: name.trim() || settings.name, workspace: ws.trim() || settings.workspace }); toast("Settings saved"); }}>
        <h2 className="text-[15px] font-semibold">Profile and workspace</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-[13.5px] font-medium">Your name<input className="field" value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="grid gap-1.5 text-[13.5px] font-medium">Workspace name<input className="field" value={ws} onChange={e => setWs(e.target.value)} /></label>
        </div>
        <button className="btn btn-dark btn-sm mt-4">Save changes</button>
      </form>
      <div className={card}>
        <h2 className="text-[15px] font-semibold">Theme</h2>
        <div role="radiogroup" aria-label="Theme" className="mt-3 grid max-w-[420px] grid-cols-2 gap-2">
          {(["light", "dark"] as const).map(t => (
            <button key={t} role="radio" aria-checked={theme === t} onClick={() => setTheme(t)} className={cn("rounded-[10px] p-2 text-left text-[13.5px] font-semibold shadow-[0_0_0_1px_var(--line)]", theme === t && "shadow-[0_0_0_2px_var(--color-ember)]")}>
              <span className={cn("mb-2 block h-16 rounded-md", t === "light" ? "bg-swatch-light" : "bg-swatch-dark")}><span className={cn("ml-2 mt-2 inline-block h-3 w-12 rounded", t === "light" ? "bg-white" : "bg-swatch-dark-2")} /></span>
              {t === "light" ? "Light" : "Dark"}
            </button>
          ))}
        </div>
      </div>
      <div className={card}>
        <h2 className="text-[15px] font-semibold">Members</h2>
        <div className="mt-3 overflow-x-auto scroll-quiet">
          <table className="w-full min-w-[520px] text-left text-[13.5px]">
            <thead className="text-[12.5px] text-muted"><tr className="border-b border-line"><th className="py-2 font-medium">Name</th><th className="py-2 font-medium">Team</th><th className="w-[150px] py-2 font-medium">Role</th></tr></thead>
            <tbody>{PEOPLE.map((p, i) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="py-2.5"><span className="flex items-center gap-2.5"><Avatar p={p} size={26} /><span><b className="block font-semibold">{p.name}</b><span className="text-[12.5px] text-muted">{p.email}</span></span></span></td>
                <td className="py-2.5 text-muted">{TEAMS.find(t => t.id === p.team)?.name}</td>
                <td className="py-2.5"><Select label={`Role for ${p.name}`} value={roles[i]} options={["Admin", "Member", "Guest"].map(r => ({ value: r, label: r }))} onChange={v => { setRoles(r => r.map((x, k) => (k === i ? v : x))); toast(`${p.name.split(" ")[0]} is now ${v}`); }} align="right" /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <div className={cn(card, "flex flex-wrap items-center justify-between gap-3")}>
        <div><h2 className="text-[15px] font-semibold">Reset demo data</h2><p className="text-[13.5px] text-muted">Bring back the original 42 issues and notifications.</p></div>
        <button onClick={reset} className="btn btn-line btn-sm"><RefreshCw size={14} />Reset</button>
      </div>
      <p className="text-[12.5px] text-faint">Today in this demo is {fmtDate(TODAY.toISOString(), { weekday: "long", month: "long", day: "numeric" })}.</p>
    </div>
  );
}
