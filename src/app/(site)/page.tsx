import Link from "next/link";
import { ThemeButton } from "@/components/theme";
import { Art, Logo } from "@/components/ui";

export default function Landing() {
  return <div className="landing"><nav aria-label="Main"><Link className="logo" href="/"><Logo /></Link><ThemeButton /><Link className="btn" href="/sign-in" prefetch={false}>Sign In</Link></nav>
    <main className="pitch"><h1>Be ready before the bell rings</h1><p>Plan lessons, make worksheets and mark homework for every class you teach.</p><Link className="btn large" href="/sign-up" prefetch={false}>Start Teaching</Link>
      <p className="small-links"><Link href="/offline-scan" prefetch={false}>Read a board without internet</Link><Link href="/privacy" prefetch={false}>Privacy</Link></p></main>
    <Art name="arrival" /></div>;
}
