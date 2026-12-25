"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { clashes, DAYS, SAMPLE, setup as schema, solve, type Placed, type Setup } from "@/lib/timetable";
import { TimetableGrid } from "./timetable-grid";
import { Art, Button, Icon } from "./ui";

const number = (value: string) => Number(value) || 0;
const names = (value: string) => value.split(",").map((s) => s.trim()).filter(Boolean);

export function TimetableMaker() {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup>(SAMPLE);
  const [lessons, setLessons] = useState<Placed[] | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [wish, setWish] = useState("");
  const [wishNote, setWishNote] = useState("");
  const [busy, setBusy] = useState("");

  const set = <K extends keyof Setup>(key: K, value: Setup[K]) => { setSetup({ ...setup, [key]: value }); setLessons(null); setProblems([]); };
  const change = <K extends "classes" | "teachers" | "rooms" | "periods">(key: K, i: number, value: Partial<Setup[K][number]>) =>
    set(key, (setup[key] as object[]).map((x, j) => (i === j ? { ...x, ...value } : x)) as Setup[K]);
  const remove = (key: "classes" | "teachers" | "rooms" | "periods", i: number) => set(key, (setup[key] as object[]).filter((_, j) => j !== i) as never);
  const Remove = (key: "classes" | "teachers" | "rooms" | "periods", i: number, what: string) =>
    <button type="button" className="round" aria-label={`Remove ${what || "this row"}`} onClick={() => remove(key, i)}><Icon name="x" /></button>;
  const Days = (value: number[], onChange: (days: number[]) => void, label: string) => <div className="days" role="group" aria-label={label}>{DAYS.map((d, i) =>
    <button key={d} type="button" aria-pressed={value.includes(i + 1)} onClick={() => onChange(value.includes(i + 1) ? value.filter((x) => x !== i + 1) : [...value, i + 1].sort())}>{d.slice(0, 3)}</button>)}</div>;

  function make() {
    const parsed = schema.safeParse(setup);
    if (!parsed.success) {
      const { path, message } = parsed.error.issues[0]!;
      const where = typeof path[1] === "number" ? `${String(path[0])} row ${path[1] + 1}` : String(path[0]);
      setProblems([`Check ${where}: ${message}.`]); setLessons(null);
      return;
    }
    setBusy("make"); setProblems([]); setLessons(null);
    // Let the page draw before the search starts, because it can take up to three seconds.
    setTimeout(() => {
      const result = solve(parsed.data);
      const found = "problems" in result ? result.problems : clashes(parsed.data, result.lessons);
      if (found.length || "problems" in result) setProblems(found); else { setSetup(parsed.data); setLessons(result.lessons); }
      setBusy("");
      document.getElementById("result")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }
  async function applyWish() {
    setBusy("wish"); setWishNote("");
    try {
      const result = await api<{ teachers: Setup["teachers"]; changed: string[]; notPossible: string }>("/api/wishes", "POST", { wish, teachers: setup.teachers });
      set("teachers", result.teachers);
      setWishNote([result.changed.length ? `Changed ${result.changed.join(" and ")}. Check the settings above.` : "Nothing needed to change.", result.notPossible].filter(Boolean).join(" "));
    } catch (e) { setWishNote((e as Error).message); }
    setBusy("");
  }
  async function save() {
    setBusy("save");
    const id = crypto.randomUUID();
    try {
      await api("/api/documents", "POST", { id, kind: "timetable", content: { title: `Timetable for ${setup.classes.map((c) => c.name).join(", ")}`, setup, lessons } });
      router.push(`/library/${id}`);
    } catch (e) { setProblems([(e as Error).message]); setBusy(""); }
  }

  return <>
    <div className="card form rules">
      <fieldset><legend>School days</legend>{Days(setup.days, (days) => set("days", days), "School days")}</fieldset>
      <fieldset><legend>Periods</legend><p className="muted small">Leave gaps for lunch and breaks.</p><div className="periods">{setup.periods.map((p, i) => <div key={i} className="row">
        <label>From<input type="time" value={p.start} onChange={(e) => change("periods", i, { start: e.target.value })} /></label>
        <label>To<input type="time" value={p.end} onChange={(e) => change("periods", i, { end: e.target.value })} /></label>{Remove("periods", i, `period ${i + 1}`)}</div>)}</div>
        <Button look="ghost" icon="plus" onClick={() => set("periods", [...setup.periods, { start: setup.periods.at(-1)?.end ?? "09:00", end: "" }])}>Add a Period</Button></fieldset>

      <fieldset><legend>Classes and what they study</legend>{setup.classes.map((c, i) => <div key={i} className="block">
        <div className="row"><label>Class<input value={c.name} onChange={(e) => change("classes", i, { name: e.target.value })} /></label>
          <label>Students<input type="number" min={1} value={c.students || ""} onChange={(e) => change("classes", i, { students: number(e.target.value) })} /></label>{Remove("classes", i, c.name)}</div>
        <ul className="subjects">{c.subjects.map((s, j) => {
          const edit = (value: Partial<typeof s>) => change("classes", i, { subjects: c.subjects.map((x, k) => (k === j ? { ...x, ...value } : x)) });
          return <li key={j}><input aria-label={`Subject ${j + 1} for ${c.name}`} value={s.name} onChange={(e) => edit({ name: e.target.value })} />
            <input type="number" min={1} aria-label={`${s.name} lessons a week for ${c.name}`} value={s.perWeek || ""} onChange={(e) => edit({ perWeek: number(e.target.value) })} /><span className="muted small">a week</span>
            <label className="tick"><input type="checkbox" checked={s.lab} onChange={(e) => edit({ lab: e.target.checked })} />Lab</label>
            <button type="button" className="round" aria-label={`Remove ${s.name} from ${c.name}`} onClick={() => change("classes", i, { subjects: c.subjects.filter((_, k) => k !== j) })}><Icon name="x" /></button></li>;
        })}</ul>
        <Button look="ghost" icon="plus" onClick={() => change("classes", i, { subjects: [...c.subjects, { name: "", perWeek: 3, lab: false }] })}>Add a Subject</Button></div>)}
        <Button look="outline" icon="plus" onClick={() => set("classes", [...setup.classes, { name: "", students: 30, subjects: [{ name: "", perWeek: 5, lab: false }] }])}>Add a Class</Button></fieldset>

      <fieldset><legend>Teachers</legend>{setup.teachers.map((t, i) => <div key={i} className="block">
        <div className="row"><label>Name<input value={t.name} onChange={(e) => change("teachers", i, { name: e.target.value })} /></label>
          <label>Subjects<input key={t.subjects.join()} defaultValue={t.subjects.join(", ")} onBlur={(e) => change("teachers", i, { subjects: names(e.target.value) })} /></label>{Remove("teachers", i, t.name)}</div>
        <div className="row"><label>From<input type="time" value={t.from} onChange={(e) => change("teachers", i, { from: e.target.value })} /></label>
          <label>To<input type="time" value={t.to} onChange={(e) => change("teachers", i, { to: e.target.value })} /></label>
          <label>Most a week<input type="number" min={1} value={t.maxPerWeek || ""} onChange={(e) => change("teachers", i, { maxPerWeek: number(e.target.value) })} /></label></div>
        {Days(t.days, (days) => change("teachers", i, { days }), `Days ${t.name} works`)}</div>)}
        <Button look="outline" icon="plus" onClick={() => set("teachers", [...setup.teachers, { name: "", subjects: [], days: [1, 2, 3, 4, 5], from: "09:00", to: "16:00", maxPerWeek: 20 }])}>Add a Teacher</Button>
        <label>Ask in your own words<textarea rows={2} maxLength={600} value={wish} onChange={(e) => setWish(e.target.value)} placeholder="For example, Mr Rao can only teach before 13:00" /></label>
        <Button look="soft" disabled={!wish.trim() || !!busy} onClick={applyWish}>{busy === "wish" ? "Changing Settings" : "Change Teacher Settings"}</Button>
        {wishNote && <p role="status" className="muted small">{wishNote}</p>}</fieldset>

      <fieldset><legend>Rooms</legend>{setup.rooms.map((r, i) => <div key={i} className="row"><label>Room<input value={r.name} onChange={(e) => change("rooms", i, { name: e.target.value })} /></label>
        <label>Holds<input type="number" min={1} value={r.capacity || ""} onChange={(e) => change("rooms", i, { capacity: number(e.target.value) })} /></label>
        <label className="tick"><input type="checkbox" checked={r.lab} onChange={(e) => change("rooms", i, { lab: e.target.checked })} />Lab</label>{Remove("rooms", i, r.name)}</div>)}
        <Button look="outline" icon="plus" onClick={() => set("rooms", [...setup.rooms, { name: "", capacity: 30, lab: false }])}>Add a Room</Button></fieldset>
      <Button look="large" disabled={!!busy} onClick={make}>{busy === "make" ? "Fitting Lessons Together" : "Make Timetable"}</Button>
    </div>
    <div id="result" aria-live="polite">
      {problems.length > 0 && <div className="notice"><div><b>This can&apos;t work yet</b><ul className="bullets">{problems.map((p) => <li key={p}>{p}</li>)}</ul></div></div>}
      {lessons && <><section className="verdict"><Art name="bell" /><div><h2>No clashes</h2><p>All {lessons.length} lessons fit, with every teacher, room and hour checked.</p></div><Button onClick={save} disabled={!!busy}>Save Timetable</Button></section>
        <div className="card sheet"><TimetableGrid key={lessons.length} content={{ title: "", setup, lessons }} /></div></>}
    </div>
  </>;
}
