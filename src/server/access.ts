import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export type Role = "teacher" | "student" | "admin";
const both = ["teacher", "student", "admin"] as const;
const staff = ["teacher", "admin"] as const;

// The only place that says who may do what.
const PERMISSIONS = {
  "library": both,
  "assistant": both,
  "wellbeing": both,
  "worksheet": both,
  "simplify": both,
  "scan": both,
  "lesson": staff,
  "board": staff,
  "marking": staff,
  "timetable": staff,
  "week": staff,
  "admin": ["admin"],
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof PERMISSIONS;

export const allows = (role: Role, permission: Permission) => (PERMISSIONS[permission] as readonly Role[]).includes(role);

export type User = { id: string; name: string; email: string; role: Role | null; language: string; suspended: boolean };

export const currentUser = cache(async (): Promise<User | null> => {
  const session = await (await getAuth()).api.getSession({ headers: await headers() });
  return session ? (session.user as unknown as User) : null;
});

// For pages. API routes use the wrapper in route.ts, which answers with a status instead of a redirect.
export async function requirePage(permission: Permission) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  if (user.suspended) redirect("/suspended");
  if (!user.role) redirect("/welcome");
  if (!allows(user.role, permission)) redirect("/home");
  return user as User & { role: Role };
}
