import { ClassField, Language, Request } from "@/components/fields";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { longDate } from "@/lib/day";
import { requirePage } from "@/server/access";
import { classesOf, one, type Search } from "@/server/page";
import { listSlots } from "@/server/week";

export const metadata = { title: "Lesson plans" };
export default async function Page({ searchParams }: Search) {
  const user = await requirePage("lesson");
  const q = await searchParams;
  const slot = one(q.slot) ? (await listSlots(user.id)).find((s) => s.id === q.slot) : undefined;
  const date = /^\d{4}-\d\d-\d\d$/.test(one(q.date) ?? "") && !Number.isNaN(Date.parse(one(q.date)!)) ? one(q.date) : undefined;
  return <div className="stage"><PageHead title="Lesson plans">{slot && date ? `For ${slot.className} ${slot.subject}, ${longDate(date)} at ${slot.start}.` : "A plan with timings, for one class or several in the same room."}</PageHead>
    <Studio key={`${slot?.id}${date}`} tool="lesson" action="Write Plan" teacher idle="Your plan appears here and is saved to your library.">
      {slot && date && <><input type="hidden" name="slotId" value={slot.id} /><input type="hidden" name="date" value={date} /></>}
      <label>Topic<input name="topic" required maxLength={200} placeholder={slot ? `${slot.subject} topic` : "Equal parts and fractions"} /></label>
      <ClassField classes={await classesOf(user.id)} value={slot?.className} />
      <div className="pair"><label>Minutes<input name="minutes" type="number" min={10} max={180} defaultValue={40} required /></label><Language value={user.language} /></div><Request />
    </Studio></div>;
}
