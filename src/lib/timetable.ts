import { z } from "zod";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const name = z.string().trim().min(1, "needs a name").max(60);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "needs a time such as 09:00");
const whole = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

export const setup = z.object({
  days: z.array(whole(1, 6)).min(1, "pick at least one day"),
  periods: z.array(z.object({ start: time, end: time })).min(1).max(12),
  classes: z.array(z.object({
    name, students: whole(1, 200),
    subjects: z.array(z.object({ name, perWeek: whole(1, 20), lab: z.boolean() })).min(1),
  })).min(1).max(20),
  teachers: z.array(z.object({
    name, subjects: z.array(name).min(1), days: z.array(whole(1, 6)).min(1), from: time, to: time, maxPerWeek: whole(1, 60),
  })).min(1).max(40),
  rooms: z.array(z.object({ name, capacity: whole(1, 500), lab: z.boolean() })).min(1).max(40),
});
export type Setup = z.infer<typeof setup>;

const placed = z.object({ day: whole(1, 6), period: whole(0, 11), className: name, subject: name, teacher: name, room: name });
export type Placed = z.infer<typeof placed>;
export const timetable = z.object({ title: z.string(), setup, lessons: z.array(placed) });

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const teaches = (teacher: Setup["teachers"][number], subject: string) => teacher.subjects.some((s) => same(s, subject));
const free = (setup: Setup, teacher: Setup["teachers"][number], day: number, period: number) => {
  const { start, end } = setup.periods[period]!;
  return teacher.days.includes(day) && teacher.from <= start && teacher.to >= end;
};
const openPeriods = (setup: Setup, teacher: Setup["teachers"][number]) =>
  setup.days.reduce((n, day) => n + setup.periods.filter((_, p) => free(setup, teacher, day, p)).length, 0);

/** Requirements that can never be met, worded for the person who entered them. */
export function impossible(setup: Setup): string[] {
  const problems: string[] = [];
  const duplicates = (kind: string, names: string[]) =>
    names.filter((n, i) => names.findIndex((m) => same(n, m)) !== i).forEach((n) => problems.push(`Two ${kind} are called ${n}.`));
  duplicates("classes", setup.classes.map((c) => c.name));
  duplicates("teachers", setup.teachers.map((t) => t.name));
  duplicates("rooms", setup.rooms.map((r) => r.name));
  setup.periods.forEach((p, i) => {
    if (p.start >= p.end) problems.push(`The period starting at ${p.start} ends before it starts.`);
    if (setup.periods.some((q, j) => j > i && p.start < q.end && q.start < p.end)) problems.push(`The period starting at ${p.start} overlaps another.`);
  });

  const slots = setup.days.length * setup.periods.length;
  for (const group of setup.classes) {
    duplicates(`${group.name} subjects`, group.subjects.map((s) => s.name));
    const lessons = group.subjects.reduce((n, s) => n + s.perWeek, 0);
    if (lessons > slots) problems.push(`${group.name} needs ${lessons} lessons, but the week has ${slots} periods.`);
    for (const subject of group.subjects) {
      if (!setup.teachers.some((t) => teaches(t, subject.name))) problems.push(`Nobody teaches ${subject.name}, which ${group.name} needs.`);
      if (!setup.rooms.some((r) => r.capacity >= group.students && (!subject.lab || r.lab)))
        problems.push(`No ${subject.lab ? "lab" : "room"} holds ${group.name}'s ${group.students} students for ${subject.name}.`);
    }
  }
  for (const teacher of setup.teachers) {
    const only = setup.classes.flatMap((c) => c.subjects).filter((s) => {
      const able = setup.teachers.filter((t) => teaches(t, s.name));
      return able.length === 1 && able[0] === teacher;
    }).reduce((n, s) => n + s.perWeek, 0);
    const can = Math.min(teacher.maxPerWeek, openPeriods(setup, teacher));
    if (only > can) problems.push(`${teacher.name} is the only teacher for ${only} lessons a week but can teach ${can}.`);
  }
  return problems;
}

