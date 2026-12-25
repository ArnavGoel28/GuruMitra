import { sql } from "drizzle-orm";
import { aiEnabled } from "@/server/ai";
import { getDb } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = await getDb().then((db) => db.execute(sql`select 1`)).then(() => true, () => false);
  return Response.json({ database, ai: aiEnabled }, { status: database ? 200 : 503 });
}
