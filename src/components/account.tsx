"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/client";
import { LANGUAGES } from "@/lib/content";
import { Button } from "./ui";

export function Welcome({ name }: { name: string }) {
  const [problem, setProblem] = useState("");
  return <form className="form" onSubmit={async (e) => {
    e.preventDefault();
    try { await api("/api/me", "PATCH", Object.fromEntries(new FormData(e.currentTarget))); location.assign("/home"); } catch (x) { setProblem((x as Error).message); }
  }}>
    <h1>Hello, {name}</h1>
    <fieldset><legend>How will you use GuruMitra?</legend><div className="choices">
      <label><input type="radio" name="role" value="teacher" required /><span><b>I teach</b><small>Plan lessons, make worksheets, mark work</small></span></label>
      <label><input type="radio" name="role" value="student" /><span><b>I&apos;m a student</b><small>Get help with lessons and practice</small></span></label></div>
      <p className="muted small">This can&apos;t be changed later.</p></fieldset>
    <label>Language you&apos;d like to work in<select name="language">{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select></label>
    {problem && <p role="alert" className="notice">{problem}</p>}
    <Button type="submit" look="large wide">Continue</Button>
  </form>;
}

const auth = async (path: string, body: object = {}) => {
  const response = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(((await response.json().catch(() => ({}))) as { message?: string }).message ?? "That didn't work. Try again.");
};
export const SignOut = () => <Button look="outline" onClick={() => auth("sign-out").finally(() => location.assign("/"))}>Sign Out</Button>;

export function LanguageSetting({ value }: { value: string }) {
  const [note, setNote] = useState("");
  return <label>Language<select defaultValue={value} onChange={(e) => api("/api/me", "PATCH", { language: e.target.value }).then(() => setNote("Saved"), (x: Error) => setNote(x.message))}>
    {LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select><span role="status" className="muted small">{note || "New lessons, worksheets and notes start in this language."}</span></label>;
}

export function DeleteAccount({ password }: { password: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [problem, setProblem] = useState("");
  return <><Button look="outline" icon="trash" onClick={() => dialog.current?.showModal()}>Delete My Account</Button>
    <dialog ref={dialog} aria-labelledby="delete-account"><form className="form" onSubmit={(e) => {
      e.preventDefault();
      auth("delete-user", Object.fromEntries(new FormData(e.currentTarget))).then(() => location.assign("/"), (x: Error) =>
        setProblem(/fresh|expired/i.test(x.message) ? "Sign out, sign in again, then delete your account." : x.message));
    }}><h2 id="delete-account">Delete your account?</h2><p>Everything in your library, your week and your chats will be deleted. This can&apos;t be undone.</p>
      {password && <label>Your password<input name="password" type="password" required autoComplete="current-password" /></label>}
      {problem && <p role="alert" className="notice">{problem}</p>}
      <div className="actions"><Button look="outline" onClick={() => dialog.current?.close()}>Keep My Account</Button><Button type="submit">Delete Everything</Button></div></form></dialog></>;
}

export function Suspend({ id, name, suspended }: { id: string; name: string; suspended: boolean }) {
  const [now, setNow] = useState(suspended);
  const [problem, setProblem] = useState("");
  return <><Button look="outline" aria-label={`${now ? "Restore" : "Suspend"} ${name}`} onClick={() => api(`/api/admin/${id}`, "PATCH", { suspended: !now }).then(() => setNow(!now), (e: Error) => setProblem(e.message))}>{now ? "Restore" : "Suspend"}</Button>
    {problem && <span role="alert">{problem}</span>}</>;
}

export function DeleteChat({ id }: { id: string }) {
  const [sure, setSure] = useState(false);
  return <Button look="ghost" icon="trash" onBlur={() => setSure(false)} onClick={() => (sure ? api(`/api/chat/${id}`, "DELETE").then(() => location.assign("/assistant"), () => setSure(false)) : setSure(true))}>{sure ? "Press Again to Delete" : "Delete Chat"}</Button>;
}
