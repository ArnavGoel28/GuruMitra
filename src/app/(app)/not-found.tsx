import Link from "next/link";
import { Art } from "@/components/ui";

export default function NotFound() {
  return <div className="stage making"><Art name="question" /><h1>That page isn&apos;t here</h1><p className="muted">It may have been deleted, or it belongs to someone else.</p><Link className="btn" href="/home">Go Home</Link></div>;
}
