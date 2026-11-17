"use client";

import { useRef } from "react";
import { Check, Calendar, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { gsap, useGSAP } from "@/lib/gsap";
import { EXPERIENCES } from "@/lib/portfolio-data";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Reveal, RevealBatch } from "@/components/animations/reveal";

export function ExperienceSection() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;

      const mm = gsap.matchMedia();

      // Desktop: Horizontal Scroll Pin with 3D Perspective Chapter Cards
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const panels = gsap.utils.toArray<HTMLElement>(".exp-panel", track);
          const getDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);

          const horizontalTween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => `+=${getDistance()}`,
              pin: true,
              scrub: 0.85,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          if (progressRef.current) {
            gsap.to(progressRef.current, {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: () => `+=${getDistance()}`,
                scrub: 0.85,
                invalidateOnRefresh: true,
              },
            });
          }

          panels.forEach((panel) => {
            const card = panel.querySelector<HTMLElement>(".exp-card-surface");
            const bgNum = panel.querySelector<HTMLElement>(".exp-bg-num");

            if (card) {
              gsap.fromTo(
                card,
                {
                  rotateY: -18,
                  z: -80,
                  opacity: 0.4,
                  transformPerspective: 1100,
                },
                {
                  rotateY: 0,
                  z: 0,
                  opacity: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: panel,
                    containerAnimation: horizontalTween,
                    start: "left 88%",
                    end: "left 45%",
                    scrub: true,
                  },
                }
              );
            }

            if (bgNum) {
              gsap.fromTo(
                bgNum,
                { x: 32 },
                {
                  x: -32,
                  ease: "none",
                  scrollTrigger: {
                    trigger: panel,
                    containerAnimation: horizontalTween,
                    start: "left right",
                    end: "right left",
                    scrub: true,
                  },
                }
              );
            }
          });
        }
      );

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <section
      ref={rootRef}
      id="experience"
      className="relative border-b border-border/60 bg-card/25 py-20 lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:overflow-hidden lg:pt-20 lg:pb-6"
    >
      <div className="career-grid pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col justify-center px-4 sm:px-8 lg:px-0">
        {/* Header */}
        <header className="mb-10 lg:mb-8 lg:px-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Reveal direction="down">
                <div className="mb-3 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-1.5">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  <span className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                    STORY PROGRESSION
                  </span>
                </div>
              </Reveal>
              <SplitReveal
                as="h2"
                type="words"
                className="text-4xl font-bold tracking-tight text-foreground md:text-5xl"
              >
                Experience
              </SplitReveal>
              <p className="mt-2 font-mono text-sm text-muted-foreground">
                The chapters of my development journey
              </p>
            </div>

            <div className="hidden items-center gap-2 pb-1 font-mono text-xs uppercase tracking-[0.16em] text-primary/80 lg:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              Scroll to progress story →
            </div>
          </div>
        </header>

        {/* Desktop Horizontal Pinned Track / Mobile Vertical Timeline */}
        <RevealBatch
          selector=".exp-mobile-card"
          className="relative"
        >
          {/* Mobile vertical timeline rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-3 top-2 w-px bg-border lg:hidden"
          />

          <div
            ref={trackRef}
            className="flex flex-col gap-6 pl-8 lg:w-max lg:flex-row lg:gap-8 lg:pl-[14vw] lg:pr-[14vw]"
          >
            {EXPERIENCES.map((exp) => (
              <article
                key={exp.code}
                className="exp-panel exp-mobile-card relative w-full lg:w-[min(66vw,740px)] lg:shrink-0"
              >
                {/* Mobile timeline dot */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[26px] top-7 h-3.5 w-3.5 rounded-full border-2 lg:hidden",
                    exp.status === "CURRENT QUEST"
                      ? "border-primary bg-primary shadow-[0_0_10px_var(--primary)]"
                      : "border-muted-foreground bg-background"
                  )}
                />

                <div className="exp-card-surface relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/95 p-6 shadow-xl shadow-black/30 transition-colors hover:border-primary/45 sm:p-8 lg:min-h-[380px] will-change-transform">
                  {/* Giant watermark number */}
                  <div
                    aria-hidden="true"
                    className="exp-bg-num pointer-events-none absolute right-6 top-1 select-none font-mono text-[88px] sm:text-[128px] font-bold leading-none text-primary/[0.07]"
                  >
                    {exp.code}
                  </div>

                  <div className="relative z-10">
                    {/* Chapter + Status */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs font-bold tracking-wider text-primary">
                        {exp.chapter.toUpperCase()}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider",
                          exp.status === "CURRENT QUEST"
                            ? "border-primary/40 bg-primary/15 text-primary"
                            : "border-border bg-secondary/70 text-secondary-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            exp.status === "CURRENT QUEST"
                              ? "bg-primary animate-pulse"
                              : "bg-muted-foreground"
                          )}
                        />
                        {exp.status}
                      </span>
                    </div>

                    {/* Title & Meta */}
                    <h3 className="text-2xl sm:text-3xl font-bold text-foreground">
                      {exp.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs sm:text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-primary" />
                        {exp.company}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-primary/90">
                        <Calendar className="h-3.5 w-3.5" />
                        {exp.period}
                      </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                      {exp.description}
                    </p>
                  </div>

                  {/* Achievements */}
                  <div className="relative z-10 mt-6 flex flex-wrap gap-2.5 border-t border-border/70 pt-4">
                    {exp.achievements.map((achievement) => (
                      <span
                        key={achievement}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/60 px-3 py-1.5 font-mono text-xs text-foreground"
                      >
                        <Check className="h-3.5 w-3.5 text-primary" />
                        {achievement}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </RevealBatch>

        {/* Desktop Scrubbed Progress Rail */}
        <div className="mt-8 hidden px-16 lg:block">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-widest text-muted-foreground">
            <span>CH 01 // HELWAN</span>
            <span className="text-primary">TIMELINE PROGRESS</span>
            <span>CH 04 // DEPI</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0 bg-primary shadow-[0_0_12px_var(--primary)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
