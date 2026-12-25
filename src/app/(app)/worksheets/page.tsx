import { ClassField, Language, Request, Segments } from "@/components/fields";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";
import { classesOf, documentOr404, one, type Search } from "@/server/page";

export const metadata = { title: "Worksheets" };
export default async function Page({ searchParams }: Search) {
  const user = await requirePage("worksheet");
  const student = user.role === "student";
  const from = one((await searchParams).from);
  const source = from ? await documentOr404(user.id, from) : undefined;
  return <div className="stage"><PageHead title="Worksheets">{source ? `Based on “${source.title}”.` : student ? "Practice questions, with answers to check yourself." : "Questions and an answer key you can edit before printing."}</PageHead>
    <Studio key={source?.id} tool="worksheet" action="Make Worksheet" teacher={!student} idle="Your worksheet appears here and is saved to your library.">
      {source && <input type="hidden" name="sourceId" value={source.id} />}
      <label>Topic<input name="topic" required maxLength={200} placeholder="Adding fractions" defaultValue={source?.title} /></label>
      <ClassField classes={await classesOf(user.id)} />
      <div className="pair"><label>Questions<input name="count" type="number" min={1} max={20} defaultValue={10} required /></label><Language value={user.language} /></div>
      <Segments name="difficulty" legend="Difficulty" options={["Easy", "Mixed", "Hard"]} value="Mixed" /><Request />
    </Studio></div>;
}
