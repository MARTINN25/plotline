"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LayoutGroup, MotionValue, motion, useScroll, useTransform } from "motion/react";
import { BarChart3, Columns3, RotateCw } from "lucide-react";
import { Avatar, MaskLines, PriorityIcon, StatusIcon, cn } from "@/components/ui";
import { PEOPLE, Priority } from "@/lib/data";

const who = (id: string) => PEOPLE.find(p => p.id === id)!;
const shot = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-shot");

/* ---- Boards: click a card to move it along ---- */
function BoardDemo() {
  const cols = ["Todo", "In progress", "Done"] as const;
  const [cards, setCards] = useState([
    { id: "PLT-102", t: "Fix date picker on Safari", w: "sara", p: "high" as Priority, c: 0 },
    { id: "PLT-114", t: "Rate limits on the API", w: "ravi", p: "medium" as Priority, c: 0 },
    { x: 1, id: "PLT-121", t: "Onboarding checklist", w: "ama", p: "medium" as Priority, c: 0 },
    { x: 1, id: "PLT-119", t: "Export issues to CSV", w: "jonas", p: "low" as Priority, c: 0 },
    { id: "PLT-113", t: "Faster board loading", w: "liam", p: "urgent" as Priority, c: 1 },
    { id: "PLT-128", t: "Weekly report email", w: "maya", p: "high" as Priority, c: 1 },
    { x: 1, id: "PLT-117", t: "Slack notifications", w: "jonas", p: "medium" as Priority, c: 1 },
    { id: "PLT-106", t: "Dark theme tokens", w: "ama", p: "low" as Priority, c: 2 },
    { x: 1, id: "PLT-104", t: "Login with Google", w: "sara", p: "high" as Priority, c: 2 },
  ]);
  return (
    <LayoutGroup>
      <div className="grid h-full grid-cols-3 gap-2.5">
        {cols.map((n, ci) => (
          <div key={n} className="flex flex-col gap-2 rounded-lg bg-sunk p-2.5">
            <p className="flex items-center gap-1.5 px-1 text-[12.5px] font-semibold"><StatusIcon s={ci === 0 ? "todo" : ci === 1 ? "progress" : "done"} size={12} />{n}<span className="text-muted max-sm:hidden">{cards.filter(c => c.c === ci).length}</span><span className="text-muted sm:hidden">{cards.filter(c => c.c === ci && !("x" in c)).length}</span></p>
            {cards.filter(c => c.c === ci).map(c => (
              <motion.button layout layoutId={`f-${c.id}`} key={c.id} onClick={() => setCards(cs => cs.map(x => (x.id === c.id ? { ...x, c: (x.c + 1) % 3 } : x)))}
                transition={{ type: "spring", stiffness: 320, damping: 30 }} aria-label={`${c.t}: move to next column`}
                className={cn("rounded-md bg-paper p-2.5 text-left text-[12.5px] shadow-[0_0_0_1px_var(--line)] hover:shadow-[0_0_0_1.5px_var(--color-ember)]", "x" in c && "max-sm:hidden")}>
                <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-faint"><PriorityIcon p={c.p} size={11} />{c.id}<span className="ml-auto"><Avatar p={who(c.w)} size={18} /></span></span>
                <span className={cn("mt-1 block font-medium", c.c === 2 && "text-muted line-through")}>{c.t}</span>
              </motion.button>
            ))}
          </div>
        ))}
      </div>
    </LayoutGroup>
  );
}

