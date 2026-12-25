"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Slot } from "@/lib/day";
import { DAYS } from "@/lib/timetable";
import { Button, Icon } from "./ui";

type Row = Omit<Slot, "id">;

export function WeekEditor({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [day, setDay] = useState(initial[0]?.weekday ?? 1);
  const [rows, setRows] = useState(initial);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (row: Row, value: Partial<Row>) => setRows(rows.map((r) => (r === row ? { ...r, ...value } : r)));
  const today = rows.filter((r) => r.weekday === day);
  const last = today.at(-1);
  const later = last ? `${String(Math.min(23, Number(last.start.slice(0, 2)) + 1)).padStart(2, "0")}${last.start.slice(2)}` : "09:00";

  async function save() {
    setBusy(true); setProblem("");
    try {
      await api("/api/week", "PUT", { slots: rows.map((r) => ({ ...r, className: r.className.trim(), subject: r.subject.trim() })) });
      router.push("/home"); router.refresh();
    } catch (e) { setProblem((e as Error).message); setBusy(false); }
  }

  return <form className="card form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
    <div className="segments" role="group" aria-label="Day">{DAYS.map((d, i) =>
      <button key={d} type="button" aria-pressed={day === i + 1} onClick={() => setDay(i + 1)}>{d.slice(0, 3)}</button>)}</div>
    {today.length === 0 && <p className="muted">No lessons on {DAYS[day - 1]}.</p>}
    {today.map((row, i) => <div key={i} className="row">
      <label>Starts<input type="time" required value={row.start} onChange={(e) => change(row, { start: e.target.value })} /></label>
      <label>Class<input required maxLength={60} placeholder="Class 5" value={row.className} onChange={(e) => change(row, { className: e.target.value })} /></label>
      <label>Subject<input required maxLength={60} placeholder="Maths" value={row.subject} onChange={(e) => change(row, { subject: e.target.value })} /></label>
      <button type="button" className="round" aria-label={`Remove lesson at ${row.start}`} onClick={() => setRows(rows.filter((r) => r !== row))}><Icon name="x" /></button></div>)}
    <Button look="outline" icon="plus" onClick={() => setRows([...rows, { weekday: day, start: later, className: last?.className ?? "", subject: "" }])}>Add a Lesson</Button>
    {problem && <p role="alert" className="notice">{problem}</p>}
    <Button type="submit" look="large" disabled={busy}>Save My Week</Button>
  </form>;
}
