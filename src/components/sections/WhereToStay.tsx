import ramaFloral from "@/assets/rama-floral.webp";
import { stay } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { FadeUp } from "../motion/FadeUp";

/** Hidden until hotel details are confirmed — fill in `stay` in lib/wedding.ts and set `show: true`. */
export function WhereToStay() {
  if (!stay.show) return null;
  return (
    <section className="stay" aria-labelledby="stay-title">
      <SectionHeading
        eyebrow="Recommended hotels · Near the venue"
        title="Where to Stay"
        titleId="stay-title"
        ornament={ramaFloral}
      />
      <FadeUp className="stay-grid" stagger={0.15}>
        {stay.hotels.map((h, i) => (
          <div className="stay-card" key={i}>
            <h3>{h.name}</h3>
            <p>{h.details}</p>
          </div>
        ))}
      </FadeUp>
    </section>
  );
}
