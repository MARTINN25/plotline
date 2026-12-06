"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/components/ui";

export interface Opt { value: string; label: string; icon?: React.ReactNode; hint?: string }

/* A small, keyboard-friendly dropdown used for status, priority, assignee, labels and filters */
export function Select({ value, options, onChange, label, multi, trigger, className, align = "left", placeholder }: {
  value: string | string[]; options: Opt[]; onChange: (v: string) => void; label: string; multi?: boolean;
  trigger?: React.ReactNode; className?: string; align?: "left" | "right"; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const [q, setQ] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const shown = options.filter(o => o.label.toLowerCase().includes(q.toLowerCase()));
  const isOn = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v);
  const current = options.find(o => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("mousedown", close);
    return () => removeEventListener("mousedown", close);
  }, [open]);
  useEffect(() => { if (open) { setQ(""); setAct(Math.max(0, options.findIndex(o => isOn(o.value)))); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (v: string) => { onChange(v); if (!multi) { setOpen(false); btn.current?.focus(); } };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAct(a => Math.min(shown.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAct(a => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (shown[act]) pick(shown[act].value); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); btn.current?.focus(); }
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button ref={btn} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen(o => !o)}
        className="flex h-8 w-full items-center gap-2 rounded-[6px] px-2.5 text-[13.5px] shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-sunk">
        {trigger ?? (<>{current?.icon}<span className="truncate">{current?.label ?? placeholder ?? label}</span><ChevronDown size={14} className="ml-auto shrink-0 text-faint" /></>)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: .98 }} transition={{ duration: .14 }}
            className={cn("float absolute z-50 mt-1.5 w-[230px] origin-top rounded-[10px] bg-paper p-1.5", align === "right" ? "right-0" : "left-0")} onKeyDown={onKey}>
            {options.length > 6 && <input autoFocus value={q} onChange={e => { setQ(e.target.value); setAct(0); }} placeholder={`Filter ${label.toLowerCase()}…`} className="mb-1 h-8 w-full rounded-md bg-sunk px-2.5 text-[13px] outline-none" aria-label={`Filter ${label}`} />}
            <ul role="listbox" aria-label={label} aria-multiselectable={multi} tabIndex={options.length > 6 ? -1 : 0} autoFocus={options.length <= 6} className="max-h-[280px] overflow-auto outline-none scroll-quiet" ref={el => { if (el && options.length <= 6) el.focus(); }}>
              {shown.map((o, i) => (
                <li key={o.value} role="option" aria-selected={isOn(o.value)} onMouseEnter={() => setAct(i)} onClick={() => pick(o.value)}
                  className={cn("flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px]", i === act && "bg-soft")}>
                  {o.icon}<span className="truncate">{o.label}</span>{o.hint && <span className="ml-auto font-mono text-[11px] text-faint">{o.hint}</span>}
                  {isOn(o.value) && <Check size={14} className={cn("shrink-0 text-ember", !o.hint && "ml-auto")} />}
                </li>
              ))}
              {!shown.length && <li className="px-2.5 py-2 text-[13px] text-muted">Nothing matches</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
