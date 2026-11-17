"use client";

import { useRef, type CSSProperties } from "react";
import { ExternalLink, Github, Star, AlertTriangle } from "lucide-react";
import { useLenis } from "lenis/react";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { PROJECTS } from "@/lib/portfolio-data";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Reveal } from "@/components/animations/reveal";
import { TiltCard } from "@/components/animations/tilt-card";

export function ProjectsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const stepButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stackTriggerRef = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage) return;

      const mm = gsap.matchMedia();

      // Mobile (< 768px): Clean staggered vertical reveal without touching desktop 3D stack
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray<HTMLElement>(".mission-card", stage);
          if (!cards.length) return;

          gsap.set(cards, { opacity: 0, y: 28, pointerEvents: "auto" });

          const batchTriggers = ScrollTrigger.batch(cards, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity",
              });
            },
          });

          return () => {
            batchTriggers.forEach((t) => t.kill());
          };
        }
      );

      // Desktop & Tablet (>= 768px): Pinned 3D Stacked Mission Deck
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray<HTMLElement>(".mission-card", stage);
          if (cards.length < 2) return;

          const totalSteps = cards.length - 1;
          const scrollTravel = () =>
            Math.round(
              totalSteps * Math.max(270, Math.min(window.innerHeight * 0.42, 380))
            );

          let lastActiveIdx = -1;
          const syncHudIndicators = (activeIdx: number) => {
            if (activeIdx === lastActiveIdx) return;
            lastActiveIdx = activeIdx;

            if (counterRef.current) {
              counterRef.current.textContent = String(activeIdx + 1).padStart(
                2,
                "0"
              );
            }
            cards.forEach((card, idx) => {
              card.style.pointerEvents = idx === activeIdx ? "auto" : "none";
            });
            stepButtonRefs.current.forEach((btn, idx) => {
              if (!btn) return;
              const isActive = idx === activeIdx;
              btn.dataset.active = isActive ? "true" : "false";
              btn.setAttribute("aria-current", isActive ? "step" : "false");
            });
          };

          gsap.set(cards, { clearProps: "rotateX,z" });
          gsap.set(cards[0], {
            opacity: 1,
            y: 0,
            yPercent: 0,
            scale: 1,
          });
          gsap.set(cards.slice(1), {
            y: 0,
            yPercent: 104,
            scale: 0.98,
            opacity: 1,
          });

          syncHudIndicators(0);

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => `+=${scrollTravel()}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.45,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const activeIdx = Math.min(
                  totalSteps,
                  Math.max(0, Math.round(self.progress * totalSteps))
                );
                syncHudIndicators(activeIdx);
              },
            },
          });

          stackTriggerRef.current = tl.scrollTrigger ?? null;

          cards.slice(1).forEach((incomingCard, i) => {
            const stepPos = i;

            // Solid opaque card glides up inside clipped stage strictly in front (higher zIndex)
            tl.to(
              incomingCard,
              {
                yPercent: 0,
                scale: 1,
                duration: 0.95,
                ease: "power2.out",
              },
              stepPos
            );

            // Prior cards step up cleanly inside the 28px top headroom behind the incoming card
            cards.slice(0, i + 1).forEach((prevCard, prevIdx) => {
              const depth = i + 1 - prevIdx;
              if (depth > 4) return;
              const veil = prevCard.querySelector<HTMLElement>(".mission-dim-veil");

              tl.to(
                prevCard,
                {
                  scale: Math.max(0.88, 1 - depth * 0.032),
                  y: -Math.min(depth * 8, 24),
                  opacity: depth === 4 ? 0 : 1,
                  duration: 0.95,
                  ease: "none",
                },
                stepPos
              );

              if (veil) {
                tl.to(
                  veil,
                  {
                    opacity: Math.min(0.65, depth * 0.22),
                    duration: 0.95,
                    ease: "none",
                  },
                  stepPos
                );
              }
            });
          });

          if (progressRef.current) {
            gsap.set(progressRef.current, { scaleX: 0 });
            tl.to(
              progressRef.current,
              {
                scaleX: 1,
                ease: "none",
                duration: totalSteps,
              },
              0
            );
          }

          return () => {
            stackTriggerRef.current = null;
            cards.forEach((card) => {
              card.style.pointerEvents = "";
            });
            tl.kill();
          };
        }
      );

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const jumpToMission = (index: number) => {
    const st = stackTriggerRef.current;
    if (!st) return;
    const totalSteps = PROJECTS.length - 1;
    const targetY = st.start + (index / totalSteps) * (st.end - st.start);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis && !reduced) {
      lenis.scrollTo(targetY, { duration: 0.75 });
    } else {
      window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={rootRef}
      id="projects"
      className="relative border-b border-border/60 bg-background py-20 md:flex md:h-dvh md:flex-col md:justify-center md:overflow-hidden md:pt-20 md:pb-6 motion-reduce:md:block motion-reduce:md:h-auto motion-reduce:md:overflow-visible motion-reduce:md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,color-mix(in_oklch,var(--primary)_9%,transparent),transparent_48%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-4">
          <div>
            <Reveal direction="down">
              <div className="mb-2.5 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                <span className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                  MISSION LOG
                </span>
              </div>
            </Reveal>
            <SplitReveal
              as="h2"
              type="words"
              className="text-4xl font-bold tracking-tight text-foreground md:text-5xl"
            >
              Projects
            </SplitReveal>
            <p className="mt-1 font-mono text-xs sm:text-sm text-muted-foreground">
              Select a mission to view objectives and rewards
            </p>
          </div>

          <div className="hidden items-center gap-4 font-mono text-xs md:flex">
            <span className="text-muted-foreground">ACTIVE DOSSIER</span>
            <span className="rounded-lg border border-primary/35 bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary tabular-nums">
              <span ref={counterRef}>01</span> /{" "}
              {String(PROJECTS.length).padStart(2, "0")}
            </span>
          </div>
        </header>

        {/* 3D Stack Stage on md+ / Clean Grid on Mobile */}
        <div
          ref={stageRef}
          className="perspective-stage relative flex flex-col gap-6 md:block md:h-[clamp(436px,64dvh,520px)] md:w-full md:overflow-hidden motion-reduce:md:grid motion-reduce:md:h-auto motion-reduce:md:grid-cols-2 motion-reduce:md:overflow-visible"
        >
          {PROJECTS.map((project, index) => {
            const symbol =
              project.name === "Medicare" ? "+" : project.name.slice(0, 1);

            return (
              <article
                key={project.id}
                style={{ zIndex: index + 1 } as CSSProperties}
                className="mission-card md:absolute md:inset-x-0 md:top-7 md:bottom-0 md:will-change-transform motion-reduce:md:static motion-reduce:md:inset-auto"
              >
                <TiltCard
                  maxTilt={4}
                  className="group relative grid h-full overflow-hidden rounded-2xl border border-border/90 bg-card shadow-2xl shadow-black/45 md:grid-cols-[0.9fr_1.1fr]"
                >
                  {/* Dimming veil used when card recedes in the 3D stack */}
                  <div
                    aria-hidden="true"
                    className="mission-dim-veil pointer-events-none absolute inset-0 z-30 bg-background opacity-0"
                  />

                  {/* Visual Preview Half */}
                  <div
                    data-cursor="VIEW"
                    className="relative isolate flex min-h-[190px] items-center justify-center overflow-hidden border-b border-border/70 p-6 md:min-h-0 md:border-b-0 md:border-r"
                    style={{ "--project-accent": project.accent } as CSSProperties}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse at 68% 35%, ${project.accent}42, transparent 52%), linear-gradient(140deg, ${project.accent}1a, rgba(11,16,23,0.94) 70%)`,
                      }}
                    />

                    {/* Watermark index */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-8 -left-4 select-none font-mono text-[130px] md:text-[180px] font-bold leading-none text-white/[0.04]"
                    >
                      {String(project.id).padStart(2, "0")}
                    </span>

                    {/* Orbiting radar rings */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-14%] top-[-26%] aspect-square w-[65%] rounded-full border border-dashed opacity-35 transition-transform duration-700 group-hover:rotate-12"
                      style={{ borderColor: project.accent }}
                    />

                    {/* Miniature Browser/HUD Mockup */}
                    <div className="relative z-10 w-[86%] max-w-[340px] -rotate-2 overflow-hidden rounded-xl border border-white/15 bg-background/90 shadow-2xl transition-transform duration-500 group-hover:rotate-0 group-hover:scale-[1.03]">
                      <div className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3">
                        <span className="h-2 w-2 rounded-full bg-white/25" />
                        <span className="h-2 w-2 rounded-full bg-white/25" />
                        <span className="h-2 w-2 rounded-full bg-white/25" />
                        <span className="ml-2 truncate font-mono text-[9px] tracking-widest text-white/55">
                          {project.name.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-[0.42fr_1fr] gap-3 p-3.5">
                        <div className="space-y-2 border-r border-white/10 pr-2.5">
                          <div
                            className="grid aspect-square w-8 place-items-center rounded-lg font-mono text-sm font-bold text-primary-foreground"
                            style={{
                              background: `linear-gradient(145deg, ${project.accent}, ${project.accent}88)`,
                            }}
                          >
                            {symbol}
                          </div>
                          <div className="h-1 w-4/5 rounded-full bg-white/15" />
                          <div className="h-1 w-1/2 rounded-full bg-white/10" />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="h-1.5 w-2/5 rounded-full bg-white/40" />
                            <div
                              className="h-3 w-10 rounded-full"
                              style={{ backgroundColor: `${project.accent}45` }}
                            />
                          </div>
                          <div
                            className="h-12 rounded-md"
                            style={{
                              background: `linear-gradient(135deg, ${project.accent}70, ${project.accent}18)`,
                            }}
                          />
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="h-3 rounded-sm bg-white/[0.07]" />
                            <div className="h-3 rounded-sm bg-white/[0.07]" />
                            <div className="h-3 rounded-sm bg-white/[0.07]" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-4 z-10 font-mono text-[10px] tracking-widest text-white/60">
                      {project.codename}
                    </div>
                  </div>

                  {/* Details Half */}
                  <div className="flex flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tracking-wider text-primary">
                          {project.codename}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
                            project.status === "COMPLETED"
                              ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-400"
                              : "border-accent/35 bg-accent/15 text-accent"
                          )}
                        >
                          {project.status}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-bold text-foreground">
                        {project.name}
                      </h3>

                      <div className="mt-2.5 flex items-start gap-2.5 text-sm leading-snug sm:leading-relaxed text-muted-foreground">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p className="md:line-clamp-3">{project.objective}</p>
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {project.tech.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-border/80 bg-secondary/70 px-2.5 py-1 font-mono text-[11px] text-secondary-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Stats & Action Links */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3.5">
                      <div className="flex items-center gap-4 font-mono text-xs">
                        <div className="flex items-center gap-1">
                          <span className="mr-1 text-muted-foreground">
                            DIFF:
                          </span>
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3.5 w-3.5",
                                i < project.difficulty
                                  ? "fill-primary text-primary"
                                  : "text-border"
                              )}
                            />
                          ))}
                        </div>
                        <div>
                          <span className="font-bold text-primary">
                            +{project.xp.toLocaleString()}
                          </span>{" "}
                          <span className="text-muted-foreground">XP</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${project.name} on GitHub`}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                          >
                            <Github className="h-4 w-4" />
                            <span>Source</span>
                          </a>
                        )}
                        {project.live && (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${project.name} live demo`}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 font-mono text-xs font-bold text-primary-foreground transition-all hover:brightness-110"
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </article>
            );
          })}
        </div>

        {/* Scrubbed Deck Progress & Interactive Step Jump (Desktop/Tablet) */}
        <div className="mt-5 hidden md:block">
          <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10px] tracking-widest text-muted-foreground">
            <span>01 // NEXUS ACADEMY</span>
            <div className="flex items-center gap-1.5">
              {PROJECTS.map((project, idx) => (
                <button
                  key={project.id}
                  ref={(el) => {
                    stepButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  data-active={idx === 0 ? "true" : "false"}
                  aria-label={`Jump to mission ${idx + 1}: ${project.name}`}
                  onClick={() => jumpToMission(idx)}
                  className="rounded border border-border/80 bg-card/70 px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary data-[active=true]:border-primary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-[0_0_10px_var(--primary)] cursor-pointer"
                >
                  {String(idx + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
            <span>08 // GENESIS</span>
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
