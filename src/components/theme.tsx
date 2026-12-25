"use client";

import { Icon } from "./ui";

export function ThemeButton() {
  const flip = () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.theme = theme; } catch { /* storage is off; the choice lasts for this page */ }
  };
  return <button type="button" className="round" aria-label="Switch between light and dark" onClick={flip}><span className="to-dark"><Icon name="moon" /></span><span className="to-light"><Icon name="sun" /></span></button>;
}
