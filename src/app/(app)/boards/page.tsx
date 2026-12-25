import { ClassField, Language, Request } from "@/components/fields";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";
import { classesOf } from "@/server/page";

export const metadata = { title: "Board layouts" };
export default async function Page() {
  const user = await requirePage("board");
  return <div className="stage"><PageHead title="Board layouts">What to write on the board, and where.</PageHead>
    <Studio tool="board" action="Lay Out Board" teacher idle="Your board appears here, ready to copy in chalk.">
      <label>Topic<input name="topic" required maxLength={200} placeholder="The water cycle" /></label><ClassField classes={await classesOf(user.id)} /><Language value={user.language} /><Request />
    </Studio></div>;
}
