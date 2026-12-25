import Link from "next/link";
import { Chat } from "@/components/chat";
import { Icon } from "@/components/ui";
import { requirePage } from "@/server/access";
import { listConversations } from "@/server/assistant";

export const metadata = { title: "Assistant" };
const STARTERS: Record<"teacher" | "student", [string, string][]> = {
  teacher: [["book-open", "Plan one lesson for Classes 3 and 5 together"], ["note-pencil", "Make a worksheet from my last lesson"], ["clock", "What do I still need to prepare for my next school day?"]],
  student: [["text-aa", "Explain photosynthesis in simple words"], ["note-pencil", "Give me practice questions on fractions"], ["book-open", "Help me plan how to revise for a test"]],
};
export default async function Page() {
  const user = await requirePage("assistant");
  const student = user.role === "student";
  const chats = await listConversations(user.id);
  const id = crypto.randomUUID();
  return <div className="stage chat"><Chat key={id} id={id} initial={[]} student={student} starters={STARTERS[student ? "student" : "teacher"]} />
    {chats.length > 0 && <details className="earlier"><summary>Earlier chats<Icon name="caret-down" /></summary><ul>{chats.map((c) => <li key={c.id}><Link href={`/assistant/${c.id}`}>{c.title}</Link></li>)}</ul></details>}</div>;
}
