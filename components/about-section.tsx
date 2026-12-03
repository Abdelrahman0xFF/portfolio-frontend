"use client";

import Image from "next/image";
import { Gamepad2, Code, Coffee, Zap } from "lucide-react";
import { ABOUT_TRAITS } from "@/lib/portfolio-data";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Reveal, RevealBatch } from "@/components/animations/reveal";
import { TiltCard } from "@/components/animations/tilt-card";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const TRAIT_ICONS = {
  "clean-code": Code,
  gamer: Gamepad2,
  fuel: Coffee,
  learner: Zap,
} as const;

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-x-clip border-b border-border/60 bg-card/30 px-4 py-24 sm:px-6 lg:px-12"
    >
      <div className="career-grid pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-14 text-center">
          <Reveal direction="down">
            <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                CHARACTER PROFILE
              </span>
            </div>
          </Reveal>
          <SplitReveal
            as="h2"
            type="words"
            className="mb-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl"
          >
            About Me
          </SplitReveal>
          <Reveal delay={0.1}>
            <p className="font-mono text-sm sm:text-base text-muted-foreground">
              Get to know the player behind the code
            </p>
          </Reveal>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
          {/* Interactive 3D Character Card */}
          <Reveal direction="right" className="relative mx-auto w-full max-w-sm">
            <TiltCard
              maxTilt={9}
              className="relative overflow-hidden rounded-2xl border border-primary/35 bg-card p-5 shadow-2xl shadow-black/40"
            >
              {/* Decorative corner markers */}
              <div className="mb-4 flex items-center justify-between font-mono text-[11px] tracking-widest text-primary">
                <span>PLAYER // 01</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="availability-dot" /> ACTIVE
                </span>
              </div>

              <div className="group relative aspect-square overflow-hidden rounded-xl border border-primary/30 bg-secondary/40">
                <Image
                  src="/3atef.png"
                  alt="Abdelrahman Ashraf - Full-Stack Developer"
                  fill
                  sizes="(max-width: 768px) 320px, 380px"
                  className="object-cover brightness-[0.82] contrast-[1.06] saturate-[0.92] transition-all duration-700 group-hover:scale-105 group-hover:brightness-[0.88]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-background/25 to-background/20" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      Abdelrahman Ashraf
                    </p>
                    <p className="font-mono text-[11px] text-primary">
                      HURGHADA, EGYPT
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 font-mono text-xs">
                <span className="text-muted-foreground">HELWAN UNIVERSITY</span>
                <span className="rounded-full bg-primary px-3.5 py-1 text-[11px] font-bold text-primary-foreground glow-amber">
                  LVL 5+ DEVELOPER
                </span>
              </div>
            </TiltCard>
          </Reveal>

          {/* Backstory (Scrubbed Word Reveal) + Staggered Traits */}
          <div className="space-y-6">
            <SpotlightCard className="p-6 sm:p-7">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                  BACKSTORY // ORIGIN
                </h3>
                <span className="font-mono text-[11px] text-muted-foreground">
                  SCROLL TO READ
                </span>
              </div>

              <SplitReveal
                as="p"
                type="words"
                scrub
                className="text-base sm:text-lg leading-relaxed text-foreground font-medium"
              >
                I&apos;m a Software Engineer based in Hurghada, Egypt, with a
                knack for crafting clean, efficient code. Currently pursuing my
                degree in Computer Engineering at Helwan University, my journey
                began with a love for gaming, which sparked my interest in
                technology and problem solving.
              </SplitReveal>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                When I&apos;m not coding, you&apos;ll find me immersed in
                open-world games like GTA and Red Dead Redemption, or fueling my
                creativity with a good cup of coffee. I&apos;m always eager to
                learn new technologies and take on challenges that push my
                boundaries.
              </p>
            </SpotlightCard>

            {/* Staggered trait cards */}
            <RevealBatch className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {ABOUT_TRAITS.map((trait) => {
                const Icon = TRAIT_ICONS[trait.id as keyof typeof TRAIT_ICONS];
                return (
                  <div key={trait.id} data-reveal>
                    <SpotlightCard className="h-full p-4 transition-transform duration-300 hover:-translate-y-1">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-mono text-[10px] tracking-widest text-primary/70">
                          TRAIT
                        </span>
                      </div>
                      <h4 className="font-mono text-sm font-bold text-foreground">
                        {trait.label}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {trait.value}
                      </p>
                    </SpotlightCard>
                  </div>
                );
              })}
            </RevealBatch>
          </div>
        </div>
      </div>
    </section>
  );
}
