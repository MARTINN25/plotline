"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CornerDownLeft, Search, Sparkles } from "lucide-react";
import { Avatar, MaskLines, PriorityIcon, Reveal, StatusIcon, cn } from "@/components/ui";
import { PEOPLE, PLANS, TESTIMONIALS } from "@/lib/data";
import { breakdown, totalHours } from "@/lib/breakdown";

const who = (id: string) => PEOPLE.find(p => p.id === id)!;
const shot = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-shot");

/* ---------------- logos ---------------- */
export function Logos() {
  const marks = [
    <svg key="a" viewBox="0 0 120 28" className="h-6"><circle cx="12" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="3" /><text x="28" y="20" fontSize="17" fontWeight="700" fill="currentColor">Fernway</text></svg>,
    <svg key="b" viewBox="0 0 110 28" className="h-6"><path d="M4 22L14 6l10 16z" fill="currentColor" /><text x="30" y="20" fontSize="17" fontWeight="600" fill="currentColor">Lumio</text></svg>,
    <svg key="c" viewBox="0 0 140 28" className="h-6"><rect x="3" y="6" width="16" height="16" rx="3" fill="currentColor" /><text x="26" y="20" fontSize="17" fontWeight="700" fill="currentColor" letterSpacing="-.5">Northbeam</text></svg>,
    <svg key="d" viewBox="0 0 120 28" className="h-6"><text x="2" y="20" fontSize="18" fontWeight="800" fill="currentColor" fontStyle="italic">kettle&amp;co</text></svg>,
    <svg key="e" viewBox="0 0 110 28" className="h-6"><path d="M3 20h18M7 14h10M11 8h2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><text x="28" y="20" fontSize="17" fontWeight="600" fill="currentColor">Stackly</text></svg>,
    <svg key="f" viewBox="0 0 110 28" className="h-6"><circle cx="8" cy="14" r="5" fill="currentColor" /><circle cx="18" cy="14" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" /><text x="30" y="20" fontSize="17" fontWeight="700" fill="currentColor">Orbis</text></svg>,
  ];
  return (
    <section id="customers" className="px-[clamp(16px,3vw,44px)] pb-4 pt-[clamp(56px,7vw,96px)] text-center">
      <p className="text-[14px] text-muted">Product teams at 1,400 companies plan their week in Plotline</p>
      <div className="mx-auto mt-6 flex max-w-[1000px] flex-wrap items-center justify-center gap-x-12 gap-y-6 text-faint">{marks}</div>
    </section>
  );
}

