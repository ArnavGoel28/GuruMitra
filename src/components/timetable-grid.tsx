"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Content } from "@/lib/content";
import { DAYS } from "@/lib/timetable";
import { Button } from "./ui";

/** The week for one class, teacher or room. */
export function TimetableGrid({ content: { setup, lessons } }: { content: Content<"timetable"> }) {
  const router = useRouter();
  const [view, setView] = useState(() => `className:${setup.classes[0]?.name}`);
  const [problem, setProblem] = useState("");
  const by = view.slice(0, view.indexOf(":")) as "className" | "teacher" | "room";
  const who = view.slice(view.indexOf(":") + 1);
  const shown = lessons.filter((l) => l[by] === who);
  const group = (label: string, key: string, names: { name: string }[]) =>
    <optgroup label={label}>{names.map((n) => <option key={n.name} value={`${key}:${n.name}`}>{n.name}</option>)}</optgroup>;

  async function useAsWeek() {
    try {
      await api("/api/week", "PUT", { slots: shown.map((l) => ({ weekday: l.day, start: setup.periods[l.period]!.start, className: l.className, subject: l.subject })) });
      router.push("/home");
    } catch (e) { setProblem((e as Error).message); }
  }

  return <>
    <div className="grid-tools"><label>Show<select value={view} onChange={(e) => setView(e.target.value)}>
      {group("Classes", "className", setup.classes)}{group("Teachers", "teacher", setup.teachers)}{group("Rooms", "room", setup.rooms)}</select></label>
      {by === "teacher" && <Button look="outline" onClick={useAsWeek}>Use as My Week</Button>}</div>
    {problem && <p role="alert" className="notice">{problem}</p>}
    <p className="print-only">{who}</p>
    <div className="week" tabIndex={0} role="region" aria-label={`${who}, whole week`}><table>
      <thead><tr><th scope="col">Time</th>{setup.days.map((d) => <th key={d} scope="col">{DAYS[d - 1]!.slice(0, 3)}</th>)}</tr></thead>
      <tbody>{setup.periods.map((p, i) => <tr key={i}><th scope="row">{p.start}</th>{setup.days.map((d) => {
        const l = shown.find((x) => x.day === d && x.period === i);
        return <td key={d}>{l && <><b>{l.subject}</b><span>{[by !== "className" && l.className, by !== "teacher" && l.teacher, by !== "room" && l.room].filter(Boolean).join(", ")}</span></>}</td>;
      })}</tr>)}</tbody></table></div>
  </>;
}
