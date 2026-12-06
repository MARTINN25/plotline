/* Shared scroll maths for the 3D card story: the hero cloud flies into the How-it-works stage,
   then three steps sort, plan and ship the cards. Both the canvas and the step UI read this. */
import type { Priority } from "@/lib/data";

export const PLAN = 6;  // cards that move into the cycle
export const SHIP = 4;  // cards that get shipped

export interface StoryCard { id: string; title: string; who: string; p: Priority; tag: string }
// already sorted by priority: this is the order the backlog settles into in step 1
export const STORY: StoryCard[] = [
  { id: "PLT-152", title: "Faster board loading", who: "liam", p: "urgent", tag: "Platform" },
  { id: "PLT-142", title: "Onboarding redesign", who: "maya", p: "urgent", tag: "Design" },
  { id: "PLT-151", title: "Login with Google", who: "sara", p: "high", tag: "Web" },
  { id: "PLT-157", title: "Fix Safari date picker", who: "sara", p: "high", tag: "Bug" },
  { id: "PLT-155", title: "Dark mode for emails", who: "ama", p: "medium", tag: "Design" },
  { id: "PLT-153", title: "Export to CSV", who: "ravi", p: "medium", tag: "Platform" },
  { id: "PLT-158", title: "Weekly report email", who: "maya", p: "medium", tag: "Growth" },
  { id: "PLT-154", title: "Mobile push alerts", who: "jonas", p: "low", tag: "Mobile" },
  { id: "PLT-159", title: "Keyboard shortcuts", who: "ama", p: "low", tag: "Web" },
  { id: "PLT-160", title: "Archive old cycles", who: "liam", p: "low", tag: "Platform" },
];
export const N = STORY.length;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };

/* p(m): how far planned card m has travelled into the cycle; q(s): how far card s has shipped */
export const planP = (g: number, m: number) => smooth((g - 1.05 - m * 0.1) / 0.4);
export const shipP = (g: number, s: number) => smooth((g - 2.05 - s * 0.12) / 0.42);
export const sortP = (g: number) => smooth((g - 0.3) / 0.6);

/* the line a step has to cross to count: lower on phones, where the stage sits on top */
export const stepLine = () => innerHeight * (innerWidth < 1000 ? 0.9 : 0.55);

export interface Story { t: number; g: number; stage: DOMRect; live: boolean; vh: number }

export function readStory(): Story | null {
  const steps = document.getElementById("how-steps");
  const stage = document.getElementById("how-stage");
  const how = document.getElementById("how");
  if (!steps || !stage || !how) return null;
  const vh = innerHeight;
  let g = 0;
  for (const li of Array.from(steps.children) as HTMLElement[]) {
    const r = li.getBoundingClientRect();
    g += clamp((stepLine() - r.top) / r.height);
  }
  const sr = stage.getBoundingClientRect();
  const stickyTop = parseFloat(getComputedStyle(stage).getPropertyValue("--stick")) || 96;
  // 0 while the stage is below the screen, 1 once it locks in place
  const t = clamp((vh - sr.top) / Math.max(1, vh - stickyTop));
  const hr = how.getBoundingClientRect();
  return { t, g, stage: sr, live: hr.bottom > -40, vh };
}
