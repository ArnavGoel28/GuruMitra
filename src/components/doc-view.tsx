"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { RESULTS, total, type Content, type Kind } from "@/lib/content";
import { TimetableGrid } from "./timetable-grid";

/** Markdown from the AI or the person. Raw HTML is dropped, and images are never loaded because an address can leak data. */
export const Rich = ({ children }: { children: string }) => (
  <div className="rich"><Markdown remarkPlugins={[remarkGfm]} disallowedElements={["img"]} components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer noopener nofollow">{children}</a> }}>{children}</Markdown></div>
);

type Edit = ((path: (string | number)[], value: unknown) => void) | undefined;
type View<K extends Kind> = { content: Content<K>; edit: Edit; answers?: boolean };

/** Plain text that turns into a text box while the document is being edited. */
function Text({ edit, path, value, label }: { edit: Edit; path: (string | number)[]; value: string | number; label: string }) {
  if (!edit) return <>{value}</>;
  return typeof value === "number"
    ? <input className="edit-number" type="number" min={0} step="0.5" aria-label={label} value={value} onChange={(e) => edit(path, Number(e.target.value))} />
    : <textarea className="edit" rows={1} aria-label={label} value={value} onChange={(e) => edit(path, e.target.value)} />;
}

const Lines = ({ edit, name, items, label }: { edit: Edit; name: string; items: string[]; label: string }) =>
  <ul className="bullets">{items.map((item, i) => <li key={i}><Text edit={edit} path={[name, i]} value={item} label={`${label} ${i + 1}`} /></li>)}</ul>;

function Lesson({ content: c, edit }: View<"lesson">) {
  return <>
    {(c.summary || edit) && <p className="lead"><Text edit={edit} path={["summary"]} value={c.summary} label="Summary" /></p>}
    <div className="columns">
      {c.objectives.length > 0 && <section><h3>Students will</h3><Lines edit={edit} name="objectives" items={c.objectives} label="Objective" /></section>}
      {c.materials.length > 0 && <section><h3>You need</h3><Lines edit={edit} name="materials" items={c.materials} label="Material" /></section>}
    </div>
    <ol className="steps">{c.steps.map((s, i) => <li key={i}>
      <span className="minutes"><Text edit={edit} path={["steps", i, "minutes"]} value={s.minutes} label={`Minutes for step ${i + 1}`} /> min</span>
      <div><h3><Text edit={edit} path={["steps", i, "title"]} value={s.title} label={`Step ${i + 1}`} /></h3>
        {(s.teacher || edit) && <p><b>You:</b> <Text edit={edit} path={["steps", i, "teacher"]} value={s.teacher} label={`What you do in step ${i + 1}`} /></p>}
        {(s.students || edit) && <p><b>Students:</b> <Text edit={edit} path={["steps", i, "students"]} value={s.students} label={`What students do in step ${i + 1}`} /></p>}</div>
    </li>)}</ol>
    {c.check.length > 0 && <section><h3>Check they understood</h3><Lines edit={edit} name="check" items={c.check} label="Question" /></section>}
    {(c.support || edit) && <section><h3>Help and stretch</h3><p><Text edit={edit} path={["support"]} value={c.support} label="Help and stretch" /></p></section>}
    {(c.homework || edit) && <section><h3>Homework</h3><p><Text edit={edit} path={["homework"]} value={c.homework} label="Homework" /></p></section>}
  </>;
}

function Worksheet({ content: c, edit, answers }: View<"worksheet">) {
  return <>
    <p className="blanks">Name <i /> Roll no. <i /></p>
    {(c.instructions || edit) && <p className="muted"><Text edit={edit} path={["instructions"]} value={c.instructions} label="Instructions" /></p>}
    <ol className="questions">{c.questions.map((q, i) => <li key={i}>
      <p><Text edit={edit} path={["questions", i, "question"]} value={q.question} label={`Question ${i + 1}`} /></p>
      {q.options.length > 0 && <ul>{q.options.map((o, j) => <li key={j}><Text edit={edit} path={["questions", i, "options", j]} value={o} label={`Option ${j + 1} of question ${i + 1}`} /></li>)}</ul>}
      {(answers || edit) && <p className="answer"><b>Answer:</b> <Text edit={edit} path={["questions", i, "answer"]} value={q.answer} label={`Answer ${i + 1}`} /></p>}
      <span className="mark"><Text edit={edit} path={["questions", i, "marks"]} value={q.marks} label={`Marks for question ${i + 1}`} /> {q.marks === 1 ? "mark" : "marks"}</span>
    </li>)}</ol>
  </>;
}

