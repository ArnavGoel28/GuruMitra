import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "GuruMitra", template: "%s · GuruMitra" },
  description: "Plan lessons, make worksheets and mark homework for every class you teach.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#cdebe6" }, { media: "(prefers-color-scheme: dark)", color: "#131722" }] };
