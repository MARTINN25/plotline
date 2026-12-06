"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, ChevronDown, CircleDot, Columns3, Command, Inbox, LayoutList, LogOut, Menu, Moon, Plus, RotateCw, Search, Settings, Sun, User, X } from "lucide-react";
import { useStore } from "@/components/providers";
import { Avatar, Logo, cn } from "@/components/ui";
import { ME, TEAMS, person } from "@/lib/data";
import { IssuePanel } from "./panel";
import { CreateModal } from "./create";
import { Palette } from "./palette";
import { AppPip } from "./pip-app";
import type { Issue } from "@/lib/data";

interface Shell {
  openIssue: (id: string | null) => void;
  openCreate: (prefill?: Partial<Issue>) => void;
  openPalette: (ask?: boolean) => void;
  team: string; setTeam: (t: string) => void;
}
const ShellCtx = createContext<Shell | null>(null);
export const useShell = () => useContext(ShellCtx)!;

const NAV = [
  { href: "/app/inbox/", label: "Inbox", icon: Inbox, badge: true },
  { href: "/app/my/", label: "My issues", icon: User },
  { href: "/app/", label: "Board", icon: Columns3 },
  { href: "/app/list/", label: "List", icon: LayoutList },
  { href: "/app/cycles/", label: "Cycles", icon: RotateCw },
  { href: "/app/insights/", label: "Insights", icon: BarChart3 },
  { href: "/app/settings/", label: "Settings", icon: Settings },
];
const TITLES: Record<string, string> = { "/app": "Board", "/app/list": "List", "/app/my": "My issues", "/app/cycles": "Cycles", "/app/insights": "Insights", "/app/inbox": "Inbox", "/app/settings": "Settings" };

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = (usePathname() ?? "").replace(/\/$/, "") || "/app";
  const { notes, settings } = useStore();
  const { team, setTeam, openCreate } = useShell();
  const unread = notes.filter(n => !n.read).length;
  const [ws, setWs] = useState(false);
  return (
    <div className="flex h-full flex-col gap-1 p-3">
      <div className="relative">
        <button onClick={() => setWs(o => !o)} aria-expanded={ws} className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left hover:bg-soft">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[12px] font-bold text-paper">{settings.workspace[0]}</span>
          <span className="truncate text-[14px] font-semibold">{settings.workspace}</span><ChevronDown size={14} className="ml-auto text-faint" />
        </button>
        <AnimatePresence>{ws && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="float absolute left-0 right-0 z-30 mt-1 rounded-[10px] bg-paper p-1.5 text-[13.5px]">
            <p className="px-2.5 py-1 text-[12px] text-faint">Workspaces</p>
            {[settings.workspace, "Side project"].map((w, i) => <button key={w} onClick={() => setWs(false)} className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-soft"><span className="grid h-5 w-5 place-items-center rounded bg-soft text-[11px] font-bold">{w[0]}</span>{w}{i === 0 && <span className="ml-auto text-[12px] text-faint">current</span>}</button>)}
          </motion.div>
        )}</AnimatePresence>
      </div>
      <button onClick={() => { openCreate(); onNavigate?.(); }} className="btn btn-line btn-sm mb-2 mt-1 w-full justify-between"><span className="flex items-center gap-2"><Plus size={15} />New issue</span><span className="kbd">C</span></button>
      <nav aria-label="App" className="grid gap-0.5">
        {NAV.map(n => {
          const href = n.href.replace(/\/$/, "") || "/app";
          const on = path === href;
          return (
            <Link key={n.href} href={n.href} onClick={onNavigate} aria-current={on ? "page" : undefined}
              className={cn("relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[14px] transition-colors", on ? "font-semibold text-ink" : "text-muted hover:bg-soft hover:text-ink")}>
              {on && <motion.span layoutId="nav-on" className="absolute inset-0 rounded-md bg-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <n.icon size={16} className="relative" /><span className="relative">{n.label}</span>
              {n.badge && unread > 0 && <span className="relative ml-auto rounded-md bg-ember px-1.5 text-[11.5px] font-semibold text-white">{unread}</span>}
            </Link>
          );
        })}
      </nav>
      <p className="mt-5 px-2.5 text-[12px] font-semibold text-faint">Teams</p>
      <div className="grid gap-0.5">
        {[{ id: "all", name: "All teams", key: "" }, ...TEAMS].map(t => (
          <button key={t.id} onClick={() => setTeam(t.id)} aria-pressed={team === t.id} className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[14px]", team === t.id ? "bg-soft font-semibold" : "text-muted hover:bg-soft hover:text-ink")}>
            <CircleDot size={14} className={t.id === "web" ? "text-ember" : t.id === "mobile" ? "text-review" : t.id === "platform" ? "text-teal" : "text-faint"} />{t.name}
          </button>
        ))}
      </div>
      <div className="mt-auto rounded-[10px] bg-sunk p-3 text-[12.5px] text-muted">
        <p className="font-semibold text-ink">This is a live demo</p>
        <p className="mt-1">Changes stay in your browser. Reset any time in Settings.</p>
      </div>
    </div>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const path = (usePathname() ?? "").replace(/\/$/, "") || "/app";
  const { theme, toggleTheme, settings, signOut, reset } = useStore();
  const { openPalette } = useShell();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const me = person(ME)!;
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur-md">
      <button className="btn btn-line btn-sm px-2 lg:hidden" onClick={onMenu} aria-label="Open navigation"><Menu size={16} /></button>
      <p className="truncate text-[14px] text-muted"><span className="max-sm:hidden">{settings.workspace} / </span><b className="font-semibold text-ink">{TITLES[path] ?? "Plotline"}</b></p>
      <span className="flex-1" />
      <button onClick={() => openPalette()} className="flex h-8 items-center gap-2 rounded-md px-2.5 text-[13.5px] text-muted shadow-[inset_0_0_0_1px_var(--line)] hover:bg-sunk sm:w-[260px]" aria-label="Search or run a command">
        <Search size={15} /><span className="max-sm:hidden">Search or ask…</span><span className="kbd ml-auto max-sm:hidden"><Command size={10} className="mr-0.5" />K</span>
      </button>
      <button onClick={toggleTheme} className="grid h-8 w-8 place-items-center rounded-md hover:bg-soft" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </button>
      <div className="relative">
        <button onClick={() => setMenu(m => !m)} aria-expanded={menu} aria-label="Account menu" className="rounded-full"><Avatar p={me} size={28} /></button>
        <AnimatePresence>{menu && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onMouseLeave={() => setMenu(false)} className="float absolute right-0 z-40 mt-2 w-[220px] rounded-[10px] bg-paper p-1.5 text-[13.5px]">
            <p className="px-2.5 pb-2 pt-1.5"><b className="block">{settings.name}</b><span className="text-muted">{settings.email}</span></p>
            <Link href="/app/settings/" onClick={() => setMenu(false)} className="flex items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-soft"><Settings size={14} />Settings</Link>
            <button onClick={() => { reset(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-soft"><RotateCw size={14} />Reset demo data</button>
            <button onClick={() => { signOut(); router.push("/"); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-soft"><LogOut size={14} />Log out</button>
          </motion.div>
        )}</AnimatePresence>
      </div>
    </header>
  );
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const { theme, ready, markTour } = useStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [prefill, setPrefill] = useState<Partial<Issue> | undefined>();
  const [palette, setPalette] = useState<false | "search" | "ask">(false);
  const [drawer, setDrawer] = useState(false);
  const [team, setTeam] = useState("all");
  const issueId = params.get("issue");
  const askedOnce = useRef(false);

  const openIssue = useCallback((id: string | null) => {
    const sp = new URLSearchParams(Array.from(params.entries()));
    if (id) sp.set("issue", id); else sp.delete("issue");
    const q = sp.toString();
    router.replace(`${path}${q ? `?${q}` : ""}`, { scroll: false });
  }, [params, path, router]);
  const shell: Shell = {
    openIssue,
    openCreate: p => { setPrefill(p); setCreateOpen(true); },
    openPalette: ask => setPalette(ask ? "ask" : "search"),
    team, setTeam,
  };

  // opening any issue ticks that step of the demo checklist
  useEffect(() => { if (issueId) markTour("open"); }, [issueId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ?ask=1 from the marketing site opens Ask Plotline straight away
  useEffect(() => { if (ready && params.get("ask") && !askedOnce.current) { askedOnce.current = true; setPalette("ask"); } }, [ready, params]);

  // keyboard: C new issue, / search, ⌘K palette, Esc closes the top layer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement, typing = t.closest("input, textarea, [contenteditable]");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(p => (p ? false : "search")); return; }
      if (typing) return;
      if (e.key === "c" && !e.metaKey && !e.ctrlKey && !createOpen && !palette) { e.preventDefault(); setPrefill(undefined); setCreateOpen(true); }
      if (e.key === "/" && !palette) { e.preventDefault(); setPalette("search"); }
      if (e.key === "Escape") { if (palette) setPalette(false); else if (createOpen) setCreateOpen(false); else if (issueId) openIssue(null); else if (drawer) setDrawer(false); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [createOpen, palette, issueId, drawer, openIssue]);

  return (
    <ShellCtx.Provider value={shell}>
      <div data-theme={theme} className="min-h-[100svh] bg-canvas text-ink transition-colors duration-300">
        <a href="#app-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-md focus:bg-paper focus:px-3 focus:py-2">Skip to content</a>
        <aside className="fixed inset-y-0 left-0 z-30 w-[244px] border-r border-line bg-canvas max-lg:hidden"><Sidebar /></aside>
        <AnimatePresence>
          {drawer && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/30 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-[270px] bg-canvas shadow-2xl lg:hidden" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
                <button className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md hover:bg-soft" onClick={() => setDrawer(false)} aria-label="Close navigation"><X size={16} /></button>
                <Sidebar onNavigate={() => setDrawer(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <div className="lg:pl-[244px]">
          <TopBar onMenu={() => setDrawer(true)} />
          <motion.main id="app-main" key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2, ease: [.23, 1, .32, 1] }}>
            {children}
          </motion.main>
          <p className="px-5 pb-5 pt-2 text-[12.5px] text-faint">Demo project. Data is fictional.</p>
        </div>
        <IssuePanel id={issueId} onClose={() => openIssue(null)} />
        <CreateModal open={createOpen} prefill={prefill} onClose={() => setCreateOpen(false)} />
        <Palette mode={palette} onClose={() => setPalette(false)} />
        {ready && <AppPip />}
      </div>
    </ShellCtx.Provider>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return <ShellInner>{children}</ShellInner>;
}
