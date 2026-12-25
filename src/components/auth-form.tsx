"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, Icon } from "./ui";

type Mode = "in" | "up" | "forgot" | "reset";
const COPY = {
  in: { title: "Welcome back", action: "Sign In" },
  up: { title: "Create your account", action: "Create Account" },
  forgot: { title: "Reset your password", action: "Send Link" },
  reset: { title: "Choose a new password", action: "Save Password" },
};
const PATH = { in: "sign-in/email", up: "sign-up/email", forgot: "request-password-reset", reset: "reset-password" };

async function post(path: string, body: unknown) {
  const response = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .catch(() => { throw new Error("You seem to be offline. Try again when you're connected."); });
  const data = await response.json().catch(() => ({})) as { message?: string; url?: string };
  if (response.status === 429) throw new Error("Too many tries. Wait a minute, then try again.");
  if (!response.ok) throw new Error(data.message ?? "That didn't work. Try again.");
  return data;
}

export function AuthForm({ mode, google, email }: { mode: Mode; google?: boolean; email?: boolean }) {
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  // Keeps an early tap from sending the form, with its password, as an ordinary page request.
  const query = useSyncExternalStore(() => () => {}, () => location.search, () => null);
  const ready = query !== null;
  const failed = new URLSearchParams(query ?? "").has("error")
    && (mode === "reset" ? "This link has expired. Ask for a new one." : "Google sign-in didn't finish. If you already have an account with this email, sign in with your password.");
  const shown = problem || failed;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setProblem("");
    try {
      if (mode === "reset") await post(PATH.reset, { newPassword: form.password, token: new URLSearchParams(location.search).get("token") });
      else await post(PATH[mode], mode === "forgot" ? { ...form, redirectTo: "/reset-password" } : form);
      if (mode === "forgot") { setSent(true); setBusy(false); } else location.assign(mode === "reset" ? "/sign-in" : "/home");
    } catch (e) { setProblem((e as Error).message); setBusy(false); }
  }
  async function withGoogle() {
    setBusy(true);
    try { location.assign((await post("sign-in/social", { provider: "google", callbackURL: "/home", errorCallbackURL: "/sign-in" })).url!); }
    catch (e) { setProblem((e as Error).message); setBusy(false); }
  }

  if (mode === "forgot" && !email) return <><h1>{COPY.forgot.title}</h1><p>GuruMitra can&apos;t send email yet, so passwords can&apos;t be reset here. Ask the person who runs this site for help.</p><Link className="btn outline" href="/sign-in">Back to Sign In</Link></>;
  if (sent) return <><h1>Check your email</h1><p>If that address has an account, a link to choose a new password is on its way.</p><Link className="btn outline" href="/sign-in">Back to Sign In</Link></>;
  return <>
    <h1>{COPY[mode].title}</h1>
    {google && (mode === "in" || mode === "up") && <><Button look="outline large wide" disabled={busy} onClick={withGoogle}>Continue with Google</Button><p className="or">or use your email</p></>}
    <form className="form" method="post" onSubmit={submit}>
      {mode === "up" && <label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label>}
      {mode !== "reset" && <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
      {mode !== "forgot" && <label>Password<input name="password" type="password" required minLength={mode === "in" ? undefined : 10} maxLength={128} autoComplete={mode === "in" ? "current-password" : "new-password"} aria-describedby={mode === "in" ? undefined : "rule"} /></label>}
      {(mode === "up" || mode === "reset") && <p id="rule" className="muted small">Use at least 10 characters.</p>}
      {shown && <p role="alert" className="notice"><Icon name="warning" />{shown}</p>}
      <Button type="submit" look="large wide" disabled={busy || !ready}>{COPY[mode].action}</Button>
    </form>
    {mode === "in" && <p><Link href="/forgot-password">Forgot your password?</Link></p>}
    {mode === "in" ? <p>New here? <Link href="/sign-up">Create an account</Link></p> : <p>Have an account? <Link href="/sign-in">Sign in</Link></p>}
    {mode === "up" && <p className="muted small">By creating an account you accept how we <Link href="/privacy">use your data</Link>. If you&apos;re under 18, ask a parent or teacher first.</p>}
  </>;
}