/** Checks a finished timetable against every rule, separately from how it was made. */
export function clashes(setup: Setup, lessons: Placed[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const load = new Map<string, number>();
  for (const l of lessons) {
    const when = `${DAYS[l.day - 1]} ${setup.periods[l.period]?.start}`;
    const group = setup.classes.find((c) => c.name === l.className);
    const subject = group?.subjects.find((s) => s.name === l.subject);
    const teacher = setup.teachers.find((t) => t.name === l.teacher);
    const room = setup.rooms.find((r) => r.name === l.room);
    if (!group || !subject || !teacher || !room || !setup.periods[l.period] || !setup.days.includes(l.day)) {
      problems.push(`${when}: this lesson doesn't match the setup.`);
      continue;
    }
    for (const who of [`c${l.className}`, `t${l.teacher}`, `r${l.room}`]) {
      const key = `${l.day}/${l.period}/${who}`;
      if (seen.has(key)) problems.push(`${when}: ${who.slice(1)} is booked twice.`);
      seen.add(key);
    }
    if (!teaches(teacher, l.subject)) problems.push(`${when}: ${l.teacher} doesn't teach ${l.subject}.`);
    if (!free(setup, teacher, l.day, l.period)) problems.push(`${when}: ${l.teacher} isn't available.`);
    if (room.capacity < group.students) problems.push(`${when}: ${l.room} is too small for ${l.className}.`);
    if (subject.lab && !room.lab) problems.push(`${when}: ${l.subject} needs a lab.`);
    load.set(l.teacher, (load.get(l.teacher) ?? 0) + 1);
  }
  for (const t of setup.teachers) if ((load.get(t.name) ?? 0) > t.maxPerWeek) problems.push(`${t.name} has more than ${t.maxPerWeek} lessons.`);
  for (const c of setup.classes) for (const s of c.subjects) {
    const got = lessons.filter((l) => l.className === c.name && l.subject === s.name).length;
    if (got !== s.perWeek) problems.push(`${c.name} has ${got} of ${s.perWeek} ${s.name} lessons.`);
  }
  return problems;
}

type Need = { className: string; subject: string; perWeek: number; teachers: number[]; rooms: number[] };

// Small seeded generator, so the same setup always gives the same timetable.
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Backtracking search that always places the lesson with the fewest remaining options first. */
export function solve(setup: Setup, budgetMs = 2500): { lessons: Placed[] } | { problems: string[] } {
  const known = impossible(setup);
  if (known.length) return { problems: known };

  const needs: Need[] = setup.classes.flatMap((c) => c.subjects.map((s) => ({
    className: c.name, subject: s.name, perWeek: s.perWeek,
    teachers: setup.teachers.flatMap((t, i) => (teaches(t, s.name) ? [i] : [])),
    // Smallest suitable room first, and labs only for lessons that need one if there is a choice.
    rooms: setup.rooms.map((r, i) => ({ ...r, i })).filter((r) => r.capacity >= c.students && (!s.lab || r.lab))
      .sort((a, b) => Number(a.lab) - Number(b.lab) || a.capacity - b.capacity).map((r) => r.i),
  })));
  const deadline = Date.now() + budgetMs;
  const stuck = new Map<string, number>();

  for (let attempt = 0; Date.now() < deadline; attempt++) {
    const rand = random(attempt + 1);
    const busy = new Set<string>();
    const load = setup.teachers.map(() => 0);
    const chosen = needs.map(() => -1); // One teacher per class and subject.
    const left = needs.map((n) => n.perWeek);
    const daily = new Map<string, number>();
    const result: Placed[] = [];
    let steps = 0;

    const options = (n: number) => {
      const need = needs[n]!;
      const found: { day: number; period: number; teacher: number; room: number; cost: number }[] = [];
      const perDay = Math.ceil(need.perWeek / setup.days.length);
      for (const day of setup.days) for (let period = 0; period < setup.periods.length; period++) {
        const at = `${day}/${period}/`;
        if (busy.has(`${at}c${need.className}`)) continue;
        const room = need.rooms.find((r) => !busy.has(`${at}r${r}`));
        if (room === undefined) continue;
        for (const teacher of chosen[n]! >= 0 ? [chosen[n]!] : need.teachers) {
          const t = setup.teachers[teacher]!;
          if (load[teacher]! >= t.maxPerWeek || busy.has(`${at}t${teacher}`) || !free(setup, t, day, period)) continue;
          // Preferences: spread a subject over the week, start the day early, share the teaching.
          const today = daily.get(`${n}/${day}`) ?? 0;
          found.push({ day, period, teacher, room, cost: (today >= perDay ? 100 : today * 20) + period * 2 + load[teacher]! + rand() * (1 + attempt) * 3 });
        }
      }
      return found;
    };

    const place = (): boolean => {
      if (left.every((n) => n === 0)) return true;
      if (++steps > 4000 || Date.now() > deadline) return false;
      let best = -1;
      let choices: ReturnType<typeof options> = [];
      for (let n = 0; n < needs.length; n++) {
        if (!left[n]) continue;
        const found = options(n);
        if (found.length < left[n]!) {
          stuck.set(`${needs[n]!.className}'s ${needs[n]!.subject}`, (stuck.get(`${needs[n]!.className}'s ${needs[n]!.subject}`) ?? 0) + 1);
          return false;
        }
        if (best < 0 || found.length / left[n]! < choices.length / left[best]!) { best = n; choices = found; }
      }
      const need = needs[best]!;
      for (const o of choices.sort((a, b) => a.cost - b.cost).slice(0, 12)) {
        const keys = [`c${need.className}`, `t${o.teacher}`, `r${o.room}`].map((k) => `${o.day}/${o.period}/${k}`);
        const before = chosen[best]!;
        const count = `${best}/${o.day}`;
        keys.forEach((k) => busy.add(k));
        load[o.teacher]!++; left[best]!--; chosen[best] = o.teacher;
        daily.set(count, (daily.get(count) ?? 0) + 1);
        result.push({ day: o.day, period: o.period, className: need.className, subject: need.subject, teacher: setup.teachers[o.teacher]!.name, room: setup.rooms[o.room]!.name });
        if (place()) return true;
        keys.forEach((k) => busy.delete(k));
        load[o.teacher]!--; left[best]!++; chosen[best] = before;
        daily.set(count, daily.get(count)! - 1);
        result.pop();
        if (steps > 4000) return false;
      }
      return false;
    };

    if (place()) return { lessons: result.sort((a, b) => a.day - b.day || a.period - b.period) };
  }
  const worst = [...stuck].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([what]) => what);
  return { problems: [`No timetable was found. The hardest part to fit was ${worst.join(" and ") || "the number of lessons"}. Give those teachers more hours, add a room, or ask for fewer lessons.`] };
}

