import Link from "next/link";
import { headers } from "next/headers";
import { Document } from "@/components/document";
import { SmallPage } from "@/components/small-page";

export const metadata = { title: "Page not found · GuruMitra" };
export default async function GlobalNotFound() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return <Document nonce={nonce}><SmallPage art="question"><h1>That page isn&apos;t here</h1><p>The address may be wrong or the page may have moved.</p><Link className="btn" href="/">Go to the Start</Link></SmallPage></Document>;
}
