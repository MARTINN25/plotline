"use client";

/* Pip is the dot at the end of the plot line, come alive: Plotline's small guide. It sits in the
   bottom edge and runs along it to stay near your pointer without ever sitting on top of it,
   watches you, blinks, and now and then offers one short hint for where you are. Come close and it
   stops to listen. Click it to ask something or run a command. It never opens by itself. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { ArrowUp, Bell, BellOff, Check, X } from "lucide-react";
import { cn } from "@/components/ui";

export interface PipAction { label: string; run: () => void }
export interface PipIntent { match: RegExp; say: string; actions?: PipAction[] }
export interface PipTodo { label: string; done: boolean; run: () => void }
export interface PipHint { id: string; text: string }
interface Msg { me?: boolean; text: string; actions?: PipAction[] }

export function PipFace({ size = 56, happy = false, className }: { size?: number; happy?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(apply); };
    const apply = () => {
      raf = 0; const r = el.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220) * 2.4;
      el.style.setProperty("--ex", `${((dx / d) * k).toFixed(2)}px`); el.style.setProperty("--ey", `${((dy / d) * k).toFixed(2)}px`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      {/* the bit of line Pip rides in on */}
      <path d="M3 54 C12 54 15 47 22 43" fill="none" stroke="var(--color-ember)" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <circle cx="37" cy="30" r="22" fill="var(--color-ember)" />
      <ellipse cx="30" cy="19" rx="9" ry="5" fill="var(--color-on-ember)" opacity=".2" />
      <g className="pip-eyes">
        <ellipse cx="30" cy="28" rx="5.2" ry="6.2" fill="var(--color-on-ember)" /><ellipse cx="45" cy="28" rx="5.2" ry="6.2" fill="var(--color-on-ember)" />
        <g style={{ transform: "translate(var(--ex,0px),var(--ey,0px))" }}><circle cx="30.6" cy="28.6" r="2.7" fill="var(--color-night)" /><circle cx="45.6" cy="28.6" r="2.7" fill="var(--color-night)" /></g>
      </g>
      <path d={happy ? "M31 39 Q37.5 47 44 39" : "M33 40 Q37.5 43.5 42 40"} fill="none" stroke="var(--color-night)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const seen = (id: string) => { try { return sessionStorage.getItem(`pip:${id}`) === "1"; } catch { return true; } };
const markSeen = (id: string) => { try { sessionStorage.setItem(`pip:${id}`, "1"); } catch { /* private mode */ } };

