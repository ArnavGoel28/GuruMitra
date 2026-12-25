import { Language, Photos, Request } from "@/components/fields";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";
import { documentOr404, one, type Search } from "@/server/page";

export const metadata = { title: "Mark work" };
export default async function Page({ searchParams }: Search) {
  const user = await requirePage("marking");
  const key = one((await searchParams).key);
  const sheet = key ? await documentOr404(user.id, key, "worksheet") : undefined;
  return <div className="stage"><PageHead title="Mark work">{sheet ? `Using the answers from “${sheet.title}”.` : "Photograph a student’s page and get suggested marks to check."}</PageHead>
    <Studio key={sheet?.id} tool="marking" action="Suggest Marks" teacher idle="Suggested marks appear here. You have the final say.">
      <Photos name="work" label="Student’s work" max={4} hint="Up to 4 pages. Cover the name if you can." />
      {sheet ? <input type="hidden" name="keyId" value={sheet.id} /> : <Photos name="key" label="Answer key (optional)" max={2} />}
      <Language value={user.language} /><Request />
    </Studio></div>;
}
