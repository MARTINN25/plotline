// Seed data for the Plotline demo. Everything is fictional and deterministic.

export type Status = "backlog" | "todo" | "progress" | "review" | "done";
export type Priority = "urgent" | "high" | "medium" | "low" | "none";

export interface Person { id: string; name: string; initials: string; color: string; role: string; team: string; email: string }
export interface Label { id: string; name: string; color: string }
export interface Subtask { id: string; title: string; done: boolean }
export interface Comment { id: string; author: string; text: string; at: string }
export interface Issue {
  id: string; title: string; description: string; status: Status; priority: Priority;
  assignee: string | null; labels: string[]; due: string | null; team: string;
  subtasks: Subtask[]; comments: Comment[]; createdAt: string; order: number; cycle: boolean;
}
export interface Note { id: string; kind: "mention" | "assign" | "status"; issue: string; who: string; text: string; at: string; read: boolean }

export const STATUSES: { id: Status; name: string; color: string }[] = [
  { id: "backlog", name: "Backlog", color: "#B9B2A6" },
  { id: "todo", name: "Todo", color: "#8C857A" },
  { id: "progress", name: "In progress", color: "#D9962B" },
  { id: "review", name: "In review", color: "#7A5FC0" },
  { id: "done", name: "Done", color: "#2F8F5B" },
];

export const PRIORITIES: { id: Priority; name: string; color: string; rank: number }[] = [
  { id: "urgent", name: "Urgent", color: "#E5484D", rank: 0 },
  { id: "high", name: "High", color: "#E8572A", rank: 1 },
  { id: "medium", name: "Medium", color: "#D9962B", rank: 2 },
  { id: "low", name: "Low", color: "#8C857A", rank: 3 },
  { id: "none", name: "No priority", color: "#B9B2A6", rank: 4 },
];

export const TEAMS = [
  { id: "web", name: "Web", key: "WEB" },
  { id: "mobile", name: "Mobile", key: "MOB" },
  { id: "platform", name: "Platform", key: "PLA" },
];

export const PEOPLE: Person[] = [
  { id: "maya", name: "Maya Okafor", initials: "MO", color: "#B4532A", role: "Product lead", team: "web", email: "maya@northwind.dev" },
  { id: "jonas", name: "Jonas Becker", initials: "JB", color: "#5B4B8A", role: "Mobile engineer", team: "mobile", email: "jonas@northwind.dev" },
  { id: "ama", name: "Ama Mensah", initials: "AM", color: "#2F8F5B", role: "Designer", team: "web", email: "ama@northwind.dev" },
  { id: "liam", name: "Liam Novak", initials: "LN", color: "#B0861F", role: "Platform engineer", team: "platform", email: "liam@northwind.dev" },
  { id: "sara", name: "Sara Lindqvist", initials: "SL", color: "#2D6F8E", role: "Frontend engineer", team: "web", email: "sara@northwind.dev" },
  { id: "ravi", name: "Ravi Menon", initials: "RM", color: "#8E3B5B", role: "Backend engineer", team: "platform", email: "ravi@northwind.dev" },
];

export const LABELS: Label[] = [
  { id: "bug", name: "Bug", color: "#E5484D" },
  { id: "feature", name: "Feature", color: "#2F8F5B" },
  { id: "design", name: "Design", color: "#7A5FC0" },
  { id: "perf", name: "Performance", color: "#D9962B" },
  { id: "growth", name: "Growth", color: "#E8572A" },
  { id: "infra", name: "Infra", color: "#2D6F8E" },
  { id: "docs", name: "Docs", color: "#8C857A" },
  { id: "a11y", name: "Accessibility", color: "#B0861F" },
];

