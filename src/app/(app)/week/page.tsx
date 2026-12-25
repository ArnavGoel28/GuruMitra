import { PageHead } from "@/components/ui";
import { WeekEditor } from "@/components/week-editor";
import { requirePage } from "@/server/access";
import { listSlots } from "@/server/week";

export const metadata = { title: "My week" };
export default async function Page() {
  const user = await requirePage("week");
  const slots = (await listSlots(user.id)).map(({ weekday, start, className, subject }) => ({ weekday, start, className, subject }));
  return <div className="stage"><PageHead title="My week">The lessons you teach every week. They become the stops on your home page.</PageHead><WeekEditor initial={slots} /></div>;
}
