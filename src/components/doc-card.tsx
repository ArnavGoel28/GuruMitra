import Link from "next/link";
import { KIND, type Kind } from "@/lib/content";
import { shortDate } from "@/lib/day";
import { Icon } from "./ui";

export const DocCard = ({ doc }: { doc: { id: string; kind: Kind; title: string; updatedAt: Date } }) => (
  <Link className="card pick" href={`/library/${doc.id}`}><small><Icon name={KIND[doc.kind].icon} />{KIND[doc.kind].name}</small><b>{doc.title}</b><span>{shortDate(doc.updatedAt)}<Icon name="arrow-right" /></span></Link>
);
