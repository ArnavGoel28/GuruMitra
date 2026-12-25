import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { DeleteAccount, LanguageSetting, SignOut } from "@/components/account";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";
import { getDb, schema } from "@/server/db";

export const metadata = { title: "Your account" };
export default async function Page() {
  const user = await requirePage("library");
  const { account } = schema;
  const password = await (await getDb()).select({ id: account.id }).from(account).where(and(eq(account.userId, user.id), eq(account.providerId, "credential")));
  return <div className="stage narrow"><PageHead title={user.name} actions={<SignOut />}>{user.email}, {user.role}</PageHead>
    <div className="card form"><LanguageSetting value={user.language} /></div>
    <section><h2>Your data</h2><p>See <Link href="/privacy">how your data is used</Link>. Deleting your account removes your library, week and chats for good.</p><DeleteAccount password={password.length > 0} /></section></div>;
}
