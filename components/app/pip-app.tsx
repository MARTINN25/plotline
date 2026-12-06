"use client";

import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/components/providers";
import { PipGuide, PipHint, PipIntent, PipTodo } from "@/components/pip";
import { useShell } from "./shell";

const HINTS: [RegExp, string, string][] = [
  [/\/app\/?$/, "board", "This is the board. Drag any card to another column."],
  [/\/list/, "list", "Shift-click selects a range, then change them all at once."],
  [/\/my/, "my", "Only your issues. Overdue ones show in red."],
  [/\/cycles/, "cycles", "The dashed line is the plan. Stay under it and the cycle lands."],
  [/\/insights/, "insights", "Switch between 30 and 90 days to see the trend."],
  [/\/inbox/, "inbox", "Mentions and assignments land here. Click one to open the issue."],
  [/\/settings/, "settings", "You can reset the demo data here, or just ask me."],
];

/* Pip inside the app: the same guide, but here it can do things for you */
export function AppPip() {
  const router = useRouter();
  const path = usePathname() ?? "";
  const { tour, toggleTheme, theme, reset } = useStore();
  const { openIssue, openCreate, openPalette } = useShell();
  const onBoard = /\/app\/?$/.test(path);

  const todos: PipTodo[] = [
    { label: "Drag a card to another column", done: tour.drag, run: () => { if (!onBoard) router.push("/app/"); } },
    { label: "Open an issue", done: tour.open, run: () => openIssue("PLT-101") },
    { label: "Create an issue", done: tour.create, run: () => openCreate() },
    { label: "Ask Plotline to plan a goal", done: tour.ask, run: () => openPalette(true) },
    { label: "Switch the theme", done: tour.theme, run: () => toggleTheme() },
  ];
  const intents = useMemo<PipIntent[]>(() => [
    { match: /reset|start over|clean|restore/i, say: "I can put all the demo data back the way it was.", actions: [{ label: "Reset the demo", run: () => reset() }] },
    { match: /creat|new issue|add (an? )?(issue|task|card)|new task/i, say: "Opening a new issue. Next time just press C.", actions: [{ label: "New issue", run: () => openCreate() }] },
    { match: /plan|goal|break|ai|ask|subtask|split/i, say: "Tell Plotline the goal and it suggests the tasks. You pick which ones land on the board.", actions: [{ label: "Plan a goal", run: () => openPalette(true) }] },
    { match: /dark|light|theme|night/i, say: `You are on the ${theme} theme.`, actions: [{ label: theme === "light" ? "Switch to dark" : "Switch to light", run: () => toggleTheme() }] },
    { match: /overdue|late|mine|my (issues|tasks|work)|assigned/i, say: "Your issues are in one place. Anything past its date is red.", actions: [{ label: "Show my issues", run: () => router.push("/app/my/") }] },
    { match: /search|find|look for/i, say: "Search finds issues by title or number. The shortcut is /.", actions: [{ label: "Open search", run: () => openPalette(false) }] },
    { match: /cycle|burndown|sprint|progress/i, say: "Cycle 24 has 6 days left. The burndown shows if the team will make it.", actions: [{ label: "Open Cycles", run: () => router.push("/app/cycles/") }] },
    { match: /insight|report|chart|stat|speed|velocity/i, say: "Insights shows what shipped, how fast, and who is overloaded.", actions: [{ label: "Open Insights", run: () => router.push("/app/insights/") }] },
    { match: /list|table|bulk|select/i, say: "The list is a table you can sort. Shift-click to select a range and change them together.", actions: [{ label: "Open the list", run: () => router.push("/app/list/") }] },
    { match: /board|kanban|column|drag/i, say: "On the board you drag cards between columns, or group them by person.", actions: [{ label: "Open the board", run: () => router.push("/app/") }] },
    { match: /inbox|mention|notif/i, say: "The inbox collects mentions and new assignments.", actions: [{ label: "Open the inbox", run: () => router.push("/app/inbox/") }] },
    { match: /shortcut|keyboard|key|hotkey/i, say: "C creates an issue, / searches, Ctrl or ⌘ with K opens commands, Esc closes whatever is open." },
    { match: /save|data|real|account|safe/i, say: "This is a demo. Everything you change is saved only in this browser, and I can reset it any time." },
    { match: /help|what can|try|start|tour|guide|do\b/i, say: "Start with the list above. Each line takes you straight there, and I tick it off when you have done it." },
    { match: /who are you|pip|your name/i, say: "I'm Pip, the dot at the end of the plot line. In here I can open things and run commands for you." },
    { match: /hi|hello|hey|thanks|thank you/i, say: "Hello! Tell me what you want to do, in your own words." },
  ], [theme]); // eslint-disable-line react-hooks/exhaustive-deps

  const h = HINTS.find(([re]) => re.test(path));
  const hint: PipHint | null = h ? { id: `app-${h[1]}`, text: h[2] } : null;
  return <PipGuide hint={hint} intents={intents} todos={todos}
    intro="I'm Pip. Tell me what you want to do and I'll take you there."
    chips={["Create an issue", "Plan a goal", "Show my issues", "Shortcuts", "Reset the demo"]}
    fallback="I didn't catch that. Try “create an issue”, “plan a goal”, “show my issues” or “reset the demo”."
    placeholder="Tell Pip what to do" />;
}
