"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, BarChart3, Check, Columns3, CornerDownLeft, FilePlus2, Inbox, LayoutList, Moon, RotateCw, Search, Settings, Sparkles } from "lucide-react";
import { useStore } from "@/components/providers";
import { StatusIcon, cn } from "@/components/ui";
import { useShell } from "./shell";

export { breakdown } from "@/lib/breakdown";
import { breakdown } from "@/lib/breakdown";

type Item = { id: string; label: string; hint?: string; icon: React.ReactNode; run: () => void; group: string };

export function Palette({ mode, onClose }: { mode: false | "search" | "ask"; onClose: () => void }) {
  const router = useRouter();
  const { issues, toggleTheme, createIssue, toast, markTour } = useStore();
  const { openIssue, openCreate } = useShell();
  const [q, setQ] = useState("");
  const [act, setAct] = useState(0);
  const [ask, setAsk] = useState(false);
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState<{ title: string; est: string }[] | null>(null);
  const [shown, setShown] = useState(0);
  const [picked, setPicked] = useState<boolean[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!mode) return;
    setQ(""); setAct(0); setResult(null); setGoal(""); setShown(0); setAsk(mode === "ask");
    setTimeout(() => input.current?.focus(), 30);
  }, [mode]);

  const go = (href: string) => { router.push(href); onClose(); };
  const items: Item[] = useMemo(() => {
    const s = q.trim().toLowerCase();
    const actions: Item[] = [
      { id: "ask", group: "Actions", label: "Ask Plotline to break down a goal", icon: <Sparkles size={15} className="text-ember" />, hint: "AI", run: () => { setAsk(true); setGoal(q); setTimeout(() => input.current?.focus(), 10); } },
      { id: "new", group: "Actions", label: "Create issue", icon: <FilePlus2 size={15} />, hint: "C", run: () => { onClose(); openCreate(q ? { title: q } : undefined); } },
      { id: "theme", group: "Actions", label: "Toggle theme", icon: <Moon size={15} />, run: () => { toggleTheme(); onClose(); } },
      { id: "p-board", group: "Go to", label: "Board", icon: <Columns3 size={15} />, run: () => go("/app/") },
      { id: "p-list", group: "Go to", label: "List", icon: <LayoutList size={15} />, run: () => go("/app/list/") },
      { id: "p-cycles", group: "Go to", label: "Cycles", icon: <RotateCw size={15} />, run: () => go("/app/cycles/") },
      { id: "p-ins", group: "Go to", label: "Insights", icon: <BarChart3 size={15} />, run: () => go("/app/insights/") },
      { id: "p-inbox", group: "Go to", label: "Inbox", icon: <Inbox size={15} />, run: () => go("/app/inbox/") },
      { id: "p-set", group: "Go to", label: "Settings", icon: <Settings size={15} />, run: () => go("/app/settings/") },
    ];
    // fuzzy-ish: every typed character must appear in order
    const fuzzy = (t: string) => { let k = 0; for (const ch of t.toLowerCase()) if (ch === s[k]) k++; return k === s.length; };
    const found = issues.filter(i => !s || fuzzy(`${i.id} ${i.title}`)).slice(0, s ? 8 : 5)
      .map(i => ({ id: i.id, group: "Issues", label: i.title, hint: i.id, icon: <StatusIcon s={i.status} />, run: () => { onClose(); openIssue(i.id); } }));
    return [...actions.filter(a => !s || fuzzy(a.label) || a.id === "ask" || a.id === "new"), ...found];
  }, [q, issues]); // eslint-disable-line react-hooks/exhaustive-deps

  const runAsk = () => {
    if (!goal.trim()) return;
    const r = breakdown(goal);
    setResult(r); setPicked(r.map(() => true)); setShown(0);
    r.forEach((_, k) => setTimeout(() => setShown(k + 1), 350 + k * 220));
  };
  const addAll = () => {
    if (!result) return;
    const chosen = result.filter((_, k) => picked[k]);
    chosen.forEach(r => createIssue({ title: r.title, description: `Suggested by Ask Plotline for “${goal.trim()}”. Estimate: ${r.est}.`, status: "todo", labels: ["feature"] }, true));
    toast(`${chosen.length} issues added to Todo`); markTour("ask");
    onClose(); router.push("/app/");
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (ask) {
      if (e.key === "Enter" && !result) { e.preventDefault(); runAsk(); }
      else if (e.key === "Enter" && result && (e.metaKey || e.ctrlKey || shown >= result.length)) { e.preventDefault(); addAll(); }
      else if (e.key === "Backspace" && !goal) { setAsk(false); setResult(null); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setAct(a => Math.min(items.length - 1, a + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setAct(a => Math.max(0, a - 1)); }
    if (e.key === "Enter") { e.preventDefault(); items[act]?.run(); }
  };
  useEffect(() => { list.current?.querySelector(`[data-i="${act}"]`)?.scrollIntoView({ block: "nearest" }); }, [act]);

  let lastGroup = "";
  return (
    <AnimatePresence>
      {mode && (
        <div className="fixed inset-0 z-[80] flex justify-center px-3 pt-[14vh]">
          <motion.div className="fixed inset-0 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={ask ? "Ask Plotline" : "Command palette"} onKeyDown={onKey}
            className="float relative h-fit w-[min(620px,100%)] overflow-hidden rounded-[10px] bg-paper"
            initial={{ opacity: 0, y: -8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: .98 }} transition={{ type: "spring", stiffness: 460, damping: 34 }}>
            <div className="flex items-center gap-2.5 border-b border-line px-4">
              {ask ? <button onClick={() => { setAsk(false); setResult(null); }} aria-label="Back to search" className="grid h-7 w-7 place-items-center rounded-md hover:bg-soft"><ArrowLeft size={15} /></button> : <Search size={16} className="text-faint" />}
              {ask && <span className="flex items-center gap-1 rounded-md bg-ember-soft px-2 py-0.5 text-[12.5px] font-semibold text-ember"><Sparkles size={12} />Ask</span>}
              <input ref={input} value={ask ? goal : q} onChange={e => (ask ? (setGoal(e.target.value), setResult(null)) : (setQ(e.target.value), setAct(0)))}
                placeholder={ask ? "Describe a goal, e.g. Redesign onboarding" : "Search issues and pages, or type a command…"} aria-label={ask ? "Goal" : "Search"}
                className="h-14 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-faint" />
              <span className="kbd">Esc</span>
            </div>

            {!ask && (
              <ul ref={list} role="listbox" className="max-h-[380px] overflow-y-auto p-1.5 scroll-quiet">
                {items.map((it, k) => {
                  const head = it.group !== lastGroup ? (lastGroup = it.group) : null;
                  return (
                    <li key={it.id} role="presentation">
                      {head && <p className="px-2.5 pb-1 pt-2.5 text-[11.5px] font-semibold text-faint">{head}</p>}
                      <div role="option" aria-selected={k === act} data-i={k} onMouseMove={() => setAct(k)} onClick={it.run}
                        className={cn("flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[14px]", k === act && "bg-soft")}>
                        {it.icon}<span className="truncate">{it.label}</span>{it.hint && <span className="ml-auto font-mono text-[11.5px] text-faint">{it.hint}</span>}
                      </div>
                    </li>
                  );
                })}
                {!items.length && <li className="px-3 py-6 text-center text-[14px] text-muted">No results. Press Enter on “Create issue” to add it.</li>}
              </ul>
            )}

            {ask && (
              <div className="p-4">
                {!result ? (
                  <div className="text-[14px] text-muted">
                    <p>Type what you want to ship and press <span className="kbd">Enter</span>. Plotline suggests 4–6 subtasks with rough estimates.</p>
                    <div className="mt-3 flex flex-wrap gap-2">{["Redesign onboarding", "Add SSO login", "Fix crash on archived issues", "Weekly report dashboard"].map(s => <button key={s} onClick={() => { setGoal(s); setTimeout(() => input.current?.focus(), 0); }} className="rounded-md px-2.5 py-1 text-[13px] shadow-[inset_0_0_0_1px_var(--line)] hover:bg-sunk">{s}</button>)}</div>
                  </div>
                ) : (
                  <>
                    <ul className="grid gap-1">
                      {result.map((r, k) => (
                        <motion.li key={r.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: k < shown ? 1 : 0, y: k < shown ? 0 : 6 }} transition={{ duration: .3, ease: [.23, 1, .32, 1] }}>
                          <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-[14px] hover:bg-sunk">
                            <input type="checkbox" checked={picked[k]} onChange={() => setPicked(p => p.map((v, j) => (j === k ? !v : v)))} className="h-4 w-4 accent-ember" />
                            {r.title}<span className="ml-auto font-mono text-[12px] text-faint">{r.est}</span>
                          </label>
                        </motion.li>
                      ))}
                    </ul>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-[12.5px] text-muted">{picked.filter(Boolean).length} selected, they land in Todo</span>
                      <button onClick={addAll} disabled={shown < result.length || !picked.some(Boolean)} className="btn btn-dark btn-sm"><Check size={14} />Add to board<CornerDownLeft size={13} className="opacity-60" /></button>
                    </div>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
