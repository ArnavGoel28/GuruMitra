import { TimetableMaker } from "@/components/timetable-maker";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";

export const metadata = { title: "School timetable" };
export default async function Page() {
  await requirePage("timetable");
  return <div className="stage"><PageHead title="School timetable">Change this sample to match your school. No teacher, class or room is ever booked twice.</PageHead><TimetableMaker /></div>;
}
