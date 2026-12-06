"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Copy, Plus, Send, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers";
import { Avatar, cn, fmtDate } from "@/components/ui";
import { ME, TEAMS, person, statusOf, priorityOf } from "@/lib/data";
import { AssigneeSelect, LabelsSelect, PrioritySelect, StatusSelect } from "./fields";

const ago = (iso: string) => {
  const d = (Date.now() - new Date(iso).getTime()) / 36e5;
  return d < 1 ? "just now" : d < 24 ? `${Math.floor(d)}h ago` : fmtDate(iso);
};

/* The issue side panel. Opened by ?issue=PLT-142 so the URL can be shared. */
export function IssuePanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { issues, updateIssue, addComment, toggleSubtask, addSubtask, removeIssues, toast } = useStore();
  const issue = issues.find(i => i.id === id);
  const [comment, setComment] = useState("");
  const [sub, setSub] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => { if (issue) setTimeout(() => panel.current?.focus(), 50); }, [issue?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = issue ? issue.subtasks.filter(s => s.done).length : 0;
  return (
    <AnimatePresence>
      {issue && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${issue.id} ${issue.title}`}
            className="fixed inset-y-2 right-2 z-50 flex w-[min(560px,calc(100vw-16px))] flex-col overflow-hidden rounded-[10px] bg-paper outline-none float"
            initial={{ x: "105%" }} animate={{ x: 0 }} exit={{ x: "105%" }} transition={{ type: "spring", stiffness: 380, damping: 40 }}>
            <header className="flex items-center gap-2 border-b border-line px-5 py-3 text-[13px] text-muted">
              <span className="font-mono">{issue.id}</span><span className="text-faint">/</span><span>{TEAMS.find(t => t.id === issue.team)?.name}</span>
              <span className="flex-1" />
              <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft" aria-label="Copy link" onClick={() => { navigator.clipboard?.writeText(location.href); toast("Link copied"); }}><Copy size={15} /></button>
              <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft" aria-label="Delete issue" onClick={() => { removeIssues([issue.id]); onClose(); }}><Trash2 size={15} /></button>
              <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft" aria-label="Close" onClick={onClose}><X size={16} /></button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 pb-8 pt-5 scroll-quiet">
              <textarea aria-label="Title" rows={1} value={issue.title} onChange={e => updateIssue(issue.id, { title: e.target.value })}
                className="w-full resize-none bg-transparent text-[22px] font-semibold leading-snug tracking-[-0.02em] outline-none [field-sizing:content]" />
              <textarea aria-label="Description" value={issue.description} placeholder="Add a description…" onChange={e => updateIssue(issue.id, { description: e.target.value })}
                className="mt-2 min-h-[72px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-muted outline-none [field-sizing:content] focus:text-ink" />

              <dl className="mt-5 grid grid-cols-[110px_1fr] items-center gap-x-4 gap-y-2.5 text-[13.5px]">
                <dt className="text-muted">Status</dt><dd><StatusSelect v={issue.status} on={s => updateIssue(issue.id, { status: s }, `Moved to ${statusOf(s).name}`)} /></dd>
                <dt className="text-muted">Priority</dt><dd><PrioritySelect v={issue.priority} on={p => updateIssue(issue.id, { priority: p }, `Priority set to ${priorityOf(p).name}`)} /></dd>
                <dt className="text-muted">Assignee</dt><dd><AssigneeSelect v={issue.assignee} on={a => updateIssue(issue.id, { assignee: a }, a ? `Assigned to ${person(a)!.name}` : "Unassigned")} /></dd>
                <dt className="text-muted">Labels</dt><dd><LabelsSelect v={issue.labels} on={l => updateIssue(issue.id, { labels: l })} /></dd>
                <dt className="text-muted">Due date</dt>
                <dd>
                  <label className="flex h-8 items-center gap-2 rounded-[6px] px-2.5 shadow-[inset_0_0_0_1px_var(--line)]">
                    <CalendarDays size={14} className="text-faint" />
                    <input type="date" aria-label="Due date" value={issue.due ? issue.due.slice(0, 10) : ""} onChange={e => updateIssue(issue.id, { due: e.target.value ? new Date(e.target.value + "T12:00:00").toISOString() : null })} className="flex-1 bg-transparent text-[13.5px] outline-none" />
                  </label>
                </dd>
              </dl>

              <section className="mt-8">
                <h3 className="flex items-center justify-between text-[14px] font-semibold">Subtasks <span className="text-[12.5px] font-medium text-muted">{done} of {issue.subtasks.length}</span></h3>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft"><motion.i className="block h-full rounded-full bg-done" animate={{ width: `${issue.subtasks.length ? (done / issue.subtasks.length) * 100 : 0}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }} /></div>
                <ul className="mt-3 grid gap-0.5">
                  {issue.subtasks.map(s => (
                    <li key={s.id}><label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-[14px] hover:bg-sunk">
                      <input type="checkbox" checked={s.done} onChange={() => toggleSubtask(issue.id, s.id)} className="h-4 w-4 accent-done" />
                      <span className={cn(s.done && "text-muted line-through")}>{s.title}</span>
                    </label></li>
                  ))}
                </ul>
                <form className="mt-1 flex gap-2" onSubmit={e => { e.preventDefault(); if (sub.trim()) { addSubtask(issue.id, sub.trim()); setSub(""); } }}>
                  <input value={sub} onChange={e => setSub(e.target.value)} placeholder="Add a subtask" aria-label="New subtask" className="field h-9 flex-1" />
                  <button className="btn btn-line btn-sm h-9" aria-label="Add subtask"><Plus size={15} /></button>
                </form>
              </section>

              <section className="mt-8">
                <h3 className="text-[14px] font-semibold">Activity</h3>
                <ol className="mt-3 grid gap-3.5 text-[14px]">
                  <li className="flex gap-2.5 text-muted"><Avatar p={person("maya")} size={22} /><span><b className="font-semibold text-ink">Maya</b> created this issue · {fmtDate(issue.createdAt)}</span></li>
                  {issue.comments.map(c => (
                    <motion.li key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2.5">
                      <Avatar p={person(c.author)} size={22} />
                      <div className="flex-1 rounded-lg bg-sunk px-3 py-2"><p className="text-[12.5px] text-muted"><b className="font-semibold text-ink">{person(c.author)?.name.split(" ")[0]}</b> · {ago(c.at)}</p><p className="mt-0.5">{c.text}</p></div>
                    </motion.li>
                  ))}
                </ol>
                <form className="mt-4 flex items-end gap-2" onSubmit={e => { e.preventDefault(); if (comment.trim()) { addComment(issue.id, comment.trim()); setComment(""); } }}>
                  <Avatar p={person(ME)} size={26} />
                  <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Leave a comment…" aria-label="Comment" rows={1}
                    onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) (e.currentTarget.form as HTMLFormElement).requestSubmit(); }}
                    className="field min-h-[40px] flex-1 resize-none py-2.5 [field-sizing:content]" />
                  <button className="btn btn-dark h-10 px-3" aria-label="Send comment" disabled={!comment.trim()}><Send size={15} /></button>
                </form>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
