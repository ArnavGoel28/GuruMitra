import Link from "next/link";
import { SavedDoc } from "@/components/saved-doc";
import { Icon } from "@/components/ui";
import { requirePage } from "@/server/access";
import { documentOr404 } from "@/server/page";

export const metadata = { title: "Library" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage("library");
  const doc = await documentOr404(user.id, (await params).id);
  return <div className="stage"><Link className="back" href="/library"><Icon name="arrow-left" />Library</Link><SavedDoc id={doc.id} kind={doc.kind} initial={doc.content} teacher={user.role !== "student"} main /></div>;
}
