/* ---------- Ask Plotline: a deterministic breakdown, so the demo always gives sensible answers ---------- */
const TEMPLATES: { match: RegExp; steps: [string, string][] }[] = [
  { match: /onboard|signup|sign up|welcome/i, steps: [["Audit where new users drop off", "3h"], ["Sketch a single-page setup flow", "1d"], ["Build the new {x} screens", "2d"], ["Rewrite the welcome email", "2h"], ["Ship behind a feature flag", "2h"], ["Measure completion after a week", "1h"]] },
  { match: /login|auth|sso|password/i, steps: [["List the providers we need", "1h"], ["Design the {x} screens", "4h"], ["Build {x} with error states", "1d"], ["Security review", "3h"], ["Write the help article", "2h"]] },
  { match: /price|pricing|billing|plan/i, steps: [["Collect questions from sales", "2h"], ["Draft the new {x} copy", "4h"], ["Design the plan cards and table", "1d"], ["Build the toggle and calculator", "1d"], ["A/B test against the old page", "2h"]] },
  { match: /mobile|ios|android|app/i, steps: [["Write the {x} spec", "3h"], ["Design for small screens", "1d"], ["Build the {x} screens", "2d"], ["Test on 5 real devices", "4h"], ["Submit to the stores", "2h"]] },
  { match: /bug|fix|crash|error/i, steps: [["Reproduce {x} and note the steps", "2h"], ["Find the root cause", "4h"], ["Write a failing test", "1h"], ["Fix and review", "3h"], ["Watch error rates for a day", "30m"]] },
  { match: /report|dashboard|insight|analytics/i, steps: [["Agree on the 3 numbers that matter", "2h"], ["Design the {x}", "4h"], ["Build the queries", "1d"], ["Add the chart and empty states", "6h"], ["Share it with two teams first", "1h"]] },
];
const GENERIC: [string, string][] = [["Write a one-page brief for {x}", "2h"], ["Agree on scope with the team", "1h"], ["Design {x}", "1d"], ["Build {x}", "2d"], ["Test and fix what we find", "4h"], ["Ship and announce", "1h"]];
export function breakdown(goal: string) {
  const x = goal.replace(/^break( it)? down:?\s*/i, "").trim() || "the feature";
  const t = TEMPLATES.find(t => t.match.test(x))?.steps ?? GENERIC;
  return t.map(([s, e]) => ({ title: s.replace("{x}", x.toLowerCase()), est: e }));
}


/* rough total of estimates like "3h", "1d", "30m"; a day counts as 6 focused hours */
export function totalHours(ests: string[]) {
  return ests.reduce((a, e) => { const n = parseFloat(e); return a + (e.endsWith("d") ? n * 6 : e.endsWith("m") ? n / 60 : n); }, 0);
}
