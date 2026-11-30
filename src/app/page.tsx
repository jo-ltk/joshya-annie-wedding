import { DesktopStage } from "@/components/DesktopStage";
import { EnvelopeCover } from "@/components/EnvelopeCover";
import { InviteProvider } from "@/components/InviteProvider";
import { MusicButton } from "@/components/MusicButton";
import { Petals } from "@/components/Petals";
import { Toast } from "@/components/Toast";
import { TouchBloom } from "@/components/TouchBloom";
import { Celebration } from "@/components/sections/Celebration";
import { Countdown } from "@/components/sections/Countdown";
import { DressCode } from "@/components/sections/DressCode";
import { Finale } from "@/components/sections/Finale";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { IntroBand } from "@/components/sections/IntroBand";
import { LittleNote } from "@/components/sections/LittleNote";
import { Story } from "@/components/sections/Story";
import { Travel } from "@/components/sections/Travel";
import { TheDay } from "@/components/sections/TheDay";
import { Welcome } from "@/components/sections/Welcome";
import { WhereToStay } from "@/components/sections/WhereToStay";

export default function Home() {
  return (
    <InviteProvider>
      <EnvelopeCover />
      <DesktopStage />

      <main className="column">
        <Hero />
        <IntroBand />
        <Welcome />
        <Countdown />
        <Story />
        <Celebration />
        <TheDay />
        <Travel />
        <DressCode />
        <WhereToStay />
        <LittleNote />
        <Finale />
        <Footer />
      </main>

      <MusicButton />
      <Toast />
      <Petals />
      <TouchBloom />
    </InviteProvider>
  );
}
