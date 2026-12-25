import Link from "next/link";
import { Photos } from "@/components/fields";
import { ImportScans } from "@/components/import-scans";
import { Studio } from "@/components/studio";
import { PageHead } from "@/components/ui";
import { requirePage } from "@/server/access";

export const metadata = { title: "Scan a board" };
export default async function Page() {
  const user = await requirePage("scan");
  return <div className="stage"><PageHead title="Scan a board" actions={<Link className="btn outline" href="/offline-scan">Scan Without Internet</Link>}>Turn a photo of a board, book or handwriting into notes.</PageHead>
    <Studio tool="notes" action="Read Photo" teacher={user.role !== "student"} idle="Your notes appear here and are saved to your library."><Photos name="photos" label="Photos" max={4} hint="Up to 4, in reading order." /></Studio><ImportScans /></div>;
}
