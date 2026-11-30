import { welcomeText } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { SplitReveal } from "../motion/SplitReveal";

export function Welcome() {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <SectionHeading title="Welcome" titleId="welcome-title" />
      <SplitReveal className="lead" delay={0.2}>
        {welcomeText}
      </SplitReveal>
    </section>
  );
}
