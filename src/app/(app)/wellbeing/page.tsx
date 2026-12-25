import { Wellbeing } from "@/components/wellbeing";
import { Art } from "@/components/ui";
import { schoolNow } from "@/lib/day";
import { requirePage } from "@/server/access";

export const metadata = { title: "Wellbeing" };
const THOUGHTS = [
  "One good question is enough for today.", "Rest is part of the work.", "You don't have to be sure to begin.", "Small steps still reach the school gate.",
  "Someone learned something because of you.", "It's fine to ask for help first.", "Mistakes are how practice looks from the inside.",
];
export default async function Page() {
  await requirePage("wellbeing");
  const thought = THOUGHTS[Math.floor(Date.parse(schoolNow().date) / 86_400_000) % THOUGHTS.length];
  return <div className="stage chat"><Wellbeing intro={<section className="hello"><Art name="welcome" /><h1>How are you, really?</h1><p className="muted">{thought}</p></section>} /></div>;
}
