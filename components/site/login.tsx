"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useStore } from "@/components/providers";
import { cn } from "@/components/ui";

export function LoginForm() {
  const router = useRouter();
  const { signIn } = useStore();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<{ email?: string; pw?: string }>({});
  const [busy, setBusy] = useState<"" | "form" | "google">("");

  const go = (who: string, kind: "form" | "google") => { setBusy(kind); signIn(who); setTimeout(() => router.push("/app/"), 600); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n: typeof err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) n.email = "Enter a work email, like you@company.com";
    if (pw.length < 6) n.pw = "At least 6 characters";
    setErr(n);
    if (!Object.keys(n).length) go(email.trim(), "form");
  };

  return (
    <section className="mx-auto grid min-h-[calc(100svh-90px)] max-w-[1180px] items-center gap-10 px-[clamp(16px,3vw,44px)] py-14 md:grid-cols-2">
      <div className="max-md:hidden">
        <h1 className="text-[clamp(40px,4.6vw,64px)] font-semibold leading-[1.02] tracking-[-0.035em]">Good to see you again</h1>
        <p className="mt-4 max-w-[42ch] text-[17px] text-muted">This is a demo: any email and password will open the workspace with sample data. Nothing is sent anywhere.</p>
        <ul className="mt-8 grid gap-3 text-[15px]">{["42 sample issues across 3 teams", "Drag and drop board, list and insights", "Ask Plotline in the ⌘K palette"].map(t => <li key={t} className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-ember" />{t}</li>)}</ul>
      </div>

      <form onSubmit={submit} noValidate className="mx-auto w-full max-w-[420px] rounded-[10px] bg-paper p-7 shadow-[0_0_0_1px_var(--line),0_30px_60px_-30px_rgba(60,45,25,.3)]">
        <h2 className="text-[24px] font-semibold tracking-[-0.02em]">Log in to Plotline</h2>
        <p className="mt-1.5 text-[14.5px] text-muted md:hidden">Demo: any email and password work.</p>

        <button type="button" onClick={() => go("maya@northwind.dev", "google")} className="btn btn-line btn-lg mt-6 w-full" disabled={!!busy}>
          {busy === "google" ? <Loader2 size={17} className="animate-spin" /> : <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.4-1.6 4.1-5.4 4.1-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.6 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z" /></svg>}
          Continue with Google
        </button>
        <p className="my-5 flex items-center gap-3 text-[12.5px] text-faint"><i className="h-px flex-1 bg-line" />or with email<i className="h-px flex-1 bg-line" /></p>

        <label className="block text-[13.5px] font-medium" htmlFor="email">Work email</label>
        <input id="email" type="email" autoComplete="email" className="field mt-1.5" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!!err.email} aria-describedby={err.email ? "email-err" : undefined} placeholder="you@company.com" />
        {err.email && <p id="email-err" className="mt-1.5 text-[13px] text-urgent">{err.email}</p>}

        <label className="mt-4 flex justify-between text-[13.5px] font-medium" htmlFor="pw">Password <span className="font-normal text-muted">Forgot it? Any password works here.</span></label>
        <div className="relative mt-1.5">
          <input id="pw" type={show ? "text" : "password"} autoComplete="current-password" className="field pr-11" value={pw} onChange={e => setPw(e.target.value)} aria-invalid={!!err.pw} aria-describedby={err.pw ? "pw-err" : undefined} />
          <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-ink">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
        {err.pw && <p id="pw-err" className="mt-1.5 text-[13px] text-urgent">{err.pw}</p>}

        <button type="submit" className={cn("btn btn-ember btn-lg mt-6 w-full")} disabled={!!busy}>
          {busy === "form" ? <Loader2 size={17} className="animate-spin" /> : "Log in"}
        </button>
        <p className="mt-4 text-center text-[13px] text-muted">New here? The same button creates a free workspace.</p>
      </form>
    </section>
  );
}
