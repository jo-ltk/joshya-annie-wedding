import { couple, parents, welcomeText } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { SplitReveal } from "../motion/SplitReveal";

export function Welcome() {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <SectionHeading title="Welcome" titleId="welcome-title" />
      <SplitReveal className="lead" delay={0.2}>
        {welcomeText}
      </SplitReveal>
      {[
        { name: couple.partnerOne, ...parents.joshya },
        { name: couple.partnerTwo, ...parents.annie },
      ].map((p) => (
        <p className="welcome-parents" key={p.name}>
          <span className="welcome-parents-name">{p.name}</span>
          <span className="welcome-parents-rel">{p.relation}</span>
          <span className="welcome-parents-names">{p.names}</span>
        </p>
      ))}
    </section>
  );
}
