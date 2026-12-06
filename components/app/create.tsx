"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useStore } from "@/components/providers";
import { Issue, Priority, Status, TEAMS } from "@/lib/data";
import { AssigneeSelect, LabelsSelect, PrioritySelect, StatusSelect } from "./fields";
import { Select } from "./menu";

export function CreateModal({ open, prefill, onClose }: { open: boolean; prefill?: Partial<Issue>; onClose: () => void }) {
  const { createIssue } = useStore();
  const blank = { title: "", description: "", status: "todo" as Status, priority: "none" as Priority, assignee: null as string | null, labels: [] as string[], team: "web" };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState("");
  const [more, setMore] = useState(false);
  useEffect(() => { if (open) { setF({ ...blank, ...prefill } as typeof blank); setErr(""); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) { setErr("Give the issue a short title"); return; }
    createIssue({ ...f, title: f.title.trim() });
    if (more) setF({ ...f, title: "", description: "" }); else onClose();
  };
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-start justify-center overflow-y-auto px-3 pt-[12vh]">
          <motion.div className="fixed inset-0 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="new-issue" className="float relative w-[min(620px,100%)] rounded-[10px] bg-paper"
            initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: .98 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
            <header className="flex items-center justify-between px-5 pt-4">
              <h2 id="new-issue" className="text-[14px] font-semibold">New issue</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft"><X size={16} /></button>
            </header>
            <div className="px-5 pb-2 pt-2">
              <input autoFocus value={f.title} onChange={e => { setF({ ...f, title: e.target.value }); setErr(""); }} placeholder="Issue title" aria-label="Title" aria-invalid={!!err}
                className="w-full bg-transparent text-[20px] font-semibold tracking-[-0.01em] outline-none placeholder:text-faint" />
              {err && <p className="mt-1 text-[13px] text-urgent">{err}</p>}
              <textarea value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="Add details, steps to reproduce or a link…" aria-label="Description"
                className="mt-2 min-h-[90px] w-full resize-none bg-transparent text-[15px] text-muted outline-none placeholder:text-faint focus:text-ink" />
              <div className="flex flex-wrap gap-2">
                <div className="w-[150px]"><StatusSelect v={f.status} on={s => setF({ ...f, status: s })} /></div>
                <div className="w-[150px]"><PrioritySelect v={f.priority} on={p => setF({ ...f, priority: p })} /></div>
                <div className="w-[170px]"><AssigneeSelect v={f.assignee} on={a => setF({ ...f, assignee: a })} /></div>
                <div className="w-[130px]"><Select label="Team" value={f.team} options={TEAMS.map(t => ({ value: t.id, label: t.name }))} onChange={t => setF({ ...f, team: t })} /></div>
                <div className="min-w-[150px] flex-1"><LabelsSelect v={f.labels} on={l => setF({ ...f, labels: l })} /></div>
              </div>
            </div>
            <footer className="mt-3 flex items-center justify-between border-t border-line px-5 py-3">
              <label className="flex items-center gap-2 text-[13.5px] text-muted"><input type="checkbox" checked={more} onChange={e => setMore(e.target.checked)} className="accent-ember" />Create another</label>
              <div className="flex gap-2"><button type="button" onClick={onClose} className="btn btn-line btn-sm">Cancel</button><button className="btn btn-dark btn-sm">Create issue</button></div>
            </footer>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
