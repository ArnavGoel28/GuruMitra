import { SmallPage } from "@/components/small-page";

export const metadata = { title: "Privacy" };
export default function Privacy() {
  return <SmallPage wide><article className="rich"><h1>How your data is used</h1>
    <h2>What is saved</h2><p>Your name, email, password (scrambled so nobody can read it) or Google sign-in, your weekly timetable, the work in your library, and your chats with the assistant. The site also counts your AI requests each day and, for security, records the internet address and browser of each sign-in.</p>
    <h2>What Google&apos;s AI sees</h2><p>When you use an AI tool, what you typed, the photos or recording you added and any saved work it needs are sent to Google&apos;s Gemini service to be answered. On Gemini&apos;s free plan, Google may use this to improve its products and people may review it. Don&apos;t include children&apos;s full names, addresses or health details.</p>
    <h2>What isn&apos;t saved</h2><p>Photos and voice recordings are used once and not kept by GuruMitra. Wellbeing chats are never saved by GuruMitra, though Google&apos;s AI processes them. The offline scanner reads photos on your own device and sends nothing.</p>
    <h2>Who can see your work</h2><p>Only you can open your library and chats in GuruMitra. The person who runs the site can see your name, email, role and how many AI requests you made. They also control the database your work is stored in.</p>
    <h2>Deleting it</h2><p>You can delete any item, any chat or your whole account. Deleting your account removes everything listed above from the live database straight away.</p>
  </article></SmallPage>;
}
