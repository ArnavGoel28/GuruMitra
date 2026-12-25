const ZONE = process.env.SCHOOL_TIME_ZONE ?? "Asia/Kolkata";

export type Slot = { id: string; weekday: number; start: string; className: string; subject: string };

const parts = (when: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
}).formatToParts(when).map((p) => [p.type, p.value]));

/** The school's own date and time, wherever the server is. */
export function schoolNow(when = new Date()) {
  const p = parts(when);
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** The next day with lessons, starting today, and which lesson is on now or next. */
export function nextSchoolDay(slots: Slot[], now = schoolNow()) {
  for (let ahead = 0; ahead < 8; ahead++) {
    const date = addDays(now.date, ahead);
    const lessons = slots.filter((s) => s.weekday === weekday(date)).sort((a, b) => a.start.localeCompare(b.start));
    // Once the last lesson has been going for an hour, move on to the next school day.
    if (!lessons.length || (ahead === 0 && minutes(now.time) >= minutes(lessons.at(-1)!.start) + 60)) continue;
    const current = ahead ? 0 : Math.max(0, lessons.findLastIndex((l) => l.start <= now.time));
    return { date, ahead, lessons, current, started: ahead === 0 && lessons[0]!.start <= now.time };
  }
  return null;
}

export const greeting = (time = schoolNow().time) => (time < "12:00" ? "Good morning" : time < "17:00" ? "Good afternoon" : "Good evening");
export const longDate = (date: string) => new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
export const shortDate = (when: Date) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: ZONE }).format(when);
