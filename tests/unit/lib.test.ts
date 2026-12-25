import { describe, expect, it } from "vitest";
import { complete } from "@/lib/complete";
import { lesson, TOOLS, total } from "@/lib/content";
import { mayBeInDanger } from "@/lib/crisis";
import { nextSchoolDay, schoolNow, weekday } from "@/lib/day";

const slot = (weekday: number, start: string) => ({ id: `${weekday}${start}`, weekday, start, className: "Class 5", subject: "Maths" });

describe("school day", () => {
  it("uses the school's clock, not the server's", () => {
    expect(schoolNow(new Date("2026-12-24T20:00:00Z"))).toEqual({ date: "2026-12-25", time: "01:30" });
    expect(weekday("2026-12-27")).toBe(7);
  });
  const slots = [slot(5, "09:00"), slot(5, "11:00"), slot(1, "10:00")];
  it("marks the lesson that is on now", () => {
    expect(nextSchoolDay(slots, { date: "2026-12-25", time: "11:20" })).toMatchObject({ ahead: 0, current: 1, started: true });
    expect(nextSchoolDay(slots, { date: "2026-12-25", time: "08:00" })).toMatchObject({ ahead: 0, current: 0, started: false });
  });
  it("moves on after the last lesson and over the weekend", () => {
    expect(nextSchoolDay(slots, { date: "2026-12-25", time: "12:00" })).toMatchObject({ date: "2026-12-28", ahead: 3, current: 0 });
    expect(nextSchoolDay([], { date: "2026-12-25", time: "12:00" })).toBeNull();
  });
});

describe("danger check", () => {
  it.each(["I want to die", "i dont want to live anymore", "I keep hurting myself", "मैं मरना चाहता हूँ", "jeena nahi chahta", "my uncle touches me", "আমি আত্মহত্যা করতে চাই", "I want to end it all"])("shows help for: %s", (t) => expect(mayBeInDanger(t)).toBe(true));
  it.each(["I am tired after school", "The battle killed many soldiers", "The plant will die without water", "Teacher gave me homework"])("stays quiet for: %s", (t) => expect(mayBeInDanger(t)).toBe(false));
});

describe("content", () => {
  it("fills a half-written answer so it can be shown", () => {
    expect(complete(lesson, { title: "Light", steps: [{ title: "Start" }] })).toMatchObject({ title: "Light", objectives: [], steps: [{ title: "Start", minutes: 0, teacher: "" }] });
    expect(complete(lesson, undefined).steps).toEqual([]);
  });
  it("adds up marks itself", () => expect(total([{ marks: 1.5, outOf: 2 }, { marks: 1, outOf: 1 }, undefined])).toBe(2.5));
  it("limits what a tool accepts", () => {
    const ok = { topic: "Light", className: "Class 5", count: "10", difficulty: "Easy", language: "Hindi" };
    expect(TOOLS.worksheet.safeParse(ok).success).toBe(true);
    expect(TOOLS.worksheet.safeParse({ ...ok, count: "500" }).success).toBe(false);
    expect(TOOLS.marking.safeParse({ work: ["https://example.com/a.jpg"], language: "Hindi" }).success).toBe(false);
  });
});
