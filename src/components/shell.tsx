"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ThemeButton } from "./theme";
import { Icon, Logo } from "./ui";

export type Nav = [group: string, items: [href: string, name: string, icon: string][]][];

export function Shell({ nav, initial, children }: { nav: Nav; initial: string; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); router.push("/assistant"); }
    };
    addEventListener("keydown", onKey);
    if (process.env.NODE_ENV === "production") void navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => removeEventListener("keydown", onKey);
  }, [router]);

  return <div className={open ? "menu-open" : undefined}>
    <a className="skip" href="#main">Skip to content</a>
    <header className="top-bar">
      <button type="button" className="round menu" aria-label="Main menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><Icon name="list" /></button>
      <Link className="logo" href="/home"><Logo /></Link>
      <Link className="ask" href="/assistant"><Icon name="magnifying-glass" />Ask GuruMitra<kbd>Ctrl K</kbd></Link>
      <div className="end"><Link className="round narrow-only" href="/assistant" aria-label="Ask GuruMitra"><Icon name="magnifying-glass" /></Link><ThemeButton />
        <Link className="avatar" href="/account" aria-label="Your account">{initial}</Link></div>
    </header>
    <nav className="drawer" id="menu" aria-label="Tools" onClick={() => setOpen(false)}>{nav.map(([group, items]) => <div key={group}><p>{group}</p>{items.map(([href, name, icon]) => {
      const here = path === href || path.startsWith(`${href}/`);
      return <Link key={href} href={href} aria-current={here ? "page" : undefined}><Icon name={here ? `${icon}-fill` : icon} />{name}</Link>;
    })}</div>)}</nav>
    <div className="scrim" onClick={() => setOpen(false)} />
    <main id="main" tabIndex={-1}>{children}</main>
  </div>;
}
