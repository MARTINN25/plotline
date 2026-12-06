"use client";

/* How Plotline works, told by the 3D cards (cards3d.tsx). The left column scrolls through three
   steps; the right column is a sticky stage with the three lanes the cards land in. The numbers
   on the stage follow the cards, so what you read is what you see. */
import { useEffect, useState } from "react";
import { MaskLines, cn } from "@/components/ui";
import { N, PLAN, SHIP, planP, readStory, shipP, sortP, stepLine } from "./story";

const STEPS = [
  { h: "Capture everything", p: "Bugs, ideas and requests land in one backlog. Each gets an owner and a priority, so the pile turns into a list." },
  { h: "Plan a two-week cycle", p: "Pick what matters next and move it into the cycle. The whole team sees the same plan." },
  { h: "Ship and see progress", p: "Finished cards flip to Done. The cycle bar and the weekly report keep score for you." },
];

export function HowItWorks() {
  const [g, setG] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => { const s = readStory(); if (s) setG(v => (Math.abs(v - s.g) > 0.004 ? s.g : v)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const active = Math.min(2, Math.max(0, Math.floor(g)));
  const planned = Array.from({ length: PLAN }, (_, i) => planP(g, i)).filter(v => v > 0.5).length;
  const shipped = Array.from({ length: SHIP }, (_, i) => shipP(g, i)).filter(v => v > 0.5).length;
  const sorted = sortP(g) > 0.5;
  const pct = planned ? Math.round((shipped / PLAN) * 100) : 0;
  const facts = [`${N} issues, ${sorted ? "sorted by priority" : "in no order yet"}`, `${planned} planned for Cycle 24`, `${shipped} shipped, cycle ${pct}% done`];

  const go = (i: number) => {
    const li = document.getElementById("how-steps")?.children[i] as HTMLElement | undefined;
    if (!li) return;
    const r = li.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top - (stepLine() - r.height * 0.92), behavior: "smooth" });
  };

  return (
    <section id="how" className="relative px-[clamp(16px,3vw,44px)] pt-[clamp(72px,9vw,128px)]">
      <div className="mx-auto grid max-w-[1280px] gap-x-[clamp(24px,4vw,72px)] min-[1000px]:grid-cols-[5fr_7fr]">
        <div className="relative z-[1] min-[1000px]:pb-[44svh] max-[999px]:pb-[34svh]">
          <MaskLines lines={["How Plotline works"]} className="text-[clamp(34px,3.8vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]" />
          <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-muted">Three steps. Scroll and watch the cards do them.</p>
          <ol id="how-steps" className="mt-6 max-[999px]:mt-[52svh]">
            {STEPS.map((s, i) => (
              <li key={s.h} className="flex min-h-[72svh] items-center max-[999px]:items-end max-[999px]:pb-10">
                <button onClick={() => go(i)} aria-current={active === i ? "step" : undefined}
                  className={cn("w-full rounded-[10px] p-5 text-left transition-[opacity,background-color,box-shadow] duration-500 max-[999px]:bg-canvas/95",
                    active === i ? "bg-paper opacity-100 shadow-[0_0_0_1px_var(--line),0_18px_40px_-24px_rgba(60,45,25,.35)]" : "opacity-45 hover:opacity-80")}>
                  <span className="flex items-baseline gap-3">
                    <span className="text-[15px] font-semibold tabular-nums text-ember">{i + 1}</span>
                    <span className="text-[clamp(22px,2vw,28px)] font-semibold tracking-[-0.02em]">{s.h}</span>
                  </span>
                  <span className="mt-2 block max-w-[42ch] pl-[22px] text-[16.5px] leading-relaxed text-muted">{s.p}</span>
                  <span className="mt-4 ml-[22px] inline-flex rounded-md bg-ember-soft px-2.5 py-1 text-[13.5px] font-semibold text-ember-light tabular-nums">{facts[i]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* the stage: an empty box the 3D board is drawn into, plus the cycle bar */}
        <div className="max-[999px]:absolute max-[999px]:inset-x-[clamp(16px,3vw,44px)] max-[999px]:bottom-0 max-[999px]:top-[calc(clamp(72px,9vw,128px)+130px)]">
          <div id="how-stage" aria-hidden
            className="sticky top-[var(--stick)] z-[2] flex h-[calc(100svh-var(--stick)-40px)] max-h-[740px] flex-col [--stick:96px] max-[999px]:h-[46svh] max-[999px]:[--stick:80px] max-[999px]:bg-canvas max-[999px]:pb-3 max-[999px]:shadow-[0_-90px_0_0_var(--canvas)]">
            <div className="flex-1" />
            <div className="mt-3 flex h-[56px] items-center gap-4 rounded-[10px] bg-paper px-4 shadow-[0_0_0_1px_var(--line)] max-[699px]:mt-1.5 max-[699px]:h-[28px] max-[699px]:px-2.5 max-[699px]:text-[11.5px]">
              <span className="text-[14px] font-semibold max-[699px]:text-[11.5px]">Cycle 24</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-soft"><i className="block h-full origin-left rounded-full bg-ember transition-transform duration-500 ease-[cubic-bezier(.23,1,.32,1)]" style={{ transform: `scaleX(${pct / 100})` }} /></span>
              <span className="w-[72px] text-right text-[14px] tabular-nums text-muted max-[699px]:w-auto max-[699px]:text-[11.5px]">{pct}% done</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
