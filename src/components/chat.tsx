"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, readable, speak, stopSpeaking } from "@/lib/client";
import { KIND, type Kind } from "@/lib/content";
import { mayBeInDanger } from "@/lib/crisis";
import type { ChatMessage } from "@/server/assistant";
import { Composer } from "./composer";
import { Rich } from "./doc-view";
import { Helplines } from "./help";
import { Art, Button, Icon } from "./ui";

type Part = ChatMessage["parts"][number];

function Made({ id, kind, title }: { id: string; kind: Kind; title: string }) {
  return <Link className="card made" href={`/library/${id}`}><Icon name={KIND[kind].icon} /><span><b>{title}</b><small>{KIND[kind].name}, saved to your library</small></span></Link>;
}

function Removal({ id, title, reason }: { id: string; title: string; reason: string }) {
  const [state, setState] = useState<"ask" | "kept" | "gone">("ask");
  const [problem, setProblem] = useState("");
  const remove = () => api(`/api/documents/${id}`, "DELETE").then(() => setState("gone"), (e: Error) => setProblem(e.message));
  return <div className="confirm"><span>{state === "gone" ? <>Deleted &ldquo;{title}&rdquo;.</> : state === "kept" ? <>Kept &ldquo;{title}&rdquo;.</> : <><b>Delete &ldquo;{title}&rdquo;?</b> {reason}</>}{problem && ` ${problem}`}</span>
    {state === "ask" && <><Button look="outline" onClick={remove}>Delete</Button><Button look="ghost" onClick={() => setState("kept")}>Keep</Button></>}</div>;
}

const DOING: Record<string, [string, string]> = {
  "tool-search_library": ["Looking in your library", "Looked in your library"],
  "tool-read_document": ["Reading your saved work", "Read your saved work"],
  "tool-next_lessons": ["Checking your timetable", "Checked your timetable"],
  "tool-create_lesson": ["Writing the lesson plan", ""],
  "tool-create_worksheet": ["Writing the worksheet", ""],
  "tool-create_board": ["Laying out the board", ""],
};

function Piece({ part, live }: { part: Part; live: boolean }) {
  if (part.type === "text") return <Rich>{part.text}</Rich>;
  if (!part.type.startsWith("tool-") || !("state" in part)) return null;
  if (part.state === "output-available") {
    if (part.type === "tool-create_lesson" || part.type === "tool-create_worksheet" || part.type === "tool-create_board") return <Made {...part.output} />;
    if (part.type === "tool-suggest_delete") return "error" in part.output ? null : <Removal {...part.output} />;
  }
  const label = DOING[part.type];
  if (!label) return null;
  if (part.state === "output-error") return <p className="doing">That step didn&apos;t work.</p>;
  return part.state === "output-available" ? <p className="doing"><Icon name="check" />{label[1]}</p> : live ? <p className="doing">{label[0]}…</p> : null;
}

const textOf = (m: ChatMessage) => m.parts.map((p) => (p.type === "text" ? p.text : "")).join("\n").trim();

export function Chat({ id, initial, starters, student }: { id: string; initial: ChatMessage[]; starters: [string, string][]; student: boolean }) {
  const [speaking, setSpeaking] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, stop, error, regenerate } = useChat<ChatMessage>({
    id, messages: initial, throttle: 60,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      // Only the newest message is sent. The server has the rest.
      prepareSendMessagesRequest: ({ messages: all }) => {
        const last = all.findLast((m) => m.role === "user")!;
        return { body: { id, text: textOf(last), photo: last.parts.find((p) => p.type === "file")?.url } };
      },
    }),
    onFinish: () => { if (!initial.length) window.history.replaceState(null, "", `/assistant/${id}`); },
  });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => { if (messages.length) end.current?.scrollIntoView({ block: "end" }); }, [messages]);
  useEffect(() => stopSpeaking, []);

  const send = (text: string, photo?: string) =>
    void sendMessage({ text, files: photo ? [{ type: "file", mediaType: "image/jpeg", url: photo }] : undefined });
  const listen = (m: ChatMessage) => {
    if (speaking === m.id) { stopSpeaking(); setSpeaking(""); return; }
    setSpeaking(m.id);
    speak(textOf(m), () => setSpeaking("")).catch(() => setSpeaking(""));
  };
  const danger = messages.some((m) => m.role === "user" && mayBeInDanger(textOf(m)));
  const composer = <><Composer placeholder={student ? "Ask about anything you're learning" : "Ask about a lesson, a class or a topic"} busy={busy} onSend={send} onStop={stop} photos />
    <p className="muted small center">{student ? "Check important facts with your teacher. The tutor can make mistakes." : "Check facts before you teach them. The assistant can make mistakes."}</p></>;

  if (!messages.length) return <>
    <section className="hello"><Art name="welcome" /><h1>{student ? "What are you learning?" : "What are you teaching next?"}</h1></section>{composer}
    <div className="starters">{starters.map(([icon, text]) => <button key={text} type="button" onClick={() => send(text)}><Icon name={icon} />{text}</button>)}</div></>;

  return <>
    <div className="thread" aria-live="polite" aria-busy={busy}>{messages.map((m, i) => m.role === "user"
      ? <div key={m.id} className="you">{textOf(m)}{m.parts.map((p, j) => p.type === "file" &&
        // eslint-disable-next-line @next/next/no-img-element -- the person's own photo, held in memory
        <img key={j} src={p.url} alt="Your photo" />)}</div>
      : <div key={m.id} className="reply">{m.parts.map((p, j) => <Piece key={j} part={p} live={busy && i === messages.length - 1} />)}
        {!(busy && i === messages.length - 1) && textOf(m) && <button type="button" className="listen" onClick={() => listen(m)}><Icon name={speaking === m.id ? "stop" : "speaker-high"} />{speaking === m.id ? "Stop" : "Listen"}</button>}</div>)}
      {status === "submitted" && <p className="doing">Thinking…</p>}
      {error && <div className="notice" role="alert"><span>{readable(error)}</span><Button look="outline" onClick={() => regenerate()}>Try Again</Button></div>}
      {danger && <Helplines urgent />}
      <div ref={end} /></div>{composer}</>;
}
