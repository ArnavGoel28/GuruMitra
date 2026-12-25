import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/app/styles.css";

const figtree = localFont({ src: "../fonts/figtree.woff2", variable: "--figtree", weight: "300 900", display: "swap" });

// Sets the theme before anything is drawn, so a dark page never flashes white.
const THEME = `try{var t=localStorage.theme}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")`;

export const Document = ({ children, nonce }: { children: ReactNode; nonce?: string }) => (
  <html lang="en" className={figtree.variable} suppressHydrationWarning>
    <body>
      <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME }} />
      {children}
    </body>
  </html>
);
