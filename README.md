# Plotline — Plan less. Ship more.

A fictional SaaS for product teams, built as a portfolio piece for the "Figma to React / Next.js" gig. It has two parts:

- a marketing site;
- a working app demo with a drag-and-drop board, list, issue panel, ⌘K palette with AI subtasks, cycles, insights, inbox, settings and a dark theme.

Demo project. Data is fictional.

## Pages

**Marketing**
- `/` — the home page, section by section:
  - hero: one week in Plotline on a dark panel. A burndown line (the "plot line") draws itself from Monday to Friday while a playhead runs along it; tasks behind the playhead turn into shipped chips and a big counter keeps score. Drag the playhead or use the arrow keys to scrub, Replay hands it back;
  - "How Plotline works": 3D task cards on a tilted tabletop with three trays (Backlog, Cycle 24, Done) and real shadows. As the stage scrolls in, a deck deals the cards onto the Backlog tray. Step 1 sorts the messy pile by priority, step 2 moves six cards into the cycle, step 3 flips four over onto a Done pile while the cycle bar fills. Tray labels and counts are drawn in 3D and follow the cards; the trays shrink as the backlog empties;
  - features as a pinned horizontal gallery: scrolling down slides Boards, Cycles and Insights across, each panel with a working demo (on phones, a swipe carousel);
  - Ask Plotline: a big command bar. The first goal types itself; visitors can type their own or pick a chip, and the tasks drop in as cards with owners, estimates and a total;
  - "Your week, already written": a weekly report prints out of a slot as a receipt; picking another team tears the old one off and prints the next;
  - pricing as a calculator: pick a plan, drag the team size, the monthly total counts up;
  - a closing call with a fan of task cards that opens when it comes into view.
- `/pricing` — monthly/yearly toggle with animated prices, 3 plans, a seat slider that recalculates the total, a comparison table with a sticky header and an FAQ accordion.
- `/changelog` — a timeline of 8 releases with tags and small UI previews.
- `/login` — an email and password form with validation, plus "Continue with Google" (fake). Any valid input opens the app.

**App** (`/app/...`)
- **Board.** Columns Backlog → Done.
  - Drag and drop between and within columns with @dnd-kit, with keyboard support and long-press on touch.
  - Filters: search, assignee, label and priority.
  - Group by status or assignee.
- **List.** A sortable table with multi-select (Shift-click selects a range) and a floating bulk bar: set status, assign, delete with Undo.
- **My issues.** The list, filtered to you.
- **Issue panel** (`?issue=PLT-101`):
  - editable title and description;
  - status, priority, assignee and labels dropdowns, and a due date;
  - subtasks with a progress bar;
  - activity with working comments.
- **⌘K palette.**
  - Fuzzy search for issues and pages.
  - Actions: create issue, toggle theme, go to any page.
  - **Ask Plotline**: type a goal and get 4–6 suggested subtasks with estimates, then add them to Todo in one click.
- **Cycles.** A progress ring, a burndown chart and the cycle scope.
- **Insights.** KPI cards with sparklines, issues per week, cycle time by team and workload per person. The 30/90-day switch updates the data.
- **Inbox.** Mentions, assignments and status changes. Mark items read or unread, and filter to unread only.
- **Settings.** Profile and workspace name, theme, member roles, and "Reset demo data".
- **Keyboard.**
  - `C` creates an issue.
  - `/` opens search.
  - `⌘K` / `Ctrl+K` opens the palette.
  - `Esc` closes panels.
- **Undo toasts** for edits that change or delete data.

All state lives in React context and is saved to `localStorage` under the key `plotline:v1`.

## Pip, the guide

- Pip is the dot at the end of the plot line, drawn in SVG (`components/pip.tsx`): eyes follow the pointer, it blinks, bobs and hops when you finish something.
- It lives on the bottom edge of every page and runs along it to stay near your pointer, stopping when you come close. On phones it stays in the corner. It never opens by itself, shows one short hint per place per visit, and can be muted (the bell).
- On the site (`components/site/pip-site.tsx`) it answers questions about the product, price and demo, with buttons that take you there.
- In the app (`components/app/pip-app.tsx`) it runs commands in plain words (create an issue, plan a goal, show my issues, switch theme, reset the demo, shortcuts) and holds the "Things to try" checklist that ticks itself.
- Answers are matched by keywords in the browser. No AI service is called.

## Colour

- The marketing site runs on one warm dark ground (`[data-theme="night"]` in `app/globals.css`), off-white type and a single ember accent used for every action.
- Paper objects (the 3D task cards, the printed report, the card fan) stay light on purpose, through `data-theme="light"`.
- A story rail on the left edge (screens from 1500px) continues the hero's line down the page: six chapters, fills as you scroll, each stop is a jump link.

## Stack

- Next.js 15 (App Router), React 19 and TypeScript.
- Tailwind CSS v4, with tokens in `app/globals.css` using `@theme inline` for the light and dark themes.
- motion (Framer Motion) for layout animations, panels and toasts.
- @dnd-kit for drag and drop.
- recharts for charts, lucide-react for icons.
- three.js for the 3D task cards on the home page (`components/site/cards3d.tsx`; the scroll maths is shared with the How-it-works step UI in `components/site/story.ts`). Card faces are drawn on canvas in the page font; every colour comes from the CSS tokens.
- Fonts: Instrument Sans and JetBrains Mono, through `next/font`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000/plotline/
npm run build    # static export to out/
```

The site is exported as static files for GitHub Pages:
- `output: "export"`, with `basePath` and `assetPrefix` set to `/plotline` and `trailingSlash` on;
- `.github/workflows/pages.yml` builds the site and deploys `out/` on every push to `main`.

To serve under a different path, set `NEXT_PUBLIC_BASE_PATH` before building.

**Screenshot mode.** Add `?shot` to any URL to skip the intro animations and show everything in its final state.

## Design

- Warm paper canvas `#F4F2EC`, white panels, graphite ink `#23211E` and one ember accent `#E8572A`.
- Dark app theme: `#0F1014` and `#17181D`.
- Radius: 10 px on panels, 6 px on controls.
- References: Assemble, Symmetry AI and Linear on Land-book; Heptabase and Cron design systems on Refero.
