import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteChat } from "@/components/account";
import { Chat } from "@/components/chat";
import { requirePage } from "@/server/access";
import { getConversation } from "@/server/assistant";

export const metadata = { title: "Assistant" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage("assistant");
  const { id } = await params;
  const chat = await getConversation(user.id, id);
  if (!chat) notFound();
  return <div className="stage chat"><div className="page-head"><h1 className="chat-title">{chat.title}</h1><div className="actions"><DeleteChat id={id} /><Link className="btn soft" href="/assistant">New Chat</Link></div></div>
    <Chat key={id} id={id} initial={chat.messages} student={user.role === "student"} starters={[]} /></div>;
}
