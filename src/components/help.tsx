import { HELPLINES } from "@/lib/crisis";
import { Icon } from "./ui";

export const Helplines = ({ urgent }: { urgent?: boolean }) => (
  <section className={`helplines ${urgent ? "urgent" : ""}`} role={urgent ? "alert" : undefined} aria-label="Free help by phone">
    {urgent && <><h2>You deserve help right now</h2><p>Please call one of these numbers, or go to an adult you trust. They are free and people answer day and night.</p></>}
    <ul>{HELPLINES.map((h) => <li key={h.number}><a href={`tel:${h.number}`}><Icon name="phone" /><span><b>{h.name} {h.number}</b><small>{h.detail}</small></span></a></li>)}</ul>
  </section>
);
