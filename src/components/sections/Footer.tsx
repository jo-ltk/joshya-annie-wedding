import Image from "next/image";
import archArt from "@/assets/boda-floral-arco.webp";
import { couple, date, venue } from "@/lib/wedding";
import { ClipReveal } from "../motion/ClipReveal";
import { FadeUp } from "../motion/FadeUp";
import { WaxSeal } from "../WaxSeal";

/** Closing note. Intentionally carries no builder credit or watermark. */
export function Footer() {
  return (
    <footer className="site-footer">
      <ClipReveal className="arch" from="arch" zoom={1.1}>
        <Image src={archArt} alt="Painted garden archway with flowers" sizes="(max-width: 480px) 100vw, 480px" />
      </ClipReveal>
      <FadeUp stagger={0.15}>
        <div className="f-names">
          <span>{couple.partnerOne}</span> <span>&amp; {couple.partnerTwo}</span>
        </div>
        <div className="f-date">
          {date.weekday} · {date.long}
          <br />
          {venue.name}
        </div>
        <p className="f-small">
          Thank you for sharing in our joy. We look forward to celebrating together in Valakom, Muvattupuzha.
        </p>
      </FadeUp>
      <WaxSeal />
    </footer>
  );
}