/* ---- Cycles: ring + burndown, drag the day slider to scrub through the cycle ---- */
function CyclesDemo() {
  const [day, setDay] = useState(8);
  const total = 22, ideal = (d: number) => total * (1 - d / 14);
  const actualAt = [22, 21, 21, 19, 20, 17, 15, 13, 11, 10, 8, 6, 5, 3, 1];
  const done = total - actualAt[day], pct = done / total;
  const X = (d: number) => 20 + d * 30, Y = (v: number) => 16 + (1 - v / total) * 170;
  const r = 46, c = 2 * Math.PI * r;
  return (
    <div className="grid h-full grid-cols-[170px_1fr] gap-4 max-sm:grid-cols-1">
      <div className="grid place-items-center rounded-lg bg-sunk">
        <svg viewBox="0 0 120 120" className="w-[132px]" role="img" aria-label={`${Math.round(pct * 100)}% done`}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="var(--soft)" strokeWidth="12" />
          <motion.circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-ember)" strokeWidth="12" strokeLinecap="round" transform="rotate(-90 60 60)" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--ink)">{Math.round(pct * 100)}%</text>
          <text x="60" y="76" textAnchor="middle" fontSize="10" fill="var(--muted)">{14 - day} days left</text>
        </svg>
      </div>
      <div className="flex flex-col rounded-lg bg-sunk p-3">
        <p className="flex justify-between text-[12.5px] font-semibold">Cycle 24 burndown <span className={cn("font-medium", actualAt[day] <= ideal(day) + 1 ? "text-done" : "text-urgent")}>{actualAt[day] <= ideal(day) + 1 ? "On track" : "Behind"}</span></p>
        <svg viewBox="0 0 460 200" className="mt-1 w-full flex-1" aria-hidden>
          {[0, 1, 2, 3].map(k => <line key={k} x1="20" x2="440" y1={16 + k * 56.6} y2={16 + k * 56.6} stroke="var(--line)" />)}
          <line x1={X(0)} y1={Y(total)} x2={X(14)} y2={Y(0)} stroke="var(--faint)" strokeDasharray="5 5" />
          <polyline fill="none" stroke="var(--color-ember)" strokeWidth="3" strokeLinejoin="round" points={actualAt.slice(0, day + 1).map((v, d) => `${X(d)},${Y(v)}`).join(" ")} />
          <circle cx={X(day)} cy={Y(actualAt[day])} r="6" fill="var(--color-ember)" stroke="var(--paper)" strokeWidth="2" />
        </svg>
        <label className="flex items-center gap-3 text-[12px] text-muted">Day {day}
          <input type="range" min={0} max={14} value={day} onChange={e => setDay(+e.target.value)} className="flex-1 accent-ember" aria-label="Day of the cycle" />
          {done} of {total} done
        </label>
      </div>
    </div>
  );
}

