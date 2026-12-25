"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, speak, stopSpeaking } from "@/lib/client";
import { KIND, type Content, type Kind } from "@/lib/content";
import { DocView, spoken } from "./doc-view";
import { Button, Icon } from "./ui";

const NEXT: Partial<Record<Kind, [string, string][]>> = {
  lesson: [["/worksheets?from=", "Make a Worksheet"]],
  worksheet: [["/mark?key=", "Mark Work"]],
  notes: [["/worksheets?from=", "Make a Worksheet"], ["/simplify?from=", "Simplify"]],
};

export function SavedDoc({ id, kind, initial, teacher, main }: { id: string; kind: Kind; initial: Content; teacher: boolean; main?: boolean }) {
  const router = useRouter();
  const [content, setContent] = useState(initial);
  const [draft, setDraft] = useState<Content | null>(null);
  const [answers, setAnswers] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const confirm = useRef<HTMLDialogElement>(null);
  useEffect(() => stopSpeaking, []);

  const attempt = async (work: () => Promise<unknown>) => {
    setProblem("");
    setBusy(true);
    try { await work(); } catch (e) { setProblem((e as Error).message); } finally { setBusy(false); }
  };
  const edit = (path: (string | number)[], value: unknown) => setDraft((now) => {
    const copy = structuredClone(now ?? content);
    let place = copy as unknown as Record<string | number, unknown>;
    for (const step of path.slice(0, -1)) place = place[step] as typeof place;
    place[path.at(-1)!] = value;
    return copy;
  });
  const save = () => attempt(async () => {
    await api(`/api/documents/${id}`, "PATCH", { content: draft });
    setContent(draft!);
    setDraft(null);
    setStatus("Changes saved");
  });
  const listen = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    setSpeaking(true);
    speak(spoken(kind, content), () => setSpeaking(false)).catch((e: Error) => { setSpeaking(false); setProblem(e.message); });
  };
  const next = NEXT[kind];

  return <div className="card sheet">
    <div className="sheet-bar">
      <span className="saved" role="status">{!draft && <><Icon name="check" />{status || "Saved to library"}</>}</span>
      <div className="actions">{draft
        ? <><Button look="ghost" onClick={() => setDraft(null)}>Discard Changes</Button><Button onClick={save} disabled={busy}>Save Changes</Button></>
        : <>
          {kind !== "timetable" && <Button look="ghost" icon="pencil-simple" onClick={() => setDraft(structuredClone(content))}>Edit</Button>}
          {kind === "worksheet" && <Button look="ghost" icon="eye" aria-pressed={answers} onClick={() => setAnswers(!answers)}>{answers ? "Hide Answers" : "Show Answers"}</Button>}
          {kind !== "timetable" && <Button look="ghost" icon={speaking ? "stop" : "speaker-high"} onClick={listen}>{speaking ? "Stop" : "Listen"}</Button>}
          <Button look="ghost" icon="trash" onClick={() => confirm.current?.showModal()}>Delete</Button>
          <Button look="soft" icon="printer" onClick={() => window.print()}>Print</Button>
        </>}</div>
    </div>
    {problem && <p role="alert" className="notice">{problem}</p>}
    <DocView kind={kind} content={draft ?? content} edit={draft ? edit : undefined} answers={answers} main={main} />
    {next && !draft && (teacher || kind !== "worksheet") && <p className="next-step actions">{next.map(([href, name]) => <Link key={href} href={href + id} className="btn outline">{name}</Link>)}</p>}
    <dialog ref={confirm} aria-labelledby="delete-title">
      <h2 id="delete-title">Delete &ldquo;{content.title}&rdquo;?</h2><p>This can&apos;t be undone.</p>
      <div className="actions"><Button look="outline" onClick={() => confirm.current?.close()}>Keep It</Button>
        <Button disabled={busy} onClick={() => attempt(async () => { await api(`/api/documents/${id}`, "DELETE"); confirm.current?.close(); router.push("/library"); router.refresh(); })}>Delete {KIND[kind].name}</Button></div>
    </dialog>
  </div>;
}
