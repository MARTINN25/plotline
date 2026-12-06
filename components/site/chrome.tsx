"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { Logo, cn } from "@/components/ui";

const LINKS = [
  { href: "/#how", label: "Product" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/changelog/", label: "Changelog" },
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(scrollY > 8);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; }, [open]);

  return (
    <>
      <header className={cn("sticky top-3 z-50 mx-[clamp(12px,3vw,44px)] mt-3 flex min-[1500px]:mx-auto min-[1500px]:max-w-[1400px] h-[60px] items-center gap-7 rounded-[10px] bg-paper/85 pl-[18px] pr-2.5 backdrop-blur-md transition-shadow", scrolled ? "shadow-[0_0_0_1px_var(--line),0_10px_30px_-18px_rgba(40,30,15,.35)]" : "shadow-[0_0_0_1px_var(--line)]")}>
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-6 text-[15px] text-muted">
            {LINKS.map(l => {
              const active = l.href !== "/#how" && path?.startsWith(l.href.replace(/\/$/, ""));
              return <li key={l.href}><Link href={l.href} className={cn("transition-colors hover:text-ink", active && "text-ink font-medium")}>{l.label}</Link></li>;
            })}
          </ul>
        </nav>
        <span className="flex-1" />
        <Link href="/login/" className="hidden text-[15px] font-medium md:block">Log in</Link>
        <Link href="/login/" className="btn btn-ember hidden sm:inline-flex">Start free</Link>
        <button className="btn btn-line btn-sm md:hidden" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen(true)}><Menu size={16} />Menu</button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div id="mnav" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[60] flex flex-col bg-canvas px-5 pb-6 pt-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
            <div className="flex h-[60px] items-center justify-between"><Logo /><button className="btn btn-line btn-sm" onClick={() => setOpen(false)}><X size={16} />Close</button></div>
            <nav className="mt-6 flex-1">
              {[...LINKS, { href: "/login/", label: "Log in" }].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .04 * i, ease: [.23, 1, .32, 1], duration: .5 }}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="flex h-[62px] items-center border-b border-line text-[22px] font-semibold tracking-[-0.02em]">{l.label}</Link>
                </motion.div>
              ))}
            </nav>
            <Link href="/login/" onClick={() => setOpen(false)} className="btn btn-ember btn-lg w-full">Start free</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function SiteFooter() {
  const cols = [
    ["Product", [["Board", "/#how"], ["Cycles", "/#features"], ["Insights", "/#features"], ["Ask Plotline", "/#ask"], ["Live demo", "/app/"]]],
    ["Company", [["Changelog", "/changelog/"], ["Pricing", "/pricing/"], ["Customers", "/#customers"]]],
    ["Resources", [["Help centre", "/changelog/"], ["Keyboard shortcuts", "/app/"], ["Import from Jira", "/pricing/#faq"]]],
    ["Get started", [["Log in", "/login/"], ["Start free", "/login/"], ["Open the demo", "/app/"]]],
  ] as const;
  return (
    <footer className="mx-[clamp(12px,3vw,44px)] mb-3 min-[1500px]:mx-auto min-[1500px]:max-w-[1400px] rounded-[10px] bg-paper px-[clamp(20px,4vw,56px)] pb-8 pt-14 text-night-ink">
      <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 max-w-[30ch] text-[14.5px] leading-relaxed text-night-muted">Planning for product teams that ship every week.</p>
        </div>
        {cols.map(([h, ls]) => (
          <div key={h}>
            <p className="text-[13px] font-semibold text-night-muted">{h}</p>
            <ul className="mt-3 grid gap-2 text-[14.5px]">{ls.map(([t, href]) => <li key={t}><Link className="transition-colors hover:text-white text-night-soft" href={href}>{t}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mt-14 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-night-faint">
        <span>© 2026 Plotline Inc.</span>
        <span>Demo project. Data is fictional.</span>
      </div>
    </footer>
  );
}
