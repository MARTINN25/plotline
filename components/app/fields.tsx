"use client";

import { LABELS, PEOPLE, PRIORITIES, STATUSES, Issue, Priority, Status } from "@/lib/data";
import { Avatar, PriorityIcon, StatusIcon } from "@/components/ui";
import { Select } from "./menu";

export const statusOpts = STATUSES.map(s => ({ value: s.id, label: s.name, icon: <StatusIcon s={s.id} /> }));
export const priorityOpts = PRIORITIES.map(p => ({ value: p.id, label: p.name, icon: <PriorityIcon p={p.id} /> }));
export const assigneeOpts = [{ value: "", label: "Unassigned", icon: <Avatar p={null} size={18} /> }, ...PEOPLE.map(p => ({ value: p.id, label: p.name, icon: <Avatar p={p} size={18} /> }))];
export const labelOpts = LABELS.map(l => ({ value: l.id, label: l.name, icon: <i className="h-2 w-2 rounded-full" style={{ background: l.color }} /> }));

export function StatusSelect({ v, on }: { v: Status; on: (s: Status) => void }) { return <Select label="Status" value={v} options={statusOpts} onChange={x => on(x as Status)} />; }
export function PrioritySelect({ v, on }: { v: Priority; on: (p: Priority) => void }) { return <Select label="Priority" value={v} options={priorityOpts} onChange={x => on(x as Priority)} />; }
export function AssigneeSelect({ v, on }: { v: string | null; on: (a: string | null) => void }) { return <Select label="Assignee" value={v ?? ""} options={assigneeOpts} onChange={x => on(x || null)} />; }
export function LabelsSelect({ v, on }: { v: string[]; on: (l: string[]) => void }) {
  return <Select label="Labels" multi value={v} options={labelOpts} onChange={x => on(v.includes(x) ? v.filter(y => y !== x) : [...v, x])}
    trigger={<span className="flex min-w-0 items-center gap-1.5 truncate">{v.length ? v.map(id => { const l = LABELS.find(z => z.id === id)!; return <span key={id} className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: l.color }} />{l.name}</span>; }) : <span className="text-muted">Add labels</span>}</span>} />;
}

export const issueMatches = (i: Issue, q: string) => { const s = q.trim().toLowerCase(); return !s || i.title.toLowerCase().includes(s) || i.id.toLowerCase().includes(s); };
