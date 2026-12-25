import { and, desc, eq, sql } from "drizzle-orm";
import { Suspend } from "@/components/account";
import { PageHead } from "@/components/ui";
import { shortDate } from "@/lib/day";
import { requirePage } from "@/server/access";
import { getDb, schema } from "@/server/db";

export const metadata = { title: "People and usage" };
export default async function Page() {
  const me = await requirePage("admin");
  const { user, usage } = schema;
  const today = new Date().toISOString().slice(0, 10);
  const db = await getDb();
  const [people, [everyone]] = await Promise.all([
    db.select({ id: user.id, name: user.name, email: user.email, role: user.role, suspended: user.suspended, createdAt: user.createdAt, used: sql<number>`coalesce(${usage.count}, 0)` })
      .from(user).leftJoin(usage, and(eq(usage.subject, user.id), eq(usage.period, today))).orderBy(desc(user.createdAt)).limit(200),
    db.select({ used: usage.count }).from(usage).where(and(eq(usage.subject, "everyone"), eq(usage.period, today))),
  ]);
  return <div className="stage"><PageHead title="People and usage">{everyone?.used ?? 0} AI requests today. You can&apos;t open anyone&apos;s saved work from here.</PageHead>
    <div className="card week" tabIndex={0} role="region" aria-label="People"><table><thead><tr>{["Person", "Role", "Joined", "AI today", ""].map((h) => <th key={h} scope="col">{h || <span className="hidden">Action</span>}</th>)}</tr></thead>
      <tbody>{people.map((p) => <tr key={p.id}><td><b>{p.name}</b><span>{p.email}</span></td><td>{p.role ?? "Not chosen"}</td><td>{shortDate(p.createdAt)}</td><td>{p.used}</td><td>{p.id !== me.id && <Suspend id={p.id} name={p.name} suspended={p.suspended} />}</td></tr>)}</tbody></table></div>
    {people.length === 200 && <p className="muted">Showing the newest 200.</p>}</div>;
}
