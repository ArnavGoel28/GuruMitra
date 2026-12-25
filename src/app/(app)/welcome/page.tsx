import { redirect } from "next/navigation";
import { Welcome } from "@/components/account";
import { SmallPage } from "@/components/small-page";
import { currentUser } from "@/server/access";

export const metadata = { title: "Welcome" };
export default async function Page() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  if (user.suspended) redirect("/suspended");
  if (user.role) redirect("/home");
  return <SmallPage art="welcome"><Welcome name={user.name.split(" ")[0]!} /></SmallPage>;
}
