import "server-only";
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import type { Slot } from "@/lib/day";
import { getDb, schema } from "./db";

const { slot, document } = schema;

export async function listSlots(userId: string): Promise<Slot[]> {
  return (await getDb()).select({ id: slot.id, weekday: slot.weekday, start: slot.start, className: slot.className, subject: slot.subject })
    .from(slot).where(eq(slot.userId, userId)).orderBy(asc(slot.weekday), asc(slot.start));
}

/** Replaces the week, but keeps the IDs of lessons that stay so their plans stay attached. */
export async function saveWeek(userId: string, slots: Omit<Slot, "id">[]) {
  const db = await getDb();
  await db.transaction(async (tx) => {
    const old = await tx.select().from(slot).where(eq(slot.userId, userId));
    const key = (s: Omit<Slot, "id">) => JSON.stringify([s.weekday, s.start, s.className, s.subject]);
    const wanted = new Map(slots.map((s) => [key(s), s]));
    const gone = old.filter((s) => !wanted.delete(key(s))).map((s) => s.id);
    if (gone.length) await tx.delete(slot).where(and(eq(slot.userId, userId), inArray(slot.id, gone)));
    if (wanted.size) await tx.insert(slot).values([...wanted.values()].map((s) => ({ ...s, id: crypto.randomUUID(), userId })));
  });
}

/** Lesson plans written for one date, by the lesson they belong to. */
export async function plansFor(userId: string, date: string) {
  const rows = await (await getDb()).select({ id: document.id, title: document.title, slotId: document.slotId }).from(document)
    .where(and(eq(document.userId, userId), eq(document.forDate, date), isNotNull(document.slotId)));
  return new Map(rows.map((r) => [r.slotId!, { id: r.id, title: r.title }]));
}
