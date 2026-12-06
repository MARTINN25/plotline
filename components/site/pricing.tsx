"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus } from "lucide-react";
import { COMPARE, FAQ, PLANS } from "@/lib/data";
import { MaskLines, Reveal, cn } from "@/components/ui";

function Price({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: .35, ease: [.23, 1, .32, 1] }} className="tabular-nums">
          ${Number.isInteger(value) ? value : value.toFixed(2)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function PricingView() {
  const [yearly, setYearly] = useState(true);
  const [seats, setSeats] = useState(12);
  const [open, setOpen] = useState<number | null>(0);
  const per = (p: number) => (yearly ? +(p * .8).toFixed(2) : p);
  const team = PLANS[1], total = per(team.price) * seats;

  return (
    <div className="px-[clamp(16px,3vw,44px)]">
      <section className="mx-auto max-w-[1180px] pt-[clamp(56px,8vw,104px)] text-center">
        <MaskLines as="h1" lines={["Pricing that grows", "with your team"]} className="mx-auto text-[clamp(40px,5.2vw,76px)] font-semibold leading-[1] tracking-[-0.035em]" />
        <p className="mx-auto mt-5 max-w-[50ch] text-[17px] text-muted">Start free. Pay per person when you need cycles, insights and Ask Plotline. Cancel any time.</p>

        {/* monthly / yearly */}
        <div role="radiogroup" aria-label="Billing period" className="mx-auto mt-8 inline-flex rounded-[8px] bg-paper p-1 shadow-[0_0_0_1px_var(--line)]">
          {[["Monthly", false], ["Yearly, save 20%", true]].map(([l, v]) => (
            <button key={String(v)} role="radio" aria-checked={yearly === v} onClick={() => setYearly(v as boolean)} className="relative rounded-md px-4 py-2 text-[14px] font-semibold">
              {yearly === v && <motion.span layoutId="period" className="absolute inset-0 rounded-md bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className={cn("relative", yearly === v ? "text-paper" : "text-muted")}>{l as string}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-10 grid max-w-[1180px] gap-3 md:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.id} delay={i * 70} className={cn("flex flex-col rounded-[10px] p-7", p.popular ? "bg-soft text-night-ink shadow-[0_0_0_1.5px_var(--color-ember)]" : "bg-paper shadow-[0_0_0_1px_var(--line)]")}>
            <p className="flex items-center justify-between text-[18px] font-semibold">{p.name}{p.popular && <span className="rounded-md bg-ember px-2 py-0.5 text-[12px] text-white">Most teams</span>}</p>
            <p className={cn("mt-2 text-[15px]", p.popular ? "text-night-muted" : "text-muted")}>{p.blurb}</p>
            <p className="mt-6 text-[48px] font-semibold leading-none tracking-[-0.035em]"><Price value={per(p.price)} /></p>
            <p className={cn("mt-2 text-[13.5px]", p.popular ? "text-night-muted" : "text-muted")}>{p.price ? `per person / month${yearly ? ", billed yearly" : ""}` : "for up to 10 people"}</p>
            <ul className="mt-6 grid flex-1 gap-2.5 text-[15px]">{p.features.map(f => <li key={f} className="flex gap-2.5"><Check size={17} className={cn("mt-0.5 shrink-0", p.popular ? "text-ember-light" : "text-done")} />{f}</li>)}</ul>
            <Link href="/login/" className={cn("btn btn-lg mt-8 w-full", p.popular ? "btn-ember" : "btn-line")}>{p.price ? `Start with ${p.name}` : "Start free"}</Link>
          </Reveal>
        ))}
      </section>

      {/* seats calculator */}
      <section className="mx-auto mt-3 max-w-[1180px]">
        <Reveal className="grid items-center gap-6 rounded-[10px] bg-paper p-7 shadow-[0_0_0_1px_var(--line)] md:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor="seats" className="flex items-baseline justify-between text-[16px] font-semibold">How many people on the Team plan? <span className="text-[24px] tabular-nums">{seats}</span></label>
            <input id="seats" type="range" min={1} max={100} value={seats} onChange={e => setSeats(+e.target.value)} className="mt-4 w-full accent-ember" />
            <p className="mt-2 flex justify-between text-[12.5px] text-faint"><span>1</span><span>100</span></p>
          </div>
          <div className="rounded-lg bg-sunk px-6 py-4 text-right md:min-w-[260px]">
            <p className="text-[13px] text-muted">Your total</p>
            <p className="text-[34px] font-semibold tracking-[-0.03em]"><Price value={Math.round(total * 100) / 100} /><small className="ml-1 text-[14px] font-medium text-muted">/ month</small></p>
            <p className="text-[12.5px] text-muted">{yearly ? `$${(total * 12).toFixed(0)} billed once a year` : "billed monthly"}</p>
          </div>
        </Reveal>
      </section>

      {/* comparison */}
      <section className="mx-auto mt-[clamp(56px,7vw,96px)] max-w-[1180px]">
        <h2 className="text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Compare plans</h2>
        <div className="mt-6 overflow-x-auto rounded-[10px] bg-paper shadow-[0_0_0_1px_var(--line)] scroll-quiet">
          <table className="w-full min-w-[620px] border-collapse text-left text-[15px]">
            <thead className="sticky top-[84px] z-10 bg-paper">
              <tr className="border-b border-line">{["", ...PLANS.map(p => p.name)].map(h => <th key={h} scope="col" className="px-5 py-4 text-[14px] font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {COMPARE.map(([row, vals]) => (
                <tr key={row} className="border-b border-line last:border-0">
                  <th scope="row" className="px-5 py-3.5 font-medium">{row}</th>
                  {vals.map((v, i) => <td key={i} className="px-5 py-3.5 text-muted">{v === true ? <Check size={17} className="text-done" aria-label="Included" /> : v === false ? <Minus size={16} className="text-faint" aria-label="Not included" /> : v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="mx-auto my-[clamp(56px,7vw,112px)] grid max-w-[1180px] gap-8 md:grid-cols-[1fr_1.6fr]">
        <h2 className="text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Questions</h2>
        <div className="grid gap-2">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="rounded-[10px] bg-paper shadow-[0_0_0_1px_var(--line)]">
              <h3>
                <button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold">
                  {q}<Plus size={18} className={cn("shrink-0 transition-transform duration-300", open === i && "rotate-45")} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .3, ease: [.23, 1, .32, 1] }} className="overflow-hidden">
                    <p className="px-5 pb-5 text-[15.5px] leading-relaxed text-muted">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