// title, team, labels, priority, status, assignee, inCycle
const RAW: [string, string, string[], Priority, Status, string | null, boolean][] = [
  ["Ship onboarding redesign", "web", ["design", "growth"], "urgent", "progress", "maya", true],
  ["Fix date picker on Safari", "web", ["bug"], "high", "todo", "sara", true],
  ["Keyboard shortcuts sheet", "web", ["feature", "a11y"], "medium", "todo", "sara", true],
  ["Empty state for Inbox", "web", ["design"], "low", "review", "ama", true],
  ["Cycle burndown chart", "web", ["feature"], "medium", "progress", "sara", true],
  ["Dark theme tokens", "web", ["design"], "medium", "done", "ama", true],
  ["Invite teammates by link", "web", ["growth", "feature"], "high", "done", "maya", true],
  ["Push notifications for mentions", "mobile", ["feature"], "high", "progress", "jonas", true],
  ["Offline mode for the board", "mobile", ["feature", "perf"], "medium", "backlog", "jonas", false],
  ["Crash when opening an archived issue", "mobile", ["bug"], "urgent", "review", "jonas", true],
  ["Swipe to change status", "mobile", ["feature"], "low", "todo", "jonas", true],
  ["Android widget: my issues", "mobile", ["feature"], "low", "backlog", null, false],
  ["Faster board loading", "platform", ["perf"], "high", "progress", "liam", true],
  ["Rate limits on the public API", "platform", ["infra"], "medium", "todo", "ravi", true],
  ["Migrate search to new index", "platform", ["infra", "perf"], "high", "review", "ravi", true],
  ["Audit log export", "platform", ["feature"], "medium", "backlog", "ravi", false],
  ["Webhook retries with backoff", "platform", ["infra"], "medium", "done", "liam", true],
  ["SSO with Okta", "platform", ["feature"], "high", "backlog", "liam", false],
  ["Fix flaky end-to-end tests", "platform", ["bug", "infra"], "medium", "todo", "liam", true],
  ["New pricing page", "web", ["growth", "design"], "high", "review", "ama", true],
  ["Export issues to CSV", "web", ["feature"], "low", "done", "sara", true],
  ["Login with Google", "web", ["feature"], "medium", "done", "sara", true],
  ["Better error messages on forms", "web", ["a11y"], "low", "backlog", null, false],
  ["Write API docs for issues", "platform", ["docs"], "low", "todo", "ravi", false],
  ["Contrast fixes in sidebar", "web", ["a11y", "design"], "medium", "done", "ama", true],
  ["Mobile: pull to refresh", "mobile", ["feature"], "low", "done", "jonas", true],
  ["Reduce bundle size", "web", ["perf"], "medium", "backlog", "sara", false],
  ["Weekly report email", "web", ["feature", "growth"], "high", "progress", "maya", true],
  ["Comment reactions", "web", ["feature"], "none", "backlog", null, false],
  ["Due date reminders", "mobile", ["feature"], "medium", "todo", "jonas", true],
  ["Database connection pooling", "platform", ["infra", "perf"], "urgent", "progress", "ravi", true],
  ["Changelog page", "web", ["docs", "growth"], "low", "done", "maya", true],
  ["Bulk edit in list view", "web", ["feature"], "medium", "todo", "sara", true],
  ["Image uploads in comments", "web", ["feature"], "low", "backlog", null, false],
  ["Status page", "platform", ["infra"], "low", "backlog", "liam", false],
  ["Typo in billing emails", "web", ["bug", "docs"], "none", "done", "maya", true],
  ["iPad layout for issue detail", "mobile", ["design"], "medium", "backlog", "ama", false],
  ["Slack integration", "platform", ["feature", "growth"], "high", "todo", "ravi", false],
  ["Timezone bug in cycle dates", "platform", ["bug"], "high", "todo", "liam", true],
  ["Onboarding checklist", "web", ["growth"], "medium", "review", "maya", true],
  ["Remember last opened view", "web", ["feature"], "low", "todo", null, false],
  ["Accessibility audit", "web", ["a11y"], "medium", "backlog", "ama", false],
];

const DESC: Record<string, string> = {
  "Ship onboarding redesign": "New teams drop off on step 3. Replace the five-step wizard with a single page: name the workspace, invite people, pick a template. Track completion in Insights.",
  "Fix date picker on Safari": "On Safari 17 the picker opens behind the side panel and the first click is ignored. Reproduces on every issue with a due date.",
  "Faster board loading": "Boards with more than 300 issues take 2.4 s to render. Virtualise columns and fetch only visible cards first.",
};

const SUBTASKS: Record<string, string[]> = {
  "Ship onboarding redesign": ["Audit current drop-off", "Single-page layout", "Template picker", "Copy review", "Ship behind a flag"],
  "Faster board loading": ["Profile the board", "Virtualise columns", "Lazy-load avatars"],
  "Weekly report email": ["Email template", "Pick the right numbers", "Unsubscribe link"],
};

// a fixed "today" keeps the demo the same for everyone
export const TODAY = new Date("2026-12-04T10:00:00");
const day = (n: number) => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return d.toISOString(); };

export const SEED_ISSUES: Issue[] = RAW.map(([title, team, labels, priority, status, assignee, cycle], i) => {
  const id = `PLT-${101 + i}`;
  const subs = SUBTASKS[title] ?? [];
  return {
    id, title, team, labels, priority, status, assignee, cycle,
    description: DESC[title] ?? `${title}. Keep the scope small enough to ship inside one cycle, and note anything that should become its own issue.`,
    due: i % 3 === 0 ? day((i % 11) - 3) : null,
    subtasks: subs.map((t, k) => ({ id: `${id}-s${k}`, title: t, done: status === "done" || k < Math.floor(subs.length / 2) })),
    comments: i % 4 === 0 ? [{ id: `${id}-c0`, author: PEOPLE[(i + 2) % 6].id, text: "I can pick this up after the release on Thursday.", at: day(-2) }] : [],
    createdAt: day(-30 + i),
    order: i,
  };
});