/* ---- Insights: hover a bar to read it, switch the range ---- */
function InsightsDemo() {
  const [range, setRange] = useState<"30" | "90">("30");
  const [hover, setHover] = useState<number | null>(null);
  const data = range === "30" ? [14, 17, 15, 19, 23] : [9, 11, 10, 13, 12, 15, 14, 16, 17, 15, 19, 21, 23];
  const max = Math.max(...data);
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2.5">
        {[["Shipped", range === "30" ? "88" : "195", "+18%"], ["Cycle time", "2.1 d", "−0.4 d"], ["Open bugs", "7", "−3"]].map(([k, v, d]) => (
          <div key={k} className="rounded-lg bg-sunk p-3"><p className="text-[12px] text-muted">{k}</p><p className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{v}</p><p className="text-[12px] font-semibold text-done">{d}</p></div>
        ))}
      </div>
      <div className="flex flex-1 flex-col rounded-lg bg-sunk p-3">
        <div className="flex items-center justify-between text-[12.5px] font-semibold">Issues completed per week
          <span className="flex rounded-md bg-paper p-0.5 shadow-[0_0_0_1px_var(--line)]">{(["30", "90"] as const).map(r => <button key={r} onClick={() => setRange(r)} aria-pressed={range === r} className={cn("rounded px-2 py-0.5 text-[11.5px]", range === r ? "bg-ink text-paper" : "text-muted")}>{r} days</button>)}</span>
        </div>
        <div className="relative mt-2 flex flex-1 items-end gap-1.5" onMouseLeave={() => setHover(null)}>
          {data.map((v, i) => (
            <motion.button key={`${range}-${i}`} layout initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * .03, type: "spring", stiffness: 200, damping: 24 }}
              onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} aria-label={`Week ${i + 1}: ${v} issues`}
              className={cn("relative flex-1 origin-bottom rounded-t", i === data.length - 1 ? "bg-ember" : hover === i ? "bg-sand" : "bg-soft")} style={{ height: `${(v / max) * 100}%` }}>
              {hover === i && <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-1.5 py-0.5 text-[11px] font-semibold text-paper">{v}</span>}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- Ask Plotline: pick a goal, watch it break down ---- */
const FEATURES = [
  { id: "boards", icon: Columns3, name: "Boards", line: "Every issue on one board, grouped the way your team works.", hint: "Click a card to move it along", Demo: BoardDemo },
  { id: "cycles", icon: RotateCw, name: "Cycles", line: "Two weeks, one goal, a burndown that tells you early if you will make it.", hint: "Drag the day slider", Demo: CyclesDemo },
  { id: "insights", icon: BarChart3, name: "Insights", line: "What shipped, how fast, and where work gets stuck.", hint: "Hover a bar, switch the range", Demo: InsightsDemo },
];

/* one feature per panel; the panel nearest the middle is full size, the others step back */
function Panel({ f, k, n, p }: { f: typeof FEATURES[number]; k: number; n: number; p: MotionValue<number> }) {
  const d = useTransform(p, v => Math.min(1, Math.abs(v * (n - 1) - k)));
  const scale = useTransform(d, v => 1 - v * 0.07);
  const opacity = useTransform(d, v => 1 - v * 0.5);
  return (
    <motion.article style={{ scale, opacity }} className="grid w-[min(1080px,82vw)] shrink-0 gap-6 rounded-[14px] bg-paper p-[clamp(18px,2.4vw,32px)] shadow-[0_0_0_1px_var(--line),0_40px_80px_-40px_rgba(60,45,25,.35)] max-[999px]:w-[86vw] max-[999px]:snap-center min-[1000px]:grid-cols-[4fr_7fr]">
      <div className="flex flex-col">
        <span className="grid h-11 w-11 place-items-center rounded-[10px] bg-ember-soft text-ember"><f.icon size={20} /></span>
        <h3 className="mt-5 text-[clamp(30px,3.2vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">{f.name}</h3>
        <p className="mt-3 max-w-[30ch] text-[17px] leading-relaxed text-muted">{f.line}</p>
        <p className="mt-auto pt-6 text-[14px] font-semibold text-ember-light max-[999px]:pt-4">{f.hint}</p>
      </div>
      <div className="relative h-[400px] overflow-hidden rounded-[10px] bg-sunk p-4 shadow-[inset_0_0_0_1px_var(--line)] max-sm:h-[440px]"><f.Demo /></div>
    </motion.article>
  );
}

export function FeatureShowcase() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [span, setSpan] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, v => -v * span);
  const bar = useTransform(scrollYProgress, v => v);
  useEffect(() => {
    const f = () => { const t = track.current; if (!t) return; setSpan(innerWidth < 1000 ? 0 : Math.max(0, t.scrollWidth - t.clientWidth)); };
    f(); addEventListener("resize", f); return () => removeEventListener("resize", f);
  }, []);
  return (
    <section ref={ref} id="features" className="relative min-[1000px]:h-[300svh]">
      <div className="flex flex-col justify-center overflow-hidden py-[clamp(56px,7vw,96px)] min-[1000px]:sticky min-[1000px]:top-0 min-[1000px]:h-[100svh] min-[1000px]:py-0">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-6 px-[clamp(16px,3vw,44px)]">
          <MaskLines lines={["Everything a product team", "needs, nothing it doesn't"]} className="text-[clamp(32px,3.6vw,52px)] font-semibold leading-[1.04] tracking-[-0.03em]" />
          <div className="flex items-center gap-4">
            <span className="h-1 w-40 overflow-hidden rounded-full bg-soft max-[999px]:hidden"><motion.i style={{ scaleX: bar }} className="block h-full origin-left rounded-full bg-ember" /></span>
            <Link href="/app/" className="btn btn-line">Open the full demo</Link>
          </div>
        </div>
        <motion.div ref={track} style={{ x }}
          className="mt-[clamp(28px,4vh,48px)] flex gap-[clamp(16px,2.4vw,32px)] px-[max(clamp(16px,3vw,44px),calc((100vw-1280px)/2+44px))] max-[999px]:snap-x max-[999px]:snap-mandatory max-[999px]:overflow-x-auto max-[999px]:pb-4 max-[999px]:[scrollbar-width:none]">
          {FEATURES.map((f, k) => <Panel key={f.id} f={f} k={k} n={FEATURES.length} p={scrollYProgress} />)}
        </motion.div>
      </div>
    </section>
  );
}
