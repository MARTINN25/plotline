"use client";

/* The plot line continues down the page: a thin rail on the left edge with one stop per chapter.
   It fills as you scroll, names the chapter you are in, and each stop is a jump link. */
import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/components/ui";

const STOPS = [["week", "One week"], ["how", "How it works"], ["features", "The tools"], ["ask", "Ask Plotline"], ["report", "Friday report"], ["plans", "Pricing"]] as const;

export function StoryRail() {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: .4 });
  const [at, setAt] = useState(0);
  useEffect(() => {
    const f = () => {
      let k = 0;
      STOPS.forEach(([id], i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * .5) k = i; });
      setAt(k);
    };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <nav aria-label="Page chapters" className="fixed left-[14px] top-1/2 z-30 hidden h-[46svh] -translate-y-1/2 min-[1500px]:block">
      <span className="absolute inset-y-0 left-[5px] w-0.5 rounded-full bg-line" aria-hidden />
      <motion.span style={{ scaleY: fill }} className="absolute inset-y-0 left-[5px] w-0.5 origin-top rounded-full bg-ember" aria-hidden />
      <ol className="relative flex h-full flex-col justify-between">
        {STOPS.map(([id, name], i) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={at === i ? "step" : undefined} className="group flex items-center gap-3 outline-offset-4">
              <span className={cn("h-3 w-3 rounded-full transition-[background-color,box-shadow,scale] duration-300", i <= at ? "bg-ember" : "bg-line", at === i && "scale-125 shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-ember)_28%,transparent)]")} />
              <span className={cn("whitespace-nowrap rounded bg-canvas/85 px-1.5 py-0.5 text-[12.5px] font-semibold transition-opacity duration-300", at === i ? "text-ink opacity-100" : "text-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")}>{name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
