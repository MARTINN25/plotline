"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PipGuide, PipHint, PipIntent } from "@/components/pip";

const HINTS: Record<string, string> = {
  week: "Hi, I'm Pip. Grab the orange line and drag it through the week.",
  how: "Keep scrolling. I deal the cards, you watch them get shipped.",
  features: "Every panel here works. Click a card, drag the slider.",
  ask: "Type your own goal in the box. I will split it into tasks.",
  report: "Pick another team and a fresh report prints.",
  plans: "Drag the slider. Up to 10 people it stays at zero.",
};
const ORDER = ["week", "how", "features", "ask", "report", "plans"];

export function SitePip() {
  const router = useRouter();
  const path = usePathname() ?? "/";
  const home = /^\/?$/.test(path.replace(/\/$/, "")) || path === "/";
  const [chapter, setChapter] = useState<string | null>(null);

  useEffect(() => {
    if (!home) { setChapter(null); return; }
    const f = () => { let id = ORDER[0]; ORDER.forEach(k => { const el = document.getElementById(k); if (el && el.getBoundingClientRect().top < innerHeight * .45) id = k; }); setChapter(id); };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [home]);

  const go = (id: string) => () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth" }); else router.push(`/#${id}`); };
  const intents = useMemo<PipIntent[]>(() => [
    { match: /who are you|your name|pip/i, say: "I'm Pip, the dot at the end of the plot line. I live in this corner and know my way around Plotline." },
    { match: /price|pricing|cost|free|pay|plan\b|plans|how much/i, say: "Free for teams up to 10. Team is $8 a person a month, Business is $16. One price, every feature of the plan.", actions: [{ label: "Open the calculator", run: go("plans") }, { label: "Compare plans", run: () => router.push("/pricing/") }] },
    { match: /demo|try|app|sign|start|login|log in/i, say: "The demo is the real app with sample data. Nothing to install, and what you change stays in your browser.", actions: [{ label: "Open the demo", run: () => router.push("/app/") }] },
    { match: /ai|ask|goal|break|subtask|split/i, say: "Give Plotline a goal and it comes back as tasks with owners and estimates.", actions: [{ label: "Try it here", run: go("ask") }] },
    { match: /report|friday|weekly|status/i, say: "Every Friday at four the week gets written up: what shipped, what slipped, who needs a hand.", actions: [{ label: "Print one", run: go("report") }] },
    { match: /how|work|cycle|board|backlog|sprint/i, say: "Three steps: capture everything in a backlog, plan a two-week cycle, ship and watch the line go down.", actions: [{ label: "Show me", run: go("how") }] },
    { match: /what|plotline|about|tracker|feature|tool/i, say: "Plotline is a task tracker for product teams: one board, two-week cycles, and a report that writes itself.", actions: [{ label: "See the tools", run: go("features") }, { label: "Open the demo", run: () => router.push("/app/") }] },
    { match: /new|changelog|update|release/i, say: "We ship every two weeks and write it down.", actions: [{ label: "Read the changelog", run: () => router.push("/changelog/") }] },
    { match: /hi|hello|hey|thanks|thank you/i, say: "Hello! Ask me about the product, the price or the demo." },
  ], [router]); // eslint-disable-line react-hooks/exhaustive-deps

  const hint: PipHint | null = home && chapter ? { id: `site-${chapter}`, text: HINTS[chapter] } : null;
  return <PipGuide hint={hint} intents={intents}
    intro="Hi, I'm Pip. Ask me about Plotline, or pick one below."
    chips={["What is Plotline?", "How much is it?", "Can I try it?", "How does it work?"]}
    fallback="I'm a small dot, so I only know Plotline. Try asking about the price, the demo or how it works."
    placeholder="Ask Pip about Plotline" />;
}
