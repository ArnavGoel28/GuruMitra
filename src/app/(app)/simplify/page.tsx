import { ClassField, Language, Request } from "@/components/fields";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";
import { classesOf, documentOr404, one, type Search } from "@/server/page";

export const metadata = { title: "Simplify text" };
export default async function Page({ searchParams }: Search) {
  const user = await requirePage("simplify");
  const from = one((await searchParams).from);
  const source = from ? await documentOr404(user.id, from, "notes", "simple") : undefined;
  return <div className="stage"><PageHead title="Simplify text">Turn a hard passage into words your class knows, in any language.</PageHead>
    <Studio key={source?.id} tool="simple" action="Simplify" teacher={user.role !== "student"} idle="The simpler text appears here, with a list of words to know.">
      <label>Text<textarea name="text" rows={9} required maxLength={12000} defaultValue={source?.content.text} /></label><ClassField classes={await classesOf(user.id)} /><Language value={user.language} /><Request />
    </Studio></div>;
}
