// Applies pending database migrations. Runs before every build and does nothing when no database is configured.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const { env } = process;
// Vercel's Neon integration puts the database's own name in front.
const url = env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL ?? env.GURUMITRA_DATABASE_DATABASE_URL_UNPOOLED ?? env.GURUMITRA_DATABASE_DATABASE_URL;
if (env.VERCEL_ENV === "preview") {
  // Previews share the live database, so a branch must not change its tables before it is merged.
  console.log("Preview build, so migrations were skipped.");
} else if (!url) {
  console.log("No DATABASE_URL, so migrations were skipped.");
} else {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  // Two builds at once take turns.
  await client.query("select pg_advisory_lock(7234001)");
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();
  console.log("Database is up to date.");
}
