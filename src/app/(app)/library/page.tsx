import Link from "next/link";
import { DocCard } from "@/components/doc-card";
import { Art, Button, PageHead } from "@/components/ui";
import { KIND, kinds, type Kind } from "@/lib/content";
import { requirePage } from "@/server/access";
import { listDocuments } from "@/server/documents";

export const metadata = { title: "Library" };
export default async function Library({ searchParams }: { searchParams: Promise<{ q?: string | string[]; kind?: string | string[] }> }) {
  const user = await requirePage("library");
  const { q, kind } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const only = kinds.find((k) => k === kind) as Kind | undefined;
  const docs = await listDocuments(user.id, { search, kind: only });
  const filtered = search || only;
  return <div className="stage"><PageHead title="Library">Everything you&apos;ve made, newest first.</PageHead>
    <form className="filters" role="search"><label>Search titles<input type="search" name="q" defaultValue={search} /></label>
      <label>Type<select name="kind" defaultValue={only ?? ""}><option value="">All types</option>{kinds.map((k) => <option key={k} value={k}>{KIND[k].name}</option>)}</select></label><Button type="submit" look="outline">Search</Button></form>
    {docs.length ? <div className="three">{docs.map((d) => <DocCard key={d.id} doc={d} />)}</div>
      : <div className="making empty"><Art name="question" /><h2>{filtered ? "Nothing matches" : "Nothing here yet"}</h2><p className="muted">{filtered ? "Try fewer words or another type." : "What you make is saved here on its own."}</p><Link className="btn" href={filtered ? "/library" : "/worksheets"}>{filtered ? "Show Everything" : "Make a Worksheet"}</Link></div>}
    {docs.length === 100 && <p className="muted">Showing the newest 100. Search to find older work.</p>}</div>;
}
