import type { Metadata } from "next";
import { CHANGELOG } from "@/lib/data";
import { MaskLines, Reveal } from "@/components/ui";

export const metadata: Metadata = { title: "Changelog", description: "New features, improvements and fixes in Plotline, release by release." };

const TAG: Record<string, string> = { New: "bg-done/15 text-done-light", Improved: "bg-ember-soft text-ember-light", Fixed: "bg-review-50 text-plum" };

/* a tiny piece of UI for each release, so the list is easy to scan */
function Preview({ v }: { v: string }) {
  const n = +v.split(".")[1];
  const bars = [3, 5, 4, 6, 5, 7].map(x => (x + n) % 8 + 2);
  return (
    <div className="mt-5 rounded-lg bg-sunk p-4" aria-hidden>
      {n % 3 === 0 ? (
        <div className="flex h-16 items-end gap-1.5">{bars.map((b, i) => <i key={i} className={i === 5 ? "flex-1 rounded-t bg-ember" : "flex-1 rounded-t bg-soft"} style={{ height: `${b * 10}%` }} />)}</div>
      ) : n % 3 === 1 ? (
        <div className="grid gap-1.5">{["Audit current drop-off", "Single-page layout", "Template picker"].map((t, i) => <p key={t} className="flex items-center gap-2 rounded-md bg-paper px-3 py-2 text-[13px] shadow-[0_0_0_1px_var(--line)]"><span className={i ? "h-3 w-3 rounded-full border-[1.5px] border-faint" : "h-3 w-3 rounded-full bg-done"} />{t}</p>)}</div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">{["Todo", "In progress", "Done"].map((t, i) => <div key={t} className="rounded-md bg-paper p-2 text-[12px] shadow-[0_0_0_1px_var(--line)]"><b>{t}</b><i className="mt-2 block h-2 rounded bg-soft" style={{ width: `${60 + i * 15}%` }} /></div>)}</div>
      )}
    </div>
  );
}

export default function Changelog() {
  return (
    <div className="mx-auto max-w-[900px] px-[clamp(16px,3vw,44px)] py-[clamp(56px,8vw,104px)]">
      <MaskLines as="h1" lines={["Changelog"]} className="text-[clamp(40px,5.2vw,76px)] font-semibold leading-none tracking-[-0.035em]" />
      <p className="mt-4 max-w-[50ch] text-[17px] text-muted">What we shipped, every two weeks. Same cycles we sell.</p>
      <ol className="relative mt-12 border-l border-line pl-8 max-sm:pl-5">
        {CHANGELOG.map((r, i) => (
          <Reveal as="li" key={r.v} delay={i * 40} className="relative mb-12 last:mb-0">
            <span className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-ember ring-4 ring-canvas max-sm:-left-[25px]" aria-hidden />
            <p className="flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
              <time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</time>
              <span className="font-mono">v{r.v}</span>
              {r.tags.map(t => <span key={t} className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${TAG[t]}`}>{t}</span>)}
            </p>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.02em]">{r.title}</h2>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">{r.body}</p>
            <Preview v={r.v} />
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
