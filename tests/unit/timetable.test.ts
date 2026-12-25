import { describe, expect, it } from "vitest";
import { clashes, impossible, SAMPLE, solve, type Setup } from "@/lib/timetable";

const change = (edit: (s: Setup) => void) => { const s = structuredClone(SAMPLE); edit(s); return s; };

describe("timetable", () => {
  it("fits every lesson of the sample without a clash", () => {
    const result = solve(SAMPLE);
    if ("problems" in result) throw new Error(result.problems.join());
    expect(result.lessons).toHaveLength(SAMPLE.classes.flatMap((c) => c.subjects).reduce((n, s) => n + s.perWeek, 0));
    expect(clashes(SAMPLE, result.lessons)).toEqual([]);
  });
  it("notices when one teacher is in two places", () => {
    const result = solve(SAMPLE);
    if ("problems" in result) throw new Error("no result");
    const [a, b] = [result.lessons[0]!, result.lessons.find((l) => l.className !== result.lessons[0]!.className)!];
    const broken = result.lessons.map((l) => (l === b ? { ...l, day: a.day, period: a.period, teacher: a.teacher } : l));
    expect(clashes(SAMPLE, broken).length).toBeGreaterThan(0);
  });
  it("explains why a school's rules can't work", () => {
    expect(impossible(change((s) => { s.classes[0]!.subjects.push({ name: "Sanskrit", perWeek: 1, lab: false }); })).join()).toContain("Nobody teaches Sanskrit");
    expect(impossible(change((s) => { s.classes[0]!.students = 500; })).join()).toContain("500 students");
    expect(impossible(change((s) => { s.classes[0]!.subjects[0]!.perWeek = 20; s.classes[0]!.subjects[1]!.perWeek = 20; })).join()).toContain("but the week has");
  });
  it("fits twenty random schools that are known to have an answer", () => {
    let seed = 7;
    const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 20; i++) {
      const subjects = ["Maths", "Science", "English", "Hindi", "Art"];
      const setup: Setup = {
        days: [1, 2, 3, 4, 5], periods: [9, 10, 11, 13, 14].map((h) => ({ start: `${String(h).padStart(2, "0")}:00`, end: `${String(h).padStart(2, "0")}:50` })),
        classes: Array.from({ length: 4 }, (_, c) => ({ name: `Class ${c + 1}`, students: 30, subjects: subjects.map((name) => ({ name, perWeek: 2 + pick(3), lab: false })) })),
        teachers: subjects.map((name, t) => ({ name: `T${t}`, subjects: [name], days: [1, 2, 3, 4, 5], from: "09:00", to: "15:00", maxPerWeek: 25 })),
        rooms: Array.from({ length: 4 }, (_, r) => ({ name: `R${r}`, capacity: 40, lab: false })),
      };
      const result = solve(setup);
      expect("problems" in result ? result.problems : clashes(setup, result.lessons)).toEqual([]);
    }
  });
});
