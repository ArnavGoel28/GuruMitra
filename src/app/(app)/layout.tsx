import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Document } from "@/components/document";
import { Shell, type Nav } from "@/components/shell";
import { allows, currentUser, type Permission } from "@/server/access";

export { metadata, viewport } from "@/lib/metadata";

const NAV: [string, [string, string, string, Permission][]][] = [
  ["You", [["/home", "Home", "house", "library"], ["/assistant", "Assistant", "chat-circle-dots", "assistant"], ["/library", "Library", "folder", "library"]]],
  ["Prepare", [["/lessons", "Lesson Plans", "book-open", "lesson"], ["/worksheets", "Worksheets", "note-pencil", "worksheet"], ["/boards", "Board Layouts", "chalkboard-simple", "board"], ["/simplify", "Simplify Text", "text-aa", "simplify"]]],
  ["Classroom", [["/mark", "Mark Work", "check-circle", "marking"], ["/scan", "Scan a Board", "scan", "scan"], ["/week", "My Week", "clock", "week"], ["/timetable", "School Timetable", "calendar-dots", "timetable"]]],
  ["Care", [["/wellbeing", "Wellbeing", "heart", "wellbeing"]]],
  ["Site", [["/admin", "People and Usage", "users", "admin"]]],
];

// Each page checks its own permission too. A layout alone isn't a safe place for that.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const [nonce, user] = [(await headers()).get("x-nonce") ?? undefined, await currentUser()];
  if (!user) redirect("/sign-in");
  const role = user.role;
  const nav: Nav = role ? NAV.map(([group, items]): Nav[number] => [group, items.filter((i) => allows(role, i[3])).map(([href, name, icon]) => [href, name, icon])]).filter(([, items]) => items.length) : [];
  return <Document nonce={nonce}>{role && !user.suspended ? <Shell nav={nav} initial={[...user.name][0]?.toUpperCase() ?? "?"}>{children}</Shell> : children}</Document>;
}