export function PipGuide({ intro, chips, intents, fallback, hint, todos, placeholder = "Ask Pip or type a command" }: {
  intro: string; chips: string[]; intents: PipIntent[]; fallback: string; hint?: PipHint | null; todos?: PipTodo[]; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ text: intro }]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [muted, setMuted] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [happy, setHappy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const doneCount = todos?.filter(t => t.done).length ?? 0;

  // roaming: Pip lives on the bottom edge and keeps a polite distance from the pointer
  const x = useMotionValue(0);
  const [moving, setMoving] = useState(false);
  const [dir, setDir] = useState(1);
  const [side, setSide] = useState<"l" | "r">("l");     // which side of Pip the speech bubble goes
  const [panelLeft, setPanelLeft] = useState(12);
  const ptr = useRef<{ x: number; y: number } | null>(null);
  const run = useRef<{ stop: () => void } | null>(null);
  const halt = useRef<() => void>(() => {});
  const busy = useRef(false);
  useEffect(() => {
    const home = () => innerWidth - (innerWidth < 640 ? 64 : 78);
    const settle = () => { setMoving(false); setSide(x.get() > innerWidth / 2 ? "l" : "r"); };
    const near = () => { const q = ptr.current; return !!q && Math.hypot(q.x - (x.get() + 30), q.y - (innerHeight - 46)) < 150; };
    const goTo = (t: number) => {
      t = Math.max(14, Math.min(home(), t)); const d = t - x.get(); if (Math.abs(d) < 70) return;
      setDir(Math.sign(d)); setMoving(true); run.current?.stop();
      run.current = animate(x, t, { duration: Math.min(4.5, Math.abs(d) / 230), ease: [.45, .05, .3, 1], onComplete: settle });
    };
    halt.current = () => { run.current?.stop(); settle(); };
    x.set(home()); settle();
    const roams = matchMedia("(hover:hover) and (pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => { ptr.current = { x: e.clientX, y: e.clientY }; if (near()) halt.current(); };
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      timer = setTimeout(tick, 5000 + Math.random() * 5000);
      if (busy.current || document.hidden || near()) return;
      const q = ptr.current;
      goTo(q ? q.x + (q.x < innerWidth / 2 ? 1 : -1) * (150 + Math.random() * 150) - 30 : 14 + Math.random() * (home() - 14));
    };
    const resize = () => { run.current?.stop(); x.set(roams ? Math.min(x.get(), home()) : home()); settle(); };
    addEventListener("resize", resize);
    if (roams) { addEventListener("pointermove", move, { passive: true }); timer = setTimeout(tick, 4200); }
    return () => { removeEventListener("resize", resize); removeEventListener("pointermove", move); clearTimeout(timer!); run.current?.stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setMuted(read("plotline:pip-mute") === "1"); }, []);
  // one short hint per place, once per visit, never while the panel is open
  useEffect(() => {
    if (!hint || muted || open || seen(hint.id)) return;
    const a = setTimeout(() => { markSeen(hint.id); setBubble(hint.text); setHappy(true); }, 1800);
    const b = setTimeout(() => { setBubble(null); setHappy(false); }, 9500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [hint?.id, muted, open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    busy.current = open || !!bubble; if (busy.current) halt.current();
    if (open) { const w = Math.min(348, innerWidth - 24); setPanelLeft(Math.max(12, Math.min(innerWidth - w - 12, x.get() + 64 - w))); }
  }, [open, bubble]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) { setBubble(null); input.current?.focus({ preventScroll: true }); } }, [open]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, typing, open]);
  // a small cheer whenever a to-do gets ticked
  const prevDone = useRef<number | null>(null);
  useEffect(() => {
    const was = prevDone.current; prevDone.current = doneCount;
    if (was === null || doneCount <= was || !todos) return;
    setHappy(true); if (!muted && !open) setBubble(doneCount === todos.length ? "That's all five. You know your way around now." : `Nice one. ${doneCount} of ${todos.length} done.`);
    const t = setTimeout(() => { setHappy(false); setBubble(null); }, 4200); return () => clearTimeout(t);
  }, [doneCount]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true);
  }, [open]);

  const ask = (q: string) => {
    const s = q.trim(); if (!s || typing) return;
    setText(""); setMsgs(m => [...m, { me: true, text: s }]); setTyping(true);
    setTimeout(() => {
      const hit = intents.find(i => i.match.test(s));
      setMsgs(m => [...m, hit ? { text: hit.say, actions: hit.actions } : { text: fallback }]); setTyping(false);
    }, 520);
  };
  const act = (a: PipAction) => { a.run(); setOpen(false); };
  const toggleMute = () => setMuted(v => { write("plotline:pip-mute", v ? "0" : "1"); return !v; });

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      <AnimatePresence>
        {open && (
          <motion.div key="panel" role="dialog" aria-label="Pip, your guide"
            initial={{ opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .97, transition: { duration: .16 } }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }} style={{ left: panelLeft, transformOrigin: "50% 100%" }}
            className="float pointer-events-auto absolute bottom-[88px] flex max-h-[min(580px,calc(100svh-110px))] w-[348px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[14px] bg-paper text-ink">
            <div className="flex items-center gap-2.5 border-b border-line py-2.5 pl-3 pr-2">
              <PipFace size={30} happy />
              <p className="flex-1 leading-tight"><b className="block text-[14.5px] font-semibold">Pip</b><span className="text-[12.5px] text-muted">your teammate at Plotline</span></p>
              <button onClick={toggleMute} aria-pressed={muted} aria-label={muted ? "Turn hints on" : "Turn hints off"} title={muted ? "Hints are off" : "Hints are on"} className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink">{muted ? <BellOff size={15} /> : <Bell size={15} />}</button>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink"><X size={16} /></button>
            </div>

            {todos && (
              <div className="border-b border-line px-3 py-2.5">
                <p className="flex items-center justify-between text-[12.5px] font-semibold text-muted">Things to try<span className="tabular-nums">{doneCount}/{todos.length}</span></p>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-soft"><motion.i className="block h-full origin-left rounded-full bg-ember" animate={{ scaleX: doneCount / todos.length }} transition={{ type: "spring", stiffness: 160, damping: 24 }} /></div>
                <ul className="mt-1.5 grid">
                  {todos.map(t => (
                    <li key={t.label}><button onClick={() => act({ label: t.label, run: t.run })} className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left text-[13.5px] hover:bg-sunk">
                      <span className={cn("grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full", t.done ? "bg-done text-white" : "shadow-[inset_0_0_0_1.5px_var(--line)]")}>{t.done && <Check size={11} strokeWidth={3} />}</span>
                      <span className={cn(t.done && "text-muted line-through")}>{t.label}</span>
                    </button></li>
                  ))}
                </ul>
              </div>
            )}

            <div ref={log} className="scroll-quiet grid min-h-[96px] flex-1 content-start gap-2 overflow-y-auto px-3 py-3" aria-live="polite">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }} className={cn("max-w-[88%] text-[14px] leading-relaxed", m.me ? "justify-self-end rounded-[12px] rounded-br-[4px] bg-ember px-3 py-1.5 text-on-ember" : "justify-self-start rounded-[12px] rounded-bl-[4px] bg-sunk px-3 py-2")}>
                  {m.text}
                  {m.actions && <span className="mt-2 flex flex-wrap gap-1.5">{m.actions.map(a => <button key={a.label} onClick={() => act(a)} className="rounded-md bg-ember px-2.5 py-1 text-[13px] font-semibold text-on-ember">{a.label}</button>)}</span>}
                </motion.div>
              ))}
              {typing && <div className="flex w-14 justify-center gap-1 justify-self-start rounded-[12px] rounded-bl-[4px] bg-sunk py-3" aria-label="Pip is typing">{[0, 1, 2].map(k => <i key={k} className="h-1.5 w-1.5 rounded-full bg-faint motion-safe:animate-[pipDot_1s_infinite]" style={{ animationDelay: `${k * .15}s` }} />)}</div>}
            </div>

            <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
              {chips.map(c => <button key={c} onClick={() => ask(c)} className="shrink-0 rounded-full px-2.5 py-1 text-[12.5px] text-muted shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink">{c}</button>)}
            </div>
            <form onSubmit={e => { e.preventDefault(); ask(text); }} className="flex items-center gap-2 border-t border-line p-2">
              <label htmlFor="pip-q" className="sr-only">Message Pip</label>
              <input id="pip-q" ref={input} value={text} onChange={e => setText(e.target.value)} placeholder={placeholder} autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent px-2 text-[14px] outline-none placeholder:text-faint" />
              <button type="submit" aria-label="Send" disabled={!text.trim()} className="grid h-9 w-9 place-items-center rounded-lg bg-ember text-on-ember disabled:opacity-40"><ArrowUp size={16} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div style={{ x }} className="absolute bottom-4 left-0 max-sm:bottom-3">
        <AnimatePresence>
          {bubble && !open && (
            <motion.button key={bubble} onClick={() => setOpen(true)} initial={{ opacity: 0, x: 10, scale: .94 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 6, transition: { duration: .18 } }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }} style={{ transformOrigin: side === "l" ? "100% 100%" : "0% 100%" }}
              className={cn("float pointer-events-auto absolute bottom-[50px] w-max max-w-[240px] rounded-[12px] bg-paper px-3 py-2 text-left text-[13.5px] leading-snug text-ink", side === "l" ? "right-[52px] rounded-br-[4px]" : "left-[52px] rounded-bl-[4px]")}>{bubble}</motion.button>
          )}
        </AnimatePresence>
        <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? "Close Pip" : "Open Pip, your guide"}
          className="pointer-events-auto relative rounded-full outline-offset-4 transition-transform duration-200 ease-[cubic-bezier(.23,1,.32,1)] active:scale-90 [@media(hover:hover)]:hover:scale-110">
          <span className="block transition-[scale] duration-200" style={{ scale: moving && dir < 0 ? "-1 1" : "1 1" }}>
            <PipFace size={60} happy={happy || open} className={cn("drop-shadow-[0_10px_14px_rgba(0,0,0,.35)] max-sm:h-[52px] max-sm:w-[52px]", moving ? "animate-[pipRun_.34s_ease-in-out_infinite]" : happy ? "motion-safe:animate-[pipHop_.6s_ease-out]" : "motion-safe:animate-[pipBob_3.4s_ease-in-out_infinite]")} />
          </span>
        </button>
      </motion.div>
    </div>
  );
}