export const SEED_NOTES: Note[] = [
  { id: "n1", kind: "mention", issue: "PLT-101", who: "ama", text: "mentioned you: “Can we test the new layout with 5 teams first?”", at: day(0), read: false },
  { id: "n2", kind: "assign", issue: "PLT-128", who: "maya", text: "assigned Weekly report email to you", at: day(0), read: false },
  { id: "n3", kind: "status", issue: "PLT-110", who: "jonas", text: "moved Crash when opening an archived issue to In review", at: day(-1), read: false },
  { id: "n4", kind: "status", issue: "PLT-107", who: "maya", text: "moved Invite teammates by link to Done", at: day(-1), read: true },
  { id: "n5", kind: "mention", issue: "PLT-113", who: "liam", text: "mentioned you: “Numbers look much better after the cache fix.”", at: day(-2), read: true },
  { id: "n6", kind: "assign", issue: "PLT-102", who: "maya", text: "assigned Fix date picker on Safari to Sara", at: day(-3), read: true },
];

export const ME = "maya";
export const person = (id: string | null) => PEOPLE.find(p => p.id === id) ?? null;
export const label = (id: string) => LABELS.find(l => l.id === id)!;
export const statusOf = (id: Status) => STATUSES.find(s => s.id === id)!;
export const priorityOf = (id: Priority) => PRIORITIES.find(p => p.id === id)!;

/* ---------- marketing content ---------- */
export const CHANGELOG = [
  { v: "3.8", date: "2026-11-27", title: "Ask Plotline breaks work down for you", tags: ["New"], body: "Type a goal in the command palette and Plotline suggests subtasks with rough estimates. Add them to the board in one click." },
  { v: "3.7", date: "2026-11-13", title: "Weekly report, written for you", tags: ["New", "Improved"], body: "Every Friday each team gets a short summary of what shipped, what slipped and who might need a hand." },
  { v: "3.6", date: "2026-10-30", title: "Faster boards", tags: ["Improved"], body: "Boards with hundreds of issues now open in under 400 ms. Columns render as you scroll." },
  { v: "3.5", date: "2026-10-16", title: "Dark theme", tags: ["New"], body: "A calm dark theme for late releases. It follows your system setting or stays the way you set it." },
  { v: "3.4", date: "2026-10-02", title: "Bulk edit in list view", tags: ["New"], body: "Select issues with the checkbox or Shift-click, then change status, assignee or priority for all of them." },
  { v: "3.3", date: "2026-09-18", title: "Cycle burndown", tags: ["Improved"], body: "See if the cycle is on track at a glance. Scope changes show up as steps in the line." },
  { v: "3.2", date: "2026-09-04", title: "Safari date picker", tags: ["Fixed"], body: "The due date picker no longer opens behind the issue panel on Safari." },
  { v: "3.1", date: "2026-08-21", title: "Invite by link", tags: ["New"], body: "Share one link with your team instead of typing every email. Links expire after 7 days." },
];

export const TESTIMONIALS = [
  { quote: "We cut our Monday status meeting. The board already tells everyone what's going on.", name: "Hannah Ruiz", role: "Head of Product, Fernway", initials: "HR", color: "#B4532A" },
  { quote: "Cycles made our releases boring, which is exactly what we wanted.", name: "Tomás Varga", role: "Engineering Manager, Lumio", initials: "TV", color: "#5B4B8A" },
  { quote: "The weekly report is the first status update people actually read.", name: "Priya Shah", role: "COO, Northbeam", initials: "PS", color: "#2F8F5B" },
];

export const PLANS = [
  { id: "free", name: "Free", price: 0, blurb: "For small teams getting started.", features: ["Up to 10 people", "Unlimited issues", "Board and list views", "2 teams"] },
  { id: "team", name: "Team", price: 8, blurb: "For product teams that ship every week.", features: ["Everything in Free", "Cycles and burndown", "Insights and weekly report", "Ask Plotline (AI)", "Unlimited teams"], popular: true },
  { id: "business", name: "Business", price: 16, blurb: "For companies with many teams.", features: ["Everything in Team", "SSO and SCIM", "Audit log", "Priority support", "Custom roles"] },
];

export const COMPARE: [string, (string | boolean)[]][] = [
  ["People", ["Up to 10", "Unlimited", "Unlimited"]],
  ["Issues", ["Unlimited", "Unlimited", "Unlimited"]],
  ["Teams", ["2", "Unlimited", "Unlimited"]],
  ["Board, list and inbox", [true, true, true]],
  ["Cycles and burndown", [false, true, true]],
  ["Insights", [false, true, true]],
  ["Weekly report", [false, true, true]],
  ["Ask Plotline (AI)", [false, true, true]],
  ["SSO and SCIM", [false, false, true]],
  ["Audit log", [false, false, true]],
  ["Support", ["Community", "Email", "Priority"]],
];

export const FAQ = [
  ["Is there really a free plan?", "Yes. Teams of up to 10 people can use Plotline for free, with no time limit and no card."],
  ["Can we import from Jira or Trello?", "Yes. The importer brings over issues, comments, labels and assignees. It takes a few minutes for most teams."],
  ["How does billing work?", "You pay per active member each month or each year. People who don't log in during a month are not billed."],
  ["What does Ask Plotline do with our data?", "It only reads the issue you ask about. Nothing is used to train models, and you can switch it off per workspace."],
  ["Can we cancel any time?", "Yes. Downgrade to Free in Settings and keep all your data."],
];