function Board({ content: c, edit }: View<"board">) {
  return <div className="chalkboard"><h3><Text edit={edit} path={["title"]} value={c.title} label="Board title" /></h3>
    <div className="panels">{c.panels.map((p, i) => <section key={i} className={p.layout}>
      <h4><Text edit={edit} path={["panels", i, "heading"]} value={p.heading} label={`Panel ${i + 1} heading`} /></h4>
      {p.layout === "table"
        ? <table><thead><tr>{p.columns.map((h, j) => <th key={j} scope="col"><Text edit={edit} path={["panels", i, "columns", j]} value={h} label={`Column ${j + 1}`} /></th>)}</tr></thead>
          <tbody>{p.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}><Text edit={edit} path={["panels", i, "rows", j, k]} value={cell} label={`Row ${j + 1}, column ${k + 1}`} /></td>)}</tr>)}</tbody></table>
        : <ol>{p.items.map((item, j) => <li key={j}><Text edit={edit} path={["panels", i, "items", j]} value={item} label={`Line ${j + 1}`} /></li>)}</ol>}
    </section>)}</div></div>;
}

function Simple({ content: c, edit }: View<"simple">) {
  return <>
    {edit ? <Text edit={edit} path={["text"]} value={c.text} label="Text" /> : <Rich>{c.text}</Rich>}
    {c.words.length > 0 && <section><h3>Words to know</h3><dl className="words">{c.words.map((w, i) => <div key={i}>
      <dt><Text edit={edit} path={["words", i, "word"]} value={w.word} label={`Word ${i + 1}`} /></dt><dd><Text edit={edit} path={["words", i, "meaning"]} value={w.meaning} label={`Meaning ${i + 1}`} /></dd></div>)}</dl></section>}
  </>;
}

const RESULT = { correct: "Correct", partly: "Partly right", wrong: "Not yet", unreadable: "Can't read" };

function Marking({ content: c, edit }: View<"marking">) {
  const unread = c.items.filter((i) => i.result === "unreadable").length;
  return <>
    <p className="score"><strong>{total(c.items)}</strong> out of {total(c.items, "outOf")}{(c.student || edit) && <> · <Text edit={edit} path={["student"]} value={c.student} label="Student" /></>}</p>
    {unread > 0 && !edit && <p className="notice">{unread === 1 ? "One answer" : `${unread} answers`} couldn&apos;t be read and got 0 marks. Check the page and press Edit to change them.</p>}
    <ol className="questions marked">{c.items.map((item, i) => <li key={i}>
      <p>{item.question}</p>
      <p className="muted">Wrote: {item.answer || "nothing"}{item.result !== "correct" && item.expected && <> · Expected: {item.expected}</>}</p>
      {(item.note || edit) && <p><Text edit={edit} path={["items", i, "note"]} value={item.note} label={`Note on question ${i + 1}`} /></p>}
      <span className="mark">
        {edit ? <select aria-label={`Result of question ${i + 1}`} value={item.result} onChange={(e) => edit(["items", i, "result"], e.target.value)}>{RESULTS.map((r) => <option key={r} value={r}>{RESULT[r]}</option>)}</select>
          : <em className={item.result}>{RESULT[item.result] ?? "Checking"}</em>}
        <Text edit={edit} path={["items", i, "marks"]} value={item.marks} label={`Marks for question ${i + 1}`} /> / {item.outOf}</span>
    </li>)}</ol>
    {(c.feedback || edit) && <section><h3>For the student</h3><p><Text edit={edit} path={["feedback"]} value={c.feedback} label="Feedback" /></p></section>}
  </>;
}

const Notes = ({ content: c, edit }: View<"notes">) => edit ? <Text edit={edit} path={["text"]} value={c.text} label="Notes" /> : <Rich>{c.text}</Rich>;

const VIEWS = {
  lesson: Lesson, worksheet: Worksheet, board: Board, simple: Simple, marking: Marking, notes: Notes,
  timetable: ({ content }: View<"timetable">) => <TimetableGrid content={content} />,
} as unknown as Record<Kind, (props: { content: Content; edit: Edit; answers?: boolean }) => React.ReactNode>;

export function DocView({ kind, content, edit, answers, main }: { kind: Kind; content: Content; edit?: Edit; answers?: boolean; main?: boolean }) {
  const Heading = main ? "h1" : "h2";
  const View = VIEWS[kind];
  return <article className={`doc ${kind}`}>
    <Heading className={kind === "board" ? "hidden" : ""}><Text edit={kind === "board" ? undefined : edit} path={["title"]} value={content.title} label="Title" /></Heading>
    <View content={content} edit={edit} answers={answers} />
  </article>;
}

/** Everything worth reading aloud. */
export function spoken(kind: Kind, content: Content) {
  const words: string[] = [];
  const walk = (v: unknown, key = "") => {
    if (typeof v === "string" && v && !["layout", "result", ...(kind === "worksheet" ? ["answer"] : [])].includes(key)) words.push(v);
    else if (v && typeof v === "object") for (const [k, child] of Object.entries(v)) walk(child, Array.isArray(v) ? key : k);
  };
  walk(content);
  return words.join(". ");
}
