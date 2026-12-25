import Link from "next/link";
import type { CSSProperties } from "react";
import { DocCard } from "@/components/doc-card";
import { Art, Icon } from "@/components/ui";
import { greeting, longDate, nextSchoolDay } from "@/lib/day";
import { requirePage } from "@/server/access";
import { listDocuments } from "@/server/documents";
import { listSlots, plansFor } from "@/server/week";

export const metadata = { title: "Home" };
const SHOWN = 5;
const TOOLS: Record<"teacher" | "student", [string, string, string, string][]> = {
  teacher: [["/worksheets", "note-pencil", "Make a worksheet", "Questions with an answer key"], ["/mark", "check-circle", "Mark work", "From a photo of the page"], ["/scan", "scan", "Scan a board", "Turn a photo into notes"]],
  student: [["/assistant", "chat-circle-dots", "Ask the tutor", "One hint at a time"], ["/worksheets", "note-pencil", "Practise a topic", "Questions with answers"], ["/simplify", "text-aa", "Make a text easier", "Simpler words, same meaning"]],
};

async function Today({ userId, name }: { userId: string; name: string }) {
  const day = nextSchoolDay(await listSlots(userId));
  const plans = day ? await plansFor(userId, day.date) : new Map<string, { id: string; title: string }>();
  const first = day ? Math.max(0, Math.min(day.current - 1, day.lessons.length - SHOWN)) : 0;
  const stops = day?.lessons.slice(first, first + SHOWN) ?? [];
  const when = !day || day.ahead === 0 ? "today" : day.ahead === 1 ? "tomorrow" : `on ${longDate(day.date)}`;
  const ready = day?.lessons.filter((l) => plans.has(l.id)).length ?? 0;
  const todo = day?.lessons.slice(day.current).find((l) => !plans.has(l.id));
  const place = { "--stop": (day?.current ?? 0) - first, "--count": Math.max(stops.length, 1) } as CSSProperties;

  return <>
    <section className="route" aria-label="Your next school day" style={place}>
      <div className="route-scene"><Art name="yard" className="yard" /><div className="route-hello"><h1>{greeting()}, {name}</h1>
        <p>{!day ? "Add your week and each day appears here." : `${ready} of ${day.lessons.length} ${day.lessons.length === 1 ? "lesson" : "lessons"} ${ready === 1 || day.lessons.length === 1 ? "is" : "are"} ready ${when}.`}</p></div><div className="road" /><Art name="bus" className="bus" /></div>
      {day && <ol className="stops">{stops.map((l, i) => {
        const plan = plans.get(l.id);
        return <li key={l.id}><time>{l.start}{first + i === day.current && <em>{day.started ? "Now" : "First"}</em>}</time><b>{l.className}</b>
          {plan ? <Link href={`/library/${plan.id}`}>{plan.title}</Link> : <Link className="todo" href={`/lessons?slot=${l.id}&date=${day.date}`}>{l.subject}, no plan yet</Link>}</li>;
      })}</ol>}
    </section>
    {!day ? <section className="next"><Art name="question" /><div><h2>When do you teach?</h2><p>Add your weekly lessons once. It takes a few minutes.</p></div><Link className="btn large" href="/week">Set Up My Week</Link></section>
      : todo && <section className="next"><Art name="question" /><div><h2>{todo.className} {todo.subject} has no plan yet</h2><p>It starts at {todo.start} {when}.</p></div><Link className="btn large" href={`/lessons?slot=${todo.id}&date=${day.date}`}>Plan This Lesson</Link></section>}
  </>;
}

export default async function Home() {
  const user = await requirePage("library");
  const student = user.role === "student";
  const name = user.name.split(" ")[0]!;
  const recent = await listDocuments(user.id, { limit: 3 });
  return <div className="stage">
    {student ? <section className="route"><div className="route-scene"><Art name="yard" className="yard" /><div className="route-hello"><h1>{greeting()}, {name}</h1><p>What would you like to learn?</p></div><div className="road" /><Art name="bus" className="bus" /></div></section>
      : <Today userId={user.id} name={name} />}
    {recent.length > 0 && <section><div className="section-head"><h3>Pick up where you left off</h3><Link href="/library">Open library</Link></div><div className="three">{recent.map((d) => <DocCard key={d.id} doc={d} />)}</div></section>}
    <section><div className="section-head"><h3>Start something</h3></div><div className="three">{TOOLS[student ? "student" : "teacher"].map(([href, icon, title, detail]) =>
      <Link key={href} className="card tool" href={href}><Icon name={icon} /><div><b>{title}</b><small>{detail}</small></div></Link>)}</div></section>
  </div>;
}