const subject = (name: string, perWeek: number, lab = false) => ({ name, perWeek, lab });
export const SAMPLE: Setup = {
  days: [1, 2, 3, 4, 5],
  periods: [["09:00", "10:00"], ["10:00", "11:00"], ["11:00", "12:00"], ["13:00", "14:00"], ["14:00", "15:00"], ["15:00", "16:00"]].map(([start, end]) => ({ start: start!, end: end! })),
  classes: [
    { name: "Class 4A", students: 28, subjects: [subject("Maths", 5), subject("English", 4), subject("Science", 3), subject("Hindi", 4)] },
    { name: "Class 5B", students: 25, subjects: [subject("Maths", 5), subject("English", 4), subject("Science", 3, true), subject("History", 3), subject("Art", 2)] },
  ],
  teachers: [
    { name: "Mr Rao", subjects: ["Maths", "Science"], days: [1, 2, 3, 4, 5], from: "09:00", to: "16:00", maxPerWeek: 20 },
    { name: "Ms Singh", subjects: ["English", "History"], days: [1, 2, 4], from: "10:00", to: "16:00", maxPerWeek: 18 },
    { name: "Mrs Gupta", subjects: ["Hindi", "Art"], days: [3, 5], from: "09:00", to: "16:00", maxPerWeek: 12 },
  ],
  rooms: [{ name: "Room 101", capacity: 30, lab: false }, { name: "Room 102", capacity: 30, lab: false }, { name: "Science Lab", capacity: 25, lab: true }],
};
