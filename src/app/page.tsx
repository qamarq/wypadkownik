import Image from "next/image";

import HeroImage from "@/../public/hero_zus.png";
import { BorderBeam } from "@/components/ui/border-beam";
import { Particles } from "@/components/ui/particles";
import { cn } from "@/lib/utils";

import { HomeChatStarter } from "./home-chat-starter";

export default function Page() {
  return (
    <main className="w-full flex-1 overflow-hidden">
      <section
        id="hero"
        className="relative mx-auto mt-10 max-w-7xl px-2 text-center md:mt-20 md:px-8"
      >
        <div className="animate-fade-in-2 z-10 flex items-center justify-center opacity-0 [--animation-delay:1000ms]">
          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-400">
            Witaj na stronie ZUS | Wypadkownik!
          </span>
        </div>
        <h1
          className={cn(
            "animate-fade-in-2 to-primary bg-linear-to-br from-emerald-300 bg-clip-text py-5 text-9xl font-black text-transparent opacity-0 [--animation-delay:200ms]",
          )}
        >
          Wypadkownik<span className="text-4xl">®</span>
        </h1>
        <p className="animate-fade-in-2 text-muted-foreground mb-2 font-mono text-lg tracking-tight text-balance opacity-0 [--animation-delay:400ms] md:text-xl">
          Wypełnij szybko i przyjemnie formularz zgłoszenia wypadku przy pracy
        </p>
        <div className="mt-10 flex items-center justify-center gap-2">
          <div className="w-full max-w-3xl">
            <HomeChatStarter />
          </div>
        </div>

        <div className="animate-fade-up relative mt-32 opacity-0 [--animation-delay:400ms] perspective-[2000px] after:absolute after:inset-0 after:z-20 after:[background:linear-gradient(to_top,#f1f5f9_30%,transparent)]">
          <div className="bg-opacity-[0.01] before:animate-image-glow rounded-lg border border-white/5 before:absolute before:top-0 before:bottom-1/2 before:left-0 before:h-full before:w-full before:bg-[linear-gradient(to_bottom,#2f81f5,#2f81f5,transparent_40%)] before:opacity-0 before:filter-[blur(180px)]">
            <BorderBeam size={250} duration={12} />
            <Image
              src={HeroImage}
              priority={true}
              unoptimized
              width={1080}
              height={720}
              alt="Hero Image"
              className="relative h-full w-full rounded-lg border object-contain"
            />
          </div>
        </div>
        <Particles
          className="animate-fade-up absolute inset-0 -z-10 opacity-0 [--animation-delay:400ms]"
          quantity={80}
          ease={40}
          color={"#00923f"}
          refresh
        />
      </section>
      {/* <TrustedSection /> */}
      <div className="h-32 w-full"></div>
      <div className="after:border-border after:bg-background pointer-events-none relative -z-2 mx-auto my-[-18.8rem] h-200 overflow-hidden mask-[radial-gradient(ellipse_at_center_center,#000,transparent_50%)] [--color:#e11d48] before:absolute before:inset-0 before:h-full before:w-full before:bg-[radial-gradient(circle_at_bottom_center,var(--color),transparent_70%)] before:opacity-40 after:absolute after:top-1/2 after:-left-1/2 after:aspect-[1/0.7] after:w-[200%] after:rounded-[50%] after:border-t"></div>
    </main>
  );
}
