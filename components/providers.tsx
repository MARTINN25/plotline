"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Undo2, X } from "lucide-react";
import { Issue, Note, SEED_ISSUES, SEED_NOTES, Status, Subtask, TODAY, ME } from "@/lib/data";

const KEY = "plotline:v1";

type Theme = "light" | "dark";
interface Settings { workspace: string; name: string; email: string }
interface Toast { id: number; text: string; undo?: () => void }
export type TourKey = "drag" | "open" | "ask" | "create" | "theme";
export type Tour = Record<TourKey, boolean> & { hidden: boolean };
const TOUR0: Tour = { drag: false, open: false, ask: false, create: false, theme: false, hidden: false };

interface Store {
  ready: boolean;
  issues: Issue[];
  notes: Note[];
  theme: Theme;
  settings: Settings;
  signedIn: boolean;
  highlight: string | null;
  tour: Tour;
  markTour: (k: TourKey | "hidden", v?: boolean) => void;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setSettings: (s: Partial<Settings>) => void;
  signIn: (email: string) => void;
  signOut: () => void;
  updateIssue: (id: string, patch: Partial<Issue>, msg?: string) => void;
  moveIssue: (id: string, status: Status, beforeId: string | null) => void;
  createIssue: (data: Partial<Issue> & { title: string }, silent?: boolean) => string;
  removeIssues: (ids: string[]) => void;
  bulkUpdate: (ids: string[], patch: Partial<Issue>, msg: string) => void;
  addComment: (id: string, text: string) => void;
  toggleSubtask: (id: string, sub: string) => void;
  addSubtask: (id: string, title: string) => void;
  markRead: (id: string, read?: boolean) => void;
  markAllRead: () => void;
  reset: () => void;
  toast: (text: string, undo?: () => void) => void;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error("Store missing"); return s; };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [issues, setIssues] = useState<Issue[]>(() => clone(SEED_ISSUES));
  const [notes, setNotes] = useState<Note[]>(() => clone(SEED_NOTES));
  const [theme, setThemeState] = useState<Theme>("light");
  const [settings, setSettingsState] = useState<Settings>({ workspace: "Northwind", name: "Maya Okafor", email: "maya@northwind.dev" });
  const [signedIn, setSignedIn] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [tour, setTour] = useState<Tour>(TOUR0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const idSeq = useRef(0);
  const issuesRef = useRef(issues);
  issuesRef.current = issues;

  // load once on the client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.issues)) setIssues(s.issues);
        if (Array.isArray(s.notes)) setNotes(s.notes);
        if (s.theme) setThemeState(s.theme);
        if (s.settings) setSettingsState(s.settings);
        if (s.signedIn) setSignedIn(true);
        if (s.tour) setTour({ ...TOUR0, ...s.tour });
      }
    } catch { /* first visit */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ issues, notes, theme, settings, signedIn, tour })); } catch { /* private mode */ }
  }, [ready, issues, notes, theme, settings, signedIn, tour]);

  const toast = useCallback((text: string, undo?: () => void) => {
    const id = ++counter.current;
    setToasts(t => [...t.slice(-2), { id, text, undo }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200);
  }, []);

  const snapshot = useRef<Issue[] | null>(null);
  const withUndo = useCallback((msg: string, mutate: (prev: Issue[]) => Issue[]) => {
    setIssues(prev => { snapshot.current = prev; return mutate(prev); });
    toast(msg, () => { if (snapshot.current) setIssues(snapshot.current); });
  }, [toast]);

  const store = useMemo<Store>(() => ({
    ready, issues, notes, theme, settings, signedIn, highlight, tour,
    markTour: (k, v = true) => setTour(t => (t[k] === v ? t : { ...t, [k]: v })),
    setTheme: t => setThemeState(t),
    toggleTheme: () => { setThemeState(t => (t === "light" ? "dark" : "light")); setTour(t => ({ ...t, theme: true })); },
    setSettings: s => setSettingsState(p => ({ ...p, ...s })),
    signIn: email => { setSignedIn(true); if (email) setSettingsState(p => ({ ...p, email })); },
    signOut: () => setSignedIn(false),
    updateIssue: (id, patch, msg) => {
      if (msg) withUndo(msg, prev => prev.map(i => (i.id === id ? { ...i, ...patch } : i)));
      else setIssues(prev => prev.map(i => (i.id === id ? { ...i, ...patch } : i)));
    },
    moveIssue: (id, status, beforeId) => setIssues(prev => {
      const list = prev.filter(i => i.id !== id);
      const moving = prev.find(i => i.id === id); if (!moving) return prev;
      const col = list.filter(i => i.status === status).sort((a, b) => a.order - b.order);
      const at = beforeId ? col.findIndex(i => i.id === beforeId) : col.length;
      col.splice(at < 0 ? col.length : at, 0, { ...moving, status });
      const orders = new Map(col.map((i, k) => [i.id, k]));
      return [...list.filter(i => i.status !== status), ...col].map(i => (orders.has(i.id) ? { ...i, status: i.id === id ? status : i.status, order: orders.get(i.id)! } : i));
    }),
    createIssue: (data, silent) => {
      // ids are handed out from a running counter so several issues created at once never collide
      const n = Math.max(100, idSeq.current, ...issuesRef.current.map(i => +i.id.split("-")[1])) + 1;
      idSeq.current = n;
      const newId = `PLT-${n}`;
      const issue: Issue = {
        id: newId, description: "", status: "todo", priority: "none", assignee: null, labels: [], due: null, team: "web",
        subtasks: [], comments: [], createdAt: TODAY.toISOString(), order: -n, cycle: true, ...data,
      } as Issue;
      setIssues(prev => [issue, ...prev]);
      setHighlight(newId); setTimeout(() => setHighlight(h => (h === newId ? null : h)), 2400);
      if (!silent) { toast(`${newId} created`); setTour(t => ({ ...t, create: true })); }
      return newId;
    },
    removeIssues: ids => withUndo(`${ids.length} issue${ids.length > 1 ? "s" : ""} deleted`, prev => prev.filter(i => !ids.includes(i.id))),
    bulkUpdate: (ids, patch, msg) => withUndo(msg, prev => prev.map(i => (ids.includes(i.id) ? { ...i, ...patch } : i))),
    addComment: (id, text) => setIssues(prev => prev.map(i => (i.id === id ? { ...i, comments: [...i.comments, { id: `${id}-c${Date.now()}`, author: ME, text, at: new Date().toISOString() }] } : i))),
    toggleSubtask: (id, sub) => setIssues(prev => prev.map(i => (i.id === id ? { ...i, subtasks: i.subtasks.map((s: Subtask) => (s.id === sub ? { ...s, done: !s.done } : s)) } : i))),
    addSubtask: (id, title) => setIssues(prev => prev.map(i => (i.id === id ? { ...i, subtasks: [...i.subtasks, { id: `${id}-s${Date.now()}`, title, done: false }] } : i))),
    markRead: (id, read = true) => setNotes(prev => prev.map(n => (n.id === id ? { ...n, read } : n))),
    markAllRead: () => setNotes(prev => prev.map(n => ({ ...n, read: true }))),
    reset: () => { setTour(TOUR0); setIssues(clone(SEED_ISSUES)); setNotes(clone(SEED_NOTES)); setSettingsState({ workspace: "Northwind", name: "Maya Okafor", email: "maya@northwind.dev" }); toast("Demo data reset"); },
    toast,
  }), [ready, issues, notes, theme, settings, signedIn, highlight, tour, toast, withUndo]);

  return (
    <Ctx.Provider value={store}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[min(420px,calc(100vw-24px))] -translate-x-1/2 flex-col gap-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map(t => (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: 16, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="pointer-events-auto flex items-center gap-3 rounded-[10px] bg-night px-4 py-3 text-[14px] text-white shadow-[0_18px_40px_-16px_rgba(0,0,0,.5)]">
              <Check size={16} className="shrink-0 text-done-light" />
              <span className="flex-1">{t.text}</span>
              {t.undo && <button className="flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[13px] font-semibold hover:bg-white/20" onClick={() => { t.undo!(); setToasts(x => x.filter(y => y.id !== t.id)); }}><Undo2 size={13} />Undo</button>}
              <button aria-label="Dismiss" className="opacity-60 hover:opacity-100" onClick={() => setToasts(x => x.filter(y => y.id !== t.id))}><X size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
