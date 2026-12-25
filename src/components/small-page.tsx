import Link from "next/link";
import type { ReactNode } from "react";
import type { ART } from "./art";
import { ThemeButton } from "./theme";
import { Art, Logo } from "./ui";

/** A page outside the app: the logo, a drawing and one column. */
export const SmallPage = ({ children, art, wide }: { children: ReactNode; art?: keyof typeof ART; wide?: boolean }) => (
  <div className="small-page"><nav aria-label="Main"><Link className="logo" href="/"><Logo /></Link><ThemeButton /></nav>
    <main className={wide ? "wide" : "card"}>{art && <Art name={art} />}{children}</main></div>
);
