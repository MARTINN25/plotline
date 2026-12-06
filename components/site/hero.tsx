"use client";

/* The first screen is one working week in Plotline, drawn on a burndown line (the "plot line").
   A playhead runs Monday to Friday on its own; drag it, or use the arrow keys, to scrub. Tasks
   left of the playhead are shipped, the big number keeps count, and on Friday the report goes out. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check, RotateCcw } from "lucide-react";
import { MaskLines, cn } from "@/components/ui";

const TOTAL = 23;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
// issues still open over the week: [time 0..1, remaining]
const KEYS: [number, number][] = [[0, 23], [.08, 22], [.2, 19], [.3, 17], [.42, 13], [.52, 12], [.64, 8], [.76, 6], [.9, 1], [1, 0]];
const remaining = (x: number) => {
  for (let i = 1; i < KEYS.length; i++) {
    const [x0, r0] = KEYS[i - 1], [x1, r1] = KEYS[i];
    if (x <= x1) { const k = (x - x0) / (x1 - x0), s = k * k * (3 - 2 * k); return r0 + (r1 - r0) * s; }
  }
  return 0;
};
const yPct = (x: number) => 8 + (1 - remaining(x) / TOTAL) * 62;   // % of the chart height
const PATH = Array.from({ length: 81 }, (_, i) => { const x = i / 80; return `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${(yPct(x) * 3).toFixed(1)}`; }).join(" ");

// chips above the line grow to the right of their moment; chips below it grow to the left
const TASKS: { at: number; t: string; phone?: boolean }[] = [
  { at: .05, t: "Login with Google", phone: true }, { at: .22, t: "Dark theme tokens" },
  { at: .27, t: "Onboarding redesign" }, { at: .44, t: "Safari date picker", phone: true },
  { at: .5, t: "Faster board loading", phone: true }, { at: .67, t: "Cycle burndown chart" },
  { at: .72, t: "Export to CSV" }, { at: .9, t: "Weekly report email", phone: true },
];
const stamp = (p: number) => {
  const d = Math.min(4, Math.floor(p * 5)), f = Math.min(1, p * 5 - d), mins = Math.round((9 + f * 8) * 60 / 10) * 10;
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${DAYS[d]} ${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
};

export function Hero() {
  const reduce = useReducedMotion();
  const chart = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [auto, setAuto] = useState(true);
  const drag = useRef(false);

  // the week plays itself until the visitor takes the playhead
  useEffect(() => {
    if (!auto) return;
    if (reduce || document.documentElement.hasAttribute("data-shot")) { setP(.7); return; }
    let raf = 0, t0 = 0;
    const RUN = 9000, HOLD = 2600, START = 700;
    const f = (now: number) => {
      if (!t0) t0 = now + START;
      const t = (now - t0) % (RUN + HOLD);
      setP(t < 0 ? 0 : Math.min(1, t / RUN));
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [auto, reduce]);

  const seek = useCallback((clientX: number) => {
    const r = chart.current?.getBoundingClientRect(); if (!r) return;
    setP(Math.min(1, Math.max(0, (clientX - r.left) / r.width)));
  }, []);
  const onDown = (e: React.PointerEvent) => { drag.current = true; setAuto(false); e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX); };
  const onMove = (e: React.PointerEvent) => { if (drag.current) seek(e.clientX); };
  const onUp = () => { drag.current = false; };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? .02 : e.key === "ArrowLeft" ? -.02 : e.key === "Home" ? -1 : e.key === "End" ? 1 : 0;
    if (!step) return; e.preventDefault(); setAuto(false); setP(v => Math.min(1, Math.max(0, v + step)));
  };

  const shipped = Math.round(TOTAL - remaining(p));
  const done = p >= .985;
  const day = DAYS[Math.min(4, Math.floor(p * 5))];

  return (
    <section id="week" className="px-[clamp(16px,3vw,44px)]">
      <div className="relative mx-auto flex min-h-[min(calc(100svh-112px),820px)] max-w-[1280px] flex-col pb-6 pt-[clamp(32px,5vw,72px)] text-night-ink">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-[1fr_auto]">
          <div>
            <MaskLines as="h1" lines={["Plan less.", "Ship more."]} className="text-[clamp(46px,7.2vw,112px)] font-semibold leading-[.94] tracking-[-0.045em]" />
            <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.3vw,18.5px)] leading-relaxed text-night-muted motion-safe:animate-[fadeUp_.7s_.25s_both_cubic-bezier(.23,1,.32,1)]">
              A task tracker for product teams. This is one week in Plotline. Drag the line through it.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5 motion-safe:animate-[fadeUp_.7s_.33s_both_cubic-bezier(.23,1,.32,1)]">
              <Link href="/login/" className="btn btn-ember btn-lg">Start free</Link>
              <Link href="/app/" className="btn btn-lg bg-white/10 text-night-ink hover:bg-white/15">Open live demo</Link>
            </div>
          </div>
          <div className="md:text-right" aria-live="off">
            <p className="text-[clamp(84px,14vw,208px)] font-semibold leading-[.82] tracking-[-0.06em] tabular-nums text-ember">{shipped}</p>
            <p className="mt-2 text-[clamp(14.5px,1.2vw,17px)] text-night-muted">
              {done ? "Week done. The report went out at 4 pm." : shipped === 0 ? "Monday morning, 23 issues planned" : `shipped by ${day}, ${TOTAL - shipped} to go`}
            </p>
          </div>
        </div>

        {/* the week */}
        <div className="mt-auto pt-10">
          <div ref={chart} role="slider" tabIndex={0} aria-label="Scrub through the week" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-valuetext={`${stamp(p)}, ${shipped} shipped`}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
            className="relative h-[clamp(220px,34svh,320px)] cursor-ew-resize touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-4 focus-visible:ring-offset-canvas">
            {/* day columns */}
            <div className="absolute inset-0 grid grid-cols-5" aria-hidden>
              {DAYS.map((d, i) => (
                <span key={d} className={cn("flex items-end border-l border-white/[.08] pl-2.5 text-[14px] transition-colors duration-300", p * 5 >= i ? "text-night-ink" : "text-night-dim")}>
                  {d}{i === 4 && <span className="ml-1.5 text-night-dim max-sm:hidden">report at 4 pm</span>}
                </span>
              ))}
            </div>
            {/* ideal pace, and the real line drawn up to the playhead */}
            <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <defs><clipPath id="hero-played"><rect x="0" y="-20" width={p * 1000} height="340" /></clipPath></defs>
              <path d={`M0 ${yPct(0) * 3} L1000 ${yPct(1) * 3}`} stroke="rgb(255 255 255 / .16)" strokeWidth="2" strokeDasharray="5 8" vectorEffect="non-scaling-stroke" fill="none" />
              <path d={PATH} stroke="var(--color-ember)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none" clipPath="url(#hero-played)" />
            </svg>
            {/* tasks */}
            {TASKS.map((t, i) => {
              const above = i % 2 === 0, ok = p >= t.at;
              return (
                <span key={t.t} aria-hidden
                  className={cn("absolute flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-[13.5px] font-semibold transition-[background-color,color,box-shadow,scale] duration-300 ease-[cubic-bezier(.23,1,.32,1)] max-sm:h-8 max-sm:px-2.5 max-sm:text-[12px]",
                    !t.phone && "max-sm:hidden", !above && "-translate-x-full",
                    ok ? "scale-100 bg-ember text-on-ember shadow-[0_10px_24px_-12px_rgba(232,87,42,.9)]" : "scale-[.96] text-night-muted shadow-[inset_0_0_0_1.5px_rgb(255_255_255_/_.2)]")}
                  style={{ left: `${t.at * 100}%`, top: `calc(${yPct(t.at)}% + ${above ? -52 : 16}px)` }}>
                  {ok && <Check size={14} strokeWidth={3} />}{t.t}
                </span>
              );
            })}
            {/* playhead */}
            <div className="pointer-events-none absolute inset-y-0 w-0" style={{ left: `${p * 100}%` }} aria-hidden>
              <i className="absolute inset-y-0 -left-px w-0.5 bg-ember" />
              <b className="absolute -top-8 left-0 -translate-x-1/2 whitespace-nowrap rounded-md bg-ember px-2 py-1 text-[12.5px] font-semibold text-on-ember tabular-nums">{stamp(p)}</b>
              <i className="absolute -left-[9px] h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-ember shadow-[0_0_0_4px_var(--canvas)]" style={{ top: `${yPct(p)}%` }} />
            </div>
          </div>
          <p className="mt-3 flex h-8 items-center justify-between text-[13.5px] text-night-dim">
            <span>{auto ? "Playing the week. Grab the line to take over." : "You have the line. Arrow keys work too."}</span>
            {!auto && <button onClick={() => setAuto(true)} className="flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-night-ink hover:bg-white/10"><RotateCcw size={13} />Replay</button>}
          </p>
        </div>
      </div>
    </section>
  );
}
