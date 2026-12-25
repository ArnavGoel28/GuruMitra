"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="stage making"><h1>This page didn&apos;t load</h1><p className="muted">Your saved work is safe.</p><Button onClick={reset}>Try Again</Button></div>;
}
