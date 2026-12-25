import "server-only";
import { sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { AppError } from "./errors";

const PER_USER_DAY = Number(process.env.AI_REQUESTS_PER_USER_PER_DAY ?? 40);
const EVERYONE_DAY = Number(process.env.AI_REQUESTS_PER_DAY ?? 1000);
const PER_USER_MINUTE = 8;

// Counts and reads in one statement, so two requests at once can't both take the last place.
async function hit(subject: string, period: string) {
  const db = await getDb();
  const [row] = await db.insert(schema.usage).values({ subject, period, count: 1 })
    .onConflictDoUpdate({ target: [schema.usage.subject, schema.usage.period], set: { count: sql`${schema.usage.count} + 1` } })
    .returning({ count: schema.usage.count });
  return row!.count;
}

export async function spendAiRequest(userId: string) {
  const now = new Date().toISOString();
  if ((await hit(userId, now.slice(0, 16))) > PER_USER_MINUTE) throw new AppError(429, "That's a lot at once. Wait a minute and try again.");
  if ((await hit(userId, now.slice(0, 10))) > PER_USER_DAY) throw new AppError(429, `You've used today's ${PER_USER_DAY} AI requests. They reset at 5:30 in the morning.`);
  if ((await hit("everyone", now.slice(0, 10))) > EVERYONE_DAY) throw new AppError(429, "GuruMitra has reached its AI limit for today. Please come back tomorrow.");
}
