"use client";

import { Search, X } from "lucide-react";
import { Issue, PEOPLE, Priority } from "@/lib/data";
import { cn } from "@/components/ui";
import { assigneeOpts, labelOpts, priorityOpts } from "./fields";
import { Select } from "./menu";

export interface Filters { q: string; assignee: string[]; label: string[]; priority: string[] }
export const EMPTY: Filters = { q: "", assignee: [], label: [], priority: [] };

export const applyFilters = (list: Issue[], f: Filters, team: string) => list.filter(i =>
  (team === "all" || i.team === team) &&
  (!f.q.trim() || `${i.id} ${i.title}`.toLowerCase().includes(f.q.trim().toLowerCase())) &&
  (!f.assignee.length || f.assignee.includes(i.assignee ?? "")) &&
  (!f.label.length || i.labels.some(l => f.label.includes(l))) &&
  (!f.priority.length || f.priority.includes(i.priority as Priority)));

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

export function FilterBar({ f, set, children, count }: { f: Filters; set: (f: Filters) => void; children?: React.ReactNode; count: number }) {
  const active = f.q || f.assignee.length || f.label.length || f.priority.length;
  const chip = (n: number, name: string) => <span className={cn("flex items-center gap-1.5", n ? "text-ink" : "text-muted")}>{name}{n > 0 && <b className="rounded bg-ember px-1 text-[11px] text-white">{n}</b>}</span>;
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 py-3">
      <label className="flex h-8 w-[220px] items-center gap-2 rounded-[6px] px-2.5 shadow-[inset_0_0_0_1px_var(--line)] max-sm:w-full">
        <Search size={14} className="text-faint" />
        <input value={f.q} onChange={e => set({ ...f, q: e.target.value })} placeholder="Filter by title or ID" aria-label="Filter by title or ID" className="flex-1 bg-transparent text-[13.5px] outline-none" />
      </label>
      <Select label="Assignee" multi value={f.assignee} options={assigneeOpts} onChange={v => set({ ...f, assignee: toggle(f.assignee, v) })} trigger={chip(f.assignee.length, "Assignee")} />
      <Select label="Label" multi value={f.label} options={labelOpts} onChange={v => set({ ...f, label: toggle(f.label, v) })} trigger={chip(f.label.length, "Label")} />
      <Select label="Priority" multi value={f.priority} options={priorityOpts} onChange={v => set({ ...f, priority: toggle(f.priority, v) })} trigger={chip(f.priority.length, "Priority")} />
      {active ? <button onClick={() => set(EMPTY)} className="flex h-8 items-center gap-1 rounded-md px-2 text-[13px] text-muted hover:bg-soft hover:text-ink"><X size={13} />Clear</button> : null}
      <span className="text-[13px] text-faint">{count} issues</span>
      <span className="flex-1" />
      {children}
    </div>
  );
}

export const peopleIds = PEOPLE.map(p => p.id);
