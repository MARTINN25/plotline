"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Person, Priority, Status, priorityOf, statusOf, label as labelOf } from "@/lib/data";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;

/* The Plotline mark: three stacked bars, the middle one already moving */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.02em]", className)} aria-label="Plotline home">
      <span className="grid w-[18px] gap-[2px]" aria-hidden>
        <i className="block h-1 rounded-sm bg-current" />
        <i className="block h-1 w-[70%] rounded-sm bg-ember" />
        <i className="block h-1 w-[45%] rounded-sm bg-current" />
      </span>
      Plotline
    </Link>
  );
}

export function Avatar({ p, size = 22, ring }: { p: Person | null; size?: number; ring?: boolean }) {
  if (!p) return <span className="grid shrink-0 place-items-center rounded-full border border-dashed border-faint text-faint" style={{ width: size, height: size, fontSize: size * .45 }} title="Unassigned">?</span>;
  return (
    <span title={p.name} className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-white", ring && "ring-2 ring-paper")} style={{ width: size, height: size, background: p.color, fontSize: size * .42 }}>
      {p.initials}
    </span>
  );
}

/* priority as bars, urgent as a filled square with "!" (shape + colour, never colour alone) */
export function PriorityIcon({ p, size = 14 }: { p: Priority; size?: number }) {
  const meta = priorityOf(p);
  if (p === "urgent") return <svg width={size} height={size} viewBox="0 0 16 16" aria-label={meta.name}><rect x="1" y="1" width="14" height="14" rx="3.5" fill={meta.color} /><path d="M8 4v5" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><circle cx="8" cy="12" r="1.1" fill="#fff" /></svg>;
  if (p === "none") return <svg width={size} height={size} viewBox="0 0 16 16" aria-label={meta.name}><path d="M3 8h2M7 8h2M11 8h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".5" /></svg>;
  const lit = p === "high" ? 3 : p === "medium" ? 2 : 1;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-label={meta.name}>
      {[0, 1, 2].map(k => <rect key={k} x={2 + k * 4.5} y={10 - k * 3.5} width="3" height={4 + k * 3.5} rx="1" fill={k < lit ? meta.color : "currentColor"} opacity={k < lit ? 1 : .22} />)}
    </svg>
  );
}

export function StatusIcon({ s, size = 14 }: { s: Status; size?: number }) {
  const m = statusOf(s);
  const frac = { backlog: 0, todo: 0, progress: .5, review: .75, done: 1 }[s];
  const r = 6, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-label={m.name} style={{ color: m.color }}>
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={s === "backlog" ? "2 2.2" : undefined} />
      {frac > 0 && frac < 1 && <circle cx="8" cy="8" r={r / 2} fill="none" stroke="currentColor" strokeWidth={r} strokeDasharray={`${(c / 2) * frac} ${c}`} transform="rotate(-90 8 8)" />}
      {frac === 1 && <><circle cx="8" cy="8" r="6.5" fill="currentColor" /><path d="M5.2 8.2l1.9 1.9 3.7-4" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
    </svg>
  );
}

export function LabelPill({ id }: { id: string }) {
  const l = labelOf(id);
  return <span className="inline-flex items-center gap-1.5 rounded-[6px] px-1.5 py-[2px] text-[11.5px] font-medium text-muted shadow-[inset_0_0_0_1px_var(--line)]"><i className="h-1.5 w-1.5 rounded-full" style={{ background: l.color }} />{l.name}</span>;
}

export const fmtDate = (iso: string | null, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) => (iso ? new Date(iso).toLocaleDateString("en-US", opts) : "");

/* Reveal on scroll: CSS does the motion, this only adds `.in` once. Children can stagger with --d. */
export function Reveal({ as: Tag = "div", className, delay = 0, children, ...rest }: { as?: keyof React.JSX.IntrinsicElements; className?: string; delay?: number; children: React.ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as React.ElementType;
  return <Comp ref={ref} className={cn("reveal", className)} style={{ "--d": `${delay}ms` } as React.CSSProperties} {...rest}>{children}</Comp>;
}

/* Headline whose lines slide up from under a mask */
export function MaskLines({ lines, className, as: Tag = "h2", delay = 0 }: { lines: React.ReactNode[]; className?: string; as?: "h1" | "h2" | "h3"; delay?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: .2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => <span key={i} className="line-mask"><span style={{ "--d": `${delay + i * 80}ms` } as React.CSSProperties}>{l}</span></span>)}
    </Tag>
  );
}
