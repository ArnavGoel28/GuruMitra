import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { AppError } from "./errors";
import * as schema from "./schema";

type Database = ReturnType<typeof connect>;
const connect = (url: string) =>
  drizzle(new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5000 }), { schema });

async function open(): Promise<Database> {
  // Vercel's Neon integration puts the database's own name in front.
  const url = process.env.DATABASE_URL ?? process.env.GURUMITRA_DATABASE_DATABASE_URL;
  if (url) return connect(url);
  if (process.env.VERCEL) throw new AppError(503, "GuruMitra's database isn't connected yet.");
  const [{ PGlite }, { drizzle: local }, { migrate }] = await Promise.all([
    import("@electric-sql/pglite"), import("drizzle-orm/pglite"), import("drizzle-orm/pglite/migrator"),
  ]);
  const db = local(new PGlite(process.env.LOCAL_DATABASE ?? ".data"), { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return db as unknown as Database;
}

// Kept on globalThis so that reloading a module in development doesn't open the database twice.
const store = globalThis as { gurumitraDb?: Promise<Database> };
export const getDb = () => (store.gurumitraDb ??= open().catch((error) => { store.gurumitraDb = undefined; throw error; }));
export { schema };
