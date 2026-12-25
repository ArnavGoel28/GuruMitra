// Usage: DATABASE_URL=... npm run make-admin -- person@example.com
import pg from "pg";

const email = process.argv[2]?.toLowerCase();
if (!email || !process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL and pass the email address of an existing account.");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rowCount } = await client.query(`update "user" set role = 'admin' where email = $1`, [email]);
await client.end();
console.log(rowCount ? `${email} is now an admin.` : `No account uses ${email}.`);
process.exitCode = rowCount ? 0 : 1;
