"use client";

import { useRef, useState } from "react";
import { problem as problemOf } from "@/lib/client";
import { mayBeInDanger } from "@/lib/crisis";
import { Composer } from "./composer";
import { Rich } from "./doc-view";
import { Helplines } from "./help";
import { Button } from "./ui";

type Message = { role: "user" | "assistant"; content: string };

export function Wellbeing({ intro }: { intro: React.ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const control = useRef<AbortController>(null);
  // Decided here on the device, before anything is sent, so help appears even if the AI or the network fails.
  const danger = messages.some((m) => m.role === "user" && mayBeInDanger(m.content));

  async function send(content: string) {
    const sent: Message[] = [...messages, { role: "user", content }];
    setMessages(sent); setBusy(true); setProblem("");
    control.current = new AbortController();
    try {
      const response = await fetch("/api/wellbeing", { method: "POST", signal: control.current.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: sent.slice(-20) }) });
      if (!response.ok) throw new Error(await problemOf(response));
      const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
      let text = "";
      for (let piece = await reader.read(); !piece.done; piece = await reader.read()) {
        text += piece.value;
        setMessages([...sent, { role: "assistant", content: text }]);
      }
      if (!text) throw new Error("No reply came back.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setProblem(`${e instanceof TypeError ? "You seem to be offline." : (e as Error).message} The numbers below always work.`);
    } finally { setBusy(false); }
  }

  return <>
    {messages.length === 0 ? intro : <div className="thread" aria-live="polite" aria-busy={busy}>
      {messages.map((m, i) => m.role === "user" ? <p key={i} className="you">{m.content}</p> : <div key={i} className="reply"><Rich>{m.content}</Rich></div>)}
      {busy && messages.at(-1)?.role === "user" && <p className="doing">Listening…</p>}
      {problem && <p className="notice" role="alert">{problem}</p>}
      {!busy && <Button look="ghost" onClick={() => { setMessages([]); setProblem(""); }}>Clear This Chat</Button>}
    </div>}
    {danger && <Helplines urgent />}
    <Composer placeholder="How are you feeling?" busy={busy} onSend={send} onStop={() => control.current?.abort()} />
    <p className="muted small center">This is an AI, not a counsellor. GuruMitra doesn&apos;t save this chat, but Google&apos;s AI processes what you write.</p>
    {!danger && <Helplines />}
  </>;
}
