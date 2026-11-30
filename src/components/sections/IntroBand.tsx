import Image from "next/image";
import introPoster from "@/assets/intro-poster.webp";
import { DecoVideo } from "../DecoVideo";
import { Parallax } from "../motion/Parallax";

/** Painted Mediterranean coast band — the video drifts inside its frame as you scroll. */
export function IntroBand() {
  return (
    <div className="intro-band" aria-hidden="true">
      <Parallax className="intro-layer" speed={10} scaleFrom={1.12}>
        <Image className="intro-poster" src={introPoster} alt="" fill sizes="(max-width: 480px) 100vw, 480px" placeholder="blur" />
        <DecoVideo className="intro-video" src="/assets/intro.mp4" />
      </Parallax>
      <div className="band-fade" />
    </div>
  );
}
