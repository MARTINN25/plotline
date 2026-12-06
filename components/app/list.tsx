"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ChevronsUpDown, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers";
import { Avatar, LabelPill, PriorityIcon, StatusIcon, cn, fmtDate } from "@/components/ui";
import { Issue, ME, STATUSES, Status, TODAY, person, priorityOf, statusOf } from "@/lib/data";
import { useShell } from "./shell";
import { EMPTY, FilterBar, Filters, applyFilters } from "./filters";
import { Select } from "./menu";
import { assigneeOpts, statusOpts } from "./fields";

type Key = "id" | "title" | "status" | "priority" | "assignee" | "due";
const statusRank = (s: Status) => STATUSES.findIndex(x => x.id === s);

export function IssueList({ mine }: { mine?: boolean }) {
  const { issues, bulkUpdate, removeIssues } = useStore();
  const { team, openIssue, openCreate } = useShell();
  const [f, setF] = useState<Filters>(mine ? { ...EMPTY, assignee: [ME] } : EMPTY);
  const [sort, setSort] = useState<{ k: Key; dir: 1 | -1 }>({ k: "status", dir: 1 });
  const [sel, setSel] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);

  const rows = useMemo(() => {
    const v = (i: Issue): string | number => {
      switch (sort.k) {
        case "id": return +i.id.split("-")[1];
        case "title": return i.title.toLowerCase();
        case "status": return statusRank(i.status) * 10 + priorityOf(i.priority).rank;
        case "priority": return priorityOf(i.priority).rank;
        case "assignee": return person(i.assignee)?.name ?? "~";
        case "due": return i.due ? new Date(i.due).getTime() : Infinity;
      }
    };
    return applyFilters(issues, f, team).sort((a, b) => (v(a) > v(b) ? 1 : v(a) < v(b) ? -1 : 0) * sort.dir);
  }, [issues, f, team, sort]);

  const allOn = rows.length > 0 && rows.every(r => sel.includes(r.id));
  const toggleRow = (id: string, shift: boolean) => {
    if (shift && last) {
      const a = rows.findIndex(r => r.id === last), b = rows.findIndex(r => r.id === id);
      const range = rows.slice(Math.min(a, b), Math.max(a, b) + 1).map(r => r.id);
      setSel(s => Array.from(new Set([...s, ...range])));
    } else setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
    setLast(id);
  };
  const Th = ({ k, children, className }: { k: Key; children: React.ReactNode; className?: string }) => (
    <th scope="col" aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={cn("px-3 py-2.5 font-medium", className)}>
      <button onClick={() => setSort(s => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : 1 }))} className="inline-flex items-center gap-1 hover:text-ink">
        {children}{sort.k === k ? (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ChevronsUpDown size={12} className="opacity-40" />}
      </button>
    </th>
  );

  return (
    <div className="pb-24">
      <FilterBar f={f} set={setF} count={rows.length}>
        <button className="btn btn-dark btn-sm" onClick={() => openCreate(mine ? { assignee: ME } : undefined)}>New issue</button>
      </FilterBar>
      <div className="mx-5 overflow-x-auto rounded-[10px] bg-paper shadow-[0_0_0_1px_var(--line)] scroll-quiet">
        <table className="w-full min-w-[860px] border-collapse text-left text-[13.5px]">
          <thead className="border-b border-line text-[12.5px] text-muted">
            <tr>
              <th className="w-10 px-3"><input type="checkbox" aria-label="Select all" checked={allOn} onChange={() => setSel(allOn ? [] : rows.map(r => r.id))} className="h-4 w-4 accent-ember" /></th>
              <Th k="id" className="w-[96px]">ID</Th><Th k="title">Title</Th><Th k="status" className="w-[140px]">Status</Th><Th k="priority" className="w-[120px]">Priority</Th><Th k="assignee" className="w-[170px]">Assignee</Th><Th k="due" className="w-[100px]">Due</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(i => {
              const p = person(i.assignee), on = sel.includes(i.id);
              const overdue = i.due && new Date(i.due) < TODAY && i.status !== "done";
              return (
                <tr key={i.id} onClick={() => openIssue(i.id)} className={cn("h-11 cursor-pointer border-b border-line last:border-0 transition-colors hover:bg-sunk", on && "bg-ember-soft hover:bg-ember-soft")}>
                  <td className="px-3" onClick={e => { e.stopPropagation(); toggleRow(i.id, e.shiftKey); }}><input type="checkbox" aria-label={`Select ${i.id}`} checked={on} readOnly className="h-4 w-4 accent-ember" /></td>
                  <td className="px-3 font-mono text-[12px] text-faint">{i.id}</td>
                  <td className="px-3"><span className="flex items-center gap-2"><span className="truncate font-medium">{i.title}</span><span className="hidden gap-1 xl:flex">{i.labels.slice(0, 2).map(l => <LabelPill key={l} id={l} />)}</span></span></td>
                  <td className="px-3"><span className="flex items-center gap-2"><StatusIcon s={i.status} />{statusOf(i.status).name}</span></td>
                  <td className="px-3"><span className="flex items-center gap-2"><PriorityIcon p={i.priority} />{priorityOf(i.priority).name}</span></td>
                  <td className="px-3"><span className="flex items-center gap-2"><Avatar p={p} size={20} /><span className="truncate">{p?.name ?? "Unassigned"}</span></span></td>
                  <td className={cn("px-3 text-muted", overdue && "font-semibold text-urgent")}>{fmtDate(i.due) || "—"}</td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={7} className="px-4 py-14 text-center text-muted">No issues match these filters. <button className="font-semibold text-ink underline" onClick={() => setF(EMPTY)}>Clear filters</button></td></tr>}
          </tbody>
        </table>
      </div>

      {/* floating bulk-action bar */}
      <AnimatePresence>
        {sel.length > 0 && (
          <motion.div role="toolbar" aria-label="Bulk actions" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="float fixed bottom-20 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-[10px] bg-paper px-3 py-2 lg:ml-[122px]">
            <span className="px-1 text-[13.5px] font-semibold">{sel.length} selected</span>
            <Select label="Set status" className="w-[150px]" value="" options={statusOpts} placeholder="Set status" onChange={v => { bulkUpdate(sel, { status: v as Status }, `${sel.length} moved to ${statusOf(v as Status).name}`); setSel([]); }} />
            <Select label="Assign" className="w-[160px]" value="__" options={assigneeOpts} placeholder="Assign to" onChange={v => { bulkUpdate(sel, { assignee: v || null }, v ? `${sel.length} assigned to ${person(v)!.name.split(" ")[0]}` : `${sel.length} unassigned`); setSel([]); }} />
            <button className="btn btn-line btn-sm text-urgent" onClick={() => { removeIssues(sel); setSel([]); }}><Trash2 size={14} />Delete</button>
            <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft" aria-label="Clear selection" onClick={() => setSel([])}><X size={15} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
