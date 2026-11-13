"use client";

import { HeroSection } from "@/components/hero-section";
import { GameNavigation } from "@/components/game-navigation";
import { AboutSection } from "@/components/about-section";
import { SkillsSection } from "@/components/skills-section";
import { ExperienceSection } from "@/components/experience-section";
import { ProjectsSection } from "@/components/projects-section";
import { ContactSection } from "@/components/contact-section";
import { VelocityMarquee } from "@/components/animations/velocity-marquee";
import { MARQUEE_BAND_ITEMS } from "@/lib/portfolio-data";

function KineticMarqueeBand() {
  return (
    <div
      aria-hidden="true"
      className="relative border-y border-border/70 bg-card/45 py-4 sm:py-5"
    >
      <VelocityMarquee
        baseSpeed={2.6}
        flipOnScroll
        maxSkew={7}
        className="w-full"
      >
        <div className="flex items-center gap-6 px-3 sm:gap-10 sm:px-5">
          {MARQUEE_BAND_ITEMS.map((item, idx) => (
            <div key={item} className="flex items-center gap-6 sm:gap-10">
              <span
                className={
                  idx % 2 === 0
                    ? "font-mono text-xl sm:text-3xl font-bold tracking-[0.14em] text-foreground/85"
                    : "font-mono text-xl sm:text-3xl font-bold tracking-[0.14em] text-outline-primary"
                }
              >
                {item}
              </span>
              <span className="text-primary text-sm sm:text-base">✦</span>
            </div>
          ))}
        </div>
      </VelocityMarquee>
    </div>
  );
}

export function HomeContent() {
  return (
    <main
      id="top"
      className="noise-overlay relative min-h-screen bg-background overflow-x-clip"
    >
      <GameNavigation />
      <HeroSection />
      <KineticMarqueeBand />
      <AboutSection />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
