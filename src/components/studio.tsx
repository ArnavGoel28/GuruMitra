"use client";

import { useObject } from "@ai-sdk/react";
import { useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { readable } from "@/lib/client";
import { complete } from "@/lib/complete";
import { CONTENT, type Content, type Tool } from "@/lib/content";
import { DocView } from "./doc-view";
import { SavedDoc } from "./saved-doc";
import { Art, Button } from "./ui";

const LISTS = ["work", "key", "photos"];
const MAKING: Record<Tool, string> = {
  lesson: "Planning your lesson", worksheet: "Writing your questions", board: "Laying out the board",
  simple: "Finding simpler words", marking: "Reading the answers", notes: "Reading the photo",
};

/** The shared layout of every tool: a form on one side, the result being written on the other. */
export function Studio({ tool, action, children, idle, teacher }: { tool: Tool; action: string; children: ReactNode; idle: string; teacher: boolean }) {
  const [id, setId] = useState("");
  const [saved, setSaved] = useState<Content | null>(null);
  const [problem, setProblem] = useState("");
  const schema = CONTENT[tool] as unknown as z.ZodType<Content>;
  const { object, submit, isLoading, stop } = useObject({
    api: `/api/studio/${tool}`, schema,
    onFinish: ({ object: result }) => (result ? setSaved(result) : setProblem("That didn't finish. Try again.")),
    onError: (error) => setProblem(readable(error)),
  });

  function make(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = Object.fromEntries([...new Set(form.keys())].map((k) => [k, LISTS.includes(k) ? form.getAll(k) : form.get(k)]).filter(([, v]) => v !== ""));
    const next = crypto.randomUUID();
    setId(next); setSaved(null); setProblem("");
    submit({ id: next, input });
    if (matchMedia("(max-width: 64rem)").matches) document.getElementById("result")?.scrollIntoView({ behavior: "smooth" });
  }
  const partial = isLoading && !!object && Object.values(object).some((v) => (typeof v === "string" ? v : Array.isArray(v) && v.length));

  return <div className="split">
    <form className="card form" onSubmit={make}>{children}
      {isLoading ? <Button look="outline large wide" icon="stop" onClick={() => { stop(); setProblem("Stopped. Nothing was saved."); }}>Stop</Button>
        : <Button type="submit" look="large wide">{action}</Button>}</form>
    <div id="result" aria-busy={isLoading}>
      {saved ? <SavedDoc key={id} id={id} kind={tool} initial={saved} teacher={teacher} />
        : partial ? <div className="card sheet"><p className="writing" role="status">{MAKING[tool]}…</p><DocView kind={tool} content={complete(schema, object)} answers={false} /></div>
          : isLoading ? <div className="card sheet making" role="status"><Art name="lesson" /><h2>{MAKING[tool]}</h2><p className="muted">This usually takes under a minute.</p></div>
            : <div className="card sheet making">{problem ? <><h2>That didn&apos;t work</h2><p role="alert">{problem}</p></> : <><Art name="question" /><p className="muted">{idle}</p></>}</div>}
    </div>
  </div>;
}