/* ---------------- Ask Plotline: type any goal, watch it break into cards ---------------- */
const GOAL_CHIPS = ["Onboarding redesign", "Login with Google", "New pricing page", "Fix the export crash"];
const OWNERS = ["maya", "sara", "liam", "ama", "ravi", "jonas"];
const fmtTotal = (h: number) => (h >= 12 ? `about ${Math.round(h / 6)} days` : `about ${Math.round(h)} hours`);
export function AskBlock() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: .4, once: true });
  const [text, setText] = useState("");
  const [run, setRun] = useState<{ goal: string; n: number } | null>(null);
  const [touched, setTouched] = useState(false);
  const reduce = useReducedMotion();
  const tasks = run ? breakdown(run.goal) : [];
  const go = (goal: string) => { if (!goal.trim()) return; setText(goal); setRun(r => ({ goal, n: (r?.n ?? 0) + 1 })); };

  // the first goal types itself, once, unless the visitor got there first
  useEffect(() => {
    if (!inView || touched) return;
    const g = GOAL_CHIPS[0];
    if (shot() || reduce) { go(g); return; }
    const timers: ReturnType<typeof setTimeout>[] = [];
    [...g].forEach((_, k) => timers.push(setTimeout(() => setText(g.slice(0, k + 1)), 300 + k * 55)));
    timers.push(setTimeout(() => go(g), 300 + g.length * 55 + 350));
    return () => timers.forEach(clearTimeout);
  }, [inView, touched]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="ask" className="px-[clamp(16px,3vw,44px)] py-[clamp(72px,9vw,140px)]">
      <div ref={ref} className="mx-auto max-w-[1080px] text-center">
        <MaskLines lines={["Big goal in,", "small tasks out"]} className="text-[clamp(40px,6vw,88px)] font-semibold leading-[.98] tracking-[-0.04em]" />
        <p className="mx-auto mt-5 max-w-[46ch] text-[18px] leading-relaxed text-muted">Write what you want to ship. Plotline splits it into tasks with owners and estimates. Try your own.</p>

        <form onSubmit={e => { e.preventDefault(); setTouched(true); go(text); }}
          className="mx-auto mt-9 flex max-w-[760px] items-center gap-3 rounded-[14px] bg-paper p-2.5 pl-5 text-left shadow-[0_0_0_1px_var(--line),0_30px_60px_-28px_rgba(60,45,25,.4)] focus-within:shadow-[0_0_0_2px_var(--color-ember),0_30px_60px_-28px_rgba(60,45,25,.4)]">
          <Sparkles size={20} className="shrink-0 text-ember" />
          <label htmlFor="ask-goal" className="sr-only">A goal to break down</label>
          <input id="ask-goal" value={text} onChange={e => { setTouched(true); setText(e.target.value); }} placeholder="Describe a goal, e.g. mobile app beta"
            className="h-12 min-w-0 flex-1 bg-transparent text-[clamp(16px,1.6vw,20px)] font-medium outline-none placeholder:text-faint" autoComplete="off" />
          <button type="submit" className="btn btn-ember h-12 px-5 text-[15px] max-sm:px-3.5">Break it down</button>
        </form>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {GOAL_CHIPS.map(g => (
            <button key={g} onClick={() => { setTouched(true); go(g); }}
              className={cn("rounded-full px-3.5 py-1.5 text-[14px] transition-colors", run?.goal === g ? "bg-ink text-paper" : "bg-paper text-muted shadow-[0_0_0_1px_var(--line)] hover:text-ink")}>{g}</button>
          ))}
        </div>

        <div className="relative mt-10 min-h-[340px] text-left max-sm:min-h-[560px]">
          <AnimatePresence mode="popLayout">
            {run && (
              <motion.div key={run.n} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" exit={{ opacity: 0, y: -16, transition: { duration: .25 } }}>
                {tasks.map((t, k) => {
                  const p = who(OWNERS[k % OWNERS.length]);
                  const tilt = ((k * 37) % 9 - 4) * 1.6;
                  return (
                    <motion.div key={t.title}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -120, scale: .7, rotate: tilt * 2 }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                      transition={reduce ? { duration: .2 } : { type: "spring", stiffness: 260, damping: 22, delay: k * .07 }}
                      className="flex items-center gap-3 rounded-[12px] bg-paper p-4 shadow-[0_0_0_1px_var(--line),0_14px_30px_-20px_rgba(60,45,25,.4)]">
                      <StatusIcon s="todo" size={15} />
                      <span className="min-w-0 flex-1 text-[15.5px] font-medium leading-snug">{t.title}</span>
                      <span className="rounded-md bg-sunk px-2 py-0.5 text-[13px] font-semibold tabular-nums text-muted">{t.est}</span>
                      <Avatar p={p} size={24} />
                    </motion.div>
                  );
                })}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: tasks.length * .07 + .3 }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-soft p-4 pl-5 text-night-ink sm:col-span-2 lg:col-span-3">
                  <span className="text-[15.5px]"><b className="font-semibold">{tasks.length} tasks</b> <span className="text-night-muted">for “{run.goal}”, {fmtTotal(totalHours(tasks.map(t => t.est)))} of work</span></span>
                  <Link href="/app/?ask=1" className="btn btn-ember">Add them in the demo</Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------------- the week, already written: a report that prints itself, per team ---------------- */
type Rep = { shipped: number; slipped: number; cycle: string; bars: number[]; top: string[]; note: string };
const REPORTS: Record<string, Rep> = {
  Web: { shipped: 23, slipped: 4, cycle: "2.1d", bars: [.42, .55, .48, .7, .62, .92], top: ["Onboarding redesign", "Login with Google", "Dark theme tokens"], note: "Onboarding shipped two days early. The pricing page is waiting on copy: Ama could use a hand." },
  Mobile: { shipped: 14, slipped: 2, cycle: "2.8d", bars: [.5, .38, .6, .52, .66, .74], top: ["Three crash fixes", "Offline drafts", "New tab bar"], note: "Push alerts are in review. Crash rate is down 40% since Tuesday." },
  Platform: { shipped: 19, slipped: 5, cycle: "3.0d", bars: [.6, .55, .47, .58, .5, .81], top: ["Faster board loading", "Search index rebuild", "Audit log export"], note: "Boards load 3 times faster. Rate limits slipped: Ravi is covering two on-calls." },
};
function Num({ v }: { v: number }) {
  const [x, setX] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    const a = from.current, t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 600); setX(Math.round(a + (v - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(f); else from.current = v; };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{x}</>;
}
const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <p className="flex items-baseline gap-2"><span>{k}</span><span className="h-px flex-1 translate-y-[-3px] border-b border-dotted border-faint" /><b className="font-semibold tabular-nums">{v}</b></p>
);
function Receipt({ team, R }: { team: string; R: Rep }) {
  return (
    <div data-theme="light" className="receipt w-full bg-paper px-6 pb-9 pt-6 font-mono text-[13.5px] leading-[1.75] text-ink shadow-[0_24px_40px_-24px_rgba(60,45,25,.45)]">
      <p className="text-center text-[15px] font-semibold">Plotline weekly</p>
      <p className="text-center text-muted">Week 49, {team} team<br />Fri, Dec 4, 4:00 pm</p>
      <hr className="my-3 border-dashed border-line" />
      <Row k="Shipped" v={<Num v={R.shipped} />} />
      <Row k="Slipped" v={<Num v={R.slipped} />} />
      <Row k="Cycle time" v={R.cycle} />
      <hr className="my-3 border-dashed border-line" />
      <p className="text-muted">Shipped per day</p>
      <div className="mt-1.5 flex h-[56px] items-end gap-1.5">
        {R.bars.map((h, i) => <i key={i} className={cn("block flex-1 rounded-[2px]", i === 5 ? "bg-ember" : "bg-ink/80")} style={{ height: `${h * 100}%` }} />)}
      </div>
      <p className="mt-1 flex justify-between text-[11px] text-faint">{["M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}</p>
      <hr className="my-3 border-dashed border-line" />
      <p className="text-muted">Top of the week</p>
      {R.top.map(t => <p key={t} className="flex gap-2"><span className="text-done">✓</span>{t}</p>)}
      <hr className="my-3 border-dashed border-line" />
      <p className="flex gap-2 font-sans text-[14px] leading-relaxed text-ember-ink"><Sparkles size={14} className="mt-1 shrink-0 text-ember" />{R.note}</p>
      <p className="mt-4 text-center text-faint">Nobody had to write this.</p>
    </div>
  );
}
export function WeekReport() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: .3, once: true });
  const reduce = useReducedMotion();
  const [team, setTeam] = useState<keyof typeof REPORTS>("Web");
  const [n, setN] = useState(0);   // bumps on every print, so the old receipt tears off
  const print = (t: keyof typeof REPORTS) => { setTeam(t); setN(x => x + 1); };
  const instant = reduce || shot();
  return (
    <section id="report" className="px-[clamp(16px,3vw,44px)] py-[clamp(72px,9vw,140px)]">
      <div ref={ref} className="mx-auto grid max-w-[1180px] items-start gap-[clamp(32px,6vw,96px)] md:grid-cols-[1fr_440px]">
        <div className="md:sticky md:top-32">
          <MaskLines lines={["Your week,", "already written"]} className="text-[clamp(40px,5.4vw,80px)] font-semibold leading-[.98] tracking-[-0.04em]" />
          <p className="mt-5 max-w-[40ch] text-[18px] leading-relaxed text-muted">Every Friday at four, Plotline prints what shipped, what slipped and who needs a hand. Pick a team.</p>
          <div role="tablist" aria-label="Team report" className="mt-7 flex flex-wrap gap-2">
            {(Object.keys(REPORTS) as (keyof typeof REPORTS)[]).map(t => (
              <button key={t} role="tab" aria-selected={team === t} onClick={() => print(t)}
                className={cn("btn btn-lg", team === t ? "btn-ember" : "btn-line")}>{t}</button>
            ))}
          </div>
          <Link href="/app/insights/" className="mt-8 inline-block text-[15px] font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-ember">See it in Insights</Link>
        </div>

        {/* the printer: a slot, and the paper feeding out of it */}
        <div className="relative mx-auto w-full max-w-[440px]">
          <div className="relative z-[2] flex h-14 items-center justify-between rounded-[14px] bg-soft px-5 shadow-[0_0_0_1px_var(--line),0_18px_30px_-18px_rgba(0,0,0,.6)]">
            <span className="text-[13px] font-semibold text-night-muted">Friday, 4:00 pm</span>
            <span className={cn("h-2.5 w-2.5 rounded-full", inView ? "bg-done-light" : "bg-night-dim")} aria-hidden />
          </div>
          <div className="relative z-[1] mx-4 -mt-2 h-3 rounded-b-md bg-swatch-dark-1" aria-hidden />
          <div className="relative mx-6 -mt-1 min-h-[640px] overflow-hidden">
            <AnimatePresence initial={false}>
              {inView && (
                <motion.div key={n}
                  initial={instant ? { y: 0 } : { y: "-100%" }}
                  animate={{ y: 0, rotate: 0 }}
                  exit={instant ? { opacity: 0 } : { y: 140, rotate: 4, opacity: 0, transition: { duration: .45, ease: [.55, 0, .7, .2] } }}
                  transition={{ duration: instant ? 0 : 2.2, ease: [.3, .1, .3, 1] }}
                  className="absolute inset-x-0 top-0">
                  <Receipt team={team} R={REPORTS[team]} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: .6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (shot()) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref} className="tabular-nums">{v}{suffix}</span>;
}
export function Stats() {
  const s = [[38, "%", "fewer status meetings"], [2, "×", "faster from idea to release"], [91, "%", "of teams still use it after a year"]] as const;
  return (
    <section className="px-[clamp(16px,3vw,44px)] pb-[clamp(56px,7vw,112px)]">
      <div className="mx-auto grid max-w-[1180px] gap-3 md:grid-cols-3">
        {s.map(([n, u, l], i) => (
          <Reveal key={l} delay={i * 70} className="rounded-[10px] bg-paper p-7 shadow-[0_0_0_1px_var(--line)]">
            <p className="text-[clamp(48px,5vw,72px)] font-semibold leading-none tracking-[-0.04em]"><Count to={n} suffix={u} /></p>
            <p className="mt-3 text-[16px] text-muted">{l}</p>
          </Reveal>
        ))}
      </div>
      <p className="mx-auto mt-3 max-w-[1180px] text-[12.5px] text-faint">From a survey of 312 Plotline teams, October 2026.</p>
    </section>
  );
}

/* ---------------- testimonials ---------------- */
export function Testimonials() {
  return (
    <section className="px-[clamp(16px,3vw,44px)] pb-[clamp(56px,7vw,112px)]">
      <div className="mx-auto max-w-[1180px]">
        <MaskLines lines={["Teams that stopped chasing status"]} className="text-[clamp(32px,3.6vw,52px)] font-semibold leading-[1.04] tracking-[-0.03em]" />
        <div className="mt-9 grid gap-3 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal as="figure" key={t.name} delay={i * 80} className="flex flex-col rounded-[10px] bg-paper p-6 shadow-[0_0_0_1px_var(--line)]">
              <blockquote className="flex-1 text-[18px] leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full text-[14px] font-semibold text-white" style={{ background: t.color }}>{t.initials}</span><span><b className="block text-[14.5px]">{t.name}</b><small className="text-[13px] text-muted">{t.role}</small></span></figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- pricing: drag the team size, watch the bill ---------------- */
function Money({ v }: { v: number }) {
  const [x, setX] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    const a = from.current, t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 450); const y = a + (v - a) * (1 - Math.pow(1 - k, 3)); setX(y); from.current = y; if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>${Math.round(x).toLocaleString("en-US")}</>;
}
export function PricingTeaser() {
  const [seats, setSeats] = useState(12);
  const [plan, setPlan] = useState<"free" | "team" | "business">("team");
  const eff = plan === "free" && seats > 10 ? "team" : plan;
  const P = PLANS.find(p => p.id === eff)!;
  const pct = ((seats - 1) / 99) * 100;
  return (
    <section id="plans" className="px-[clamp(16px,3vw,44px)] py-[clamp(72px,9vw,140px)]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-[clamp(32px,6vw,96px)] lg:grid-cols-[1fr_1.1fr]">
        <div>
          <MaskLines lines={["Pay for people,", "not for features"]} className="text-[clamp(40px,5.4vw,80px)] font-semibold leading-[.98] tracking-[-0.04em]" />
          <p className="mt-5 max-w-[40ch] text-[18px] leading-relaxed text-muted">Free up to 10 people. After that one price per person, every feature of the plan included.</p>
          <Link href="/pricing/" className="mt-8 inline-block text-[15px] font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-ember">Compare every plan</Link>
        </div>

        <div className="rounded-[16px] bg-paper p-[clamp(22px,3vw,40px)] text-night-ink shadow-[0_0_0_1px_var(--line)]">
          <div role="radiogroup" aria-label="Plan" className="grid grid-cols-3 gap-1.5 rounded-[10px] bg-white/[.06] p-1.5">
            {PLANS.map(p => (
              <button key={p.id} role="radio" aria-checked={eff === p.id} onClick={() => setPlan(p.id as typeof plan)}
                className="relative rounded-[7px] px-3 py-2.5 text-left">
                {eff === p.id && <motion.span layoutId="price-plan" className="absolute inset-0 rounded-[7px] bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className={cn("relative block text-[15px] font-semibold", eff === p.id ? "text-canvas" : "text-night-ink")}>{p.name}</span>
                <span className={cn("relative block text-[13px]", eff === p.id ? "text-canvas/70" : "text-night-muted")}>${p.price} a person</span>
              </button>
            ))}
          </div>

          <p className="mt-8 flex items-baseline justify-between text-[15px] text-night-muted"><label htmlFor="seats">People on your team</label><b className="text-[22px] font-semibold tabular-nums text-night-ink">{seats}</b></p>
          <input id="seats" type="range" min={1} max={100} value={seats} onChange={e => setSeats(+e.target.value)}
            className="seat-range mt-3 w-full" style={{ "--p": `${pct}%` } as React.CSSProperties} />
          <p className="mt-1.5 flex justify-between text-[12.5px] text-night-dim"><span>1</span><span>100</span></p>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
            <div>
              <p className="text-[clamp(52px,6vw,84px)] font-semibold leading-none tracking-[-0.04em] tabular-nums"><Money v={seats * P.price} /></p>
              <p className="mt-2 text-[15px] text-night-muted">a month for {seats} {seats === 1 ? "person" : "people"} on {P.name}</p>
            </div>
            <Link href="/login/" className="btn btn-ember btn-lg">Start free</Link>
          </div>
          <p className="mt-4 min-h-[1.5em] text-[13.5px] text-ember-light">{plan === "free" && seats > 10 ? "Free covers up to 10 people, so this is the Team price." : ""}</p>
        </div>
      </div>
    </section>
  );
}

/* the closing call: a fan of task cards opens behind the headline */
const FAN = [
  { t: "Ship onboarding redesign", c: "bg-ember text-on-ember", r: -16, x: -330, y: 30 },
  { t: "Login with Google", c: "bg-canvas", r: -8, x: -170, y: -10 },
  { t: "Faster board loading", c: "bg-paper", r: 0, x: 0, y: -26 },
  { t: "Weekly report email", c: "bg-canvas", r: 8, x: 170, y: -10 },
  { t: "Mobile push alerts", c: "bg-ember text-on-ember", r: 16, x: 330, y: 30 },
];
export function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const open = useInView(ref, { amount: .5, once: true }) || shot();
  return (
    <section className="px-[clamp(16px,3vw,44px)] pb-[clamp(56px,7vw,112px)]">
      <div ref={ref} className="relative mx-auto flex max-w-[1280px] flex-col items-center overflow-hidden rounded-[16px] bg-paper px-6 pb-[clamp(48px,6vw,88px)] pt-[clamp(150px,16vw,210px)] text-center shadow-[0_0_0_1px_var(--line)]">
        <div data-theme="light" className="pointer-events-none absolute left-1/2 top-[clamp(36px,5vw,64px)] h-[110px] w-0 bg-transparent max-sm:scale-[.62]" aria-hidden>
          {FAN.map((f, i) => (
            <motion.div key={f.t} initial={false}
              animate={open ? { x: f.x - 105, y: f.y, rotate: f.r, opacity: 1 } : { x: -105, y: 40, rotate: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16, delay: .1 + Math.abs(i - 2) * .08 }}
              className={cn("absolute left-0 top-0 w-[210px] rounded-[12px] p-3.5 text-left shadow-[0_0_0_1px_var(--line),0_22px_40px_-20px_rgba(60,45,25,.5)]", f.c)}>
              <p className="flex items-center justify-between text-[11.5px] opacity-70"><span className="font-mono">PLT-{160 + i}</span><StatusIcon s={i === 2 ? "done" : "todo"} size={13} /></p>
              <p className="mt-1.5 text-[14.5px] font-semibold text-inherit">{f.t}</p>
            </motion.div>
          ))}
        </div>
        <h2 className="relative max-w-[14ch] text-[clamp(44px,6.4vw,96px)] font-semibold leading-[.96] tracking-[-0.045em]">Your next release starts here</h2>
        <p className="relative mt-5 max-w-[44ch] text-[18px] text-muted">Set up a workspace in two minutes and bring your issues from Jira, Linear or Trello.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-2.5">
          <Link href="/login/" className="btn btn-ember btn-lg">Start free</Link>
          <Link href="/app/" className="btn btn-line btn-lg">Open the live demo</Link>
        </div>
      </div>
    </section>
  );
}

export { PriorityIcon };
