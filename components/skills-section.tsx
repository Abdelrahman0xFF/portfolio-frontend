"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FaReact,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  FaGitAlt,
  FaGithub,
  FaFigma,
  FaAngular,
} from "react-icons/fa";
import { IoLogoJavascript } from "react-icons/io";
import { BiLogoTypescript } from "react-icons/bi";
import { RiTailwindCssFill } from "react-icons/ri";
import {
  SiExpress,
  SiMongodb,
  SiPostman,
  SiVercel,
  SiJsonwebtokens,
  SiDocker,
} from "react-icons/si";
import { DiMsqlServer } from "react-icons/di";
import { FcLinux } from "react-icons/fc";
import { cn } from "@/lib/utils";
import { Flip, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  ARSENAL_SKILLS,
  SKILL_CATEGORIES,
  type SkillCategory,
  type SkillMeta,
} from "@/lib/portfolio-data";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Reveal } from "@/components/animations/reveal";
import { TiltCard } from "@/components/animations/tilt-card";

const SKILL_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  HTML5: FaHtml5,
  CSS3: FaCss3Alt,
  JavaScript: IoLogoJavascript,
  TypeScript: BiLogoTypescript,
  React: FaReact,
  Angular: FaAngular,
  "Tailwind CSS": RiTailwindCssFill,
  "Node.js": FaNodeJs,
  Express: SiExpress,
  MongoDB: SiMongodb,
  "SQL Server": DiMsqlServer,
  JWT: SiJsonwebtokens,
  Git: FaGitAlt,
  GitHub: FaGithub,
  Linux: FcLinux,
  Docker: SiDocker,
  Postman: SiPostman,
  Vercel: SiVercel,
  Figma: FaFigma,
};

const CATEGORY_SHORT_TAG: Record<Exclude<SkillCategory, "all">, string> = {
  frontend: "FE",
  backend: "BE",
  tools: "OPS",
};

const CATEGORY_LABEL: Record<Exclude<SkillCategory, "all">, string> = {
  frontend: "FRONTEND",
  backend: "BACKEND",
  tools: "TOOLS & DEVOPS",
};

function SkillModuleCard({
  skill,
  index,
  isVisible,
  isActive,
  onInspect,
}: {
  skill: SkillMeta;
  index: number;
  isVisible: boolean;
  isActive: boolean;
  onInspect: (name: string) => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const Icon = SKILL_ICON_MAP[skill.name];

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-x", "-999px");
    el.style.setProperty("--spot-y", "-999px");
  };

  return (
    <button
      ref={cardRef}
      type="button"
      data-flip-id={skill.name}
      data-skill-card
      data-active={isActive ? "true" : "false"}
      aria-pressed={isActive}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => {
        if (cardRef.current) {
          rectRef.current = cardRef.current.getBoundingClientRect();
        }
        onInspect(skill.name);
      }}
      onFocus={() => onInspect(skill.name)}
      onClick={() => onInspect(skill.name)}
      style={
        {
          display: isVisible ? undefined : "none",
          "--chip-color": skill.color,
        } as React.CSSProperties
      }
      className={cn(
        "skill-module group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 sm:p-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
        "min-h-[128px] sm:min-h-[136px] select-none"
      )}
    >
      {/* Top brand catchlight hairline */}
      <div className="skill-module-rim pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl" />

      {/* Top metadata row */}
      <div className="relative z-10 flex w-full items-center justify-between font-mono text-[10px] tracking-widest">
        <span className="text-muted-foreground/80">
          {String(index + 1).padStart(2, "0")} // {CATEGORY_SHORT_TAG[skill.category]}
        </span>
        <span className="skill-module-dot h-1.5 w-1.5 rounded-full" />
      </div>

      {/* Icon + title (stacked on narrow phones to prevent truncation, horizontal on sm+) */}
      <div className="relative z-10 mt-3 flex flex-col items-start gap-2.5 sm:mt-4 sm:flex-row sm:items-center sm:gap-3">
        <div className="skill-module-icon-wrap flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl">
          {Icon && (
            <Icon
              className="h-4.5 w-4.5 sm:h-5 sm:w-5"
              style={{ color: skill.color }}
            />
          )}
        </div>
        <div className="w-full min-w-0">
          <p className="truncate font-mono text-xs sm:text-sm font-bold tracking-wide text-foreground">
            {skill.name}
          </p>
          <p className="truncate font-mono text-[10px] sm:text-[11px] text-muted-foreground">
            {skill.role}
          </p>
        </div>
      </div>
    </button>
  );
}

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>("all");
  const [inspectedName, setInspectedName] = useState<string>("React");

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterWrapRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const pillInitializedRef = useRef(false);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const inspectorBodyRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const flipTweenRef = useRef<gsap.core.Timeline | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<SkillCategory, number> = {
      all: ARSENAL_SKILLS.length,
      frontend: 0,
      backend: 0,
      tools: 0,
    };
    for (const skill of ARSENAL_SKILLS) {
      counts[skill.category] += 1;
    }
    return counts;
  }, []);

  const visibleSkills = useMemo(() => {
    if (activeCategory === "all") return ARSENAL_SKILLS;
    return ARSENAL_SKILLS.filter((skill) => skill.category === activeCategory);
  }, [activeCategory]);

  const inspectedSkill = useMemo(() => {
    const index = ARSENAL_SKILLS.findIndex((s) => s.name === inspectedName);
    const resolvedIndex = index >= 0 ? index : 0;
    return {
      skill: ARSENAL_SKILLS[resolvedIndex],
      index: resolvedIndex,
    };
  }, [inspectedName]);

  const InspectedIcon = SKILL_ICON_MAP[inspectedSkill.skill.name];

  const syncFilterPill = useCallback((immediate = false) => {
    const pill = activePillRef.current;
    const target = buttonRefs.current[activeCategory];
    if (!pill || !target) return;

    const props = {
      x: target.offsetLeft,
      y: target.offsetTop,
      width: target.offsetWidth,
      height: target.offsetHeight,
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (immediate || reduced || !pillInitializedRef.current) {
      gsap.set(pill, props);
      pillInitializedRef.current = true;
      return;
    }

    gsap.to(pill, {
      ...props,
      duration: 0.36,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    syncFilterPill();
  }, [syncFilterPill]);

  useEffect(() => {
    const wrap = filterWrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;

    let cancelled = false;
    const ro = new ResizeObserver(() => syncFilterPill(true));
    ro.observe(wrap);
    document.fonts?.ready.then(() => {
      if (!cancelled) syncFilterPill(true);
    });
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [syncFilterPill]);

  // Initial scroll entrance for visible skill modules
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = Array.from(
          grid.querySelectorAll<HTMLElement>("[data-skill-card]")
        );
        if (!cards.length) return;

        gsap.from(cards, {
          opacity: 0,
          y: 22,
          scale: 0.96,
          duration: 0.55,
          stagger: { amount: 0.42, from: "start" },
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 86%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Micro-transition when changing the inspected module
  useEffect(() => {
    const body = inspectorBodyRef.current;
    if (!body) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.fromTo(
      body,
      { opacity: 0.55, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "opacity,transform",
      }
    );
  }, [inspectedSkill.skill.name]);

  // GSAP Flip transition after category state changes DOM visibility
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    const grid = gridRef.current;
    if (!state || !grid) return;
    flipStateRef.current = null;

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-skill-card]")
    );

    flipTweenRef.current = Flip.from(state, {
      targets: cards,
      duration: 0.44,
      ease: "power3.out",
      stagger: 0.015,
      absoluteOnLeave: true,
      simple: true,
      prune: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.9, y: 12 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.018,
            ease: "power3.out",
            overwrite: true,
          }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          scale: 0.9,
          duration: 0.2,
          ease: "power2.in",
          overwrite: true,
        }),
      onComplete: () => {
        flipTweenRef.current = null;
        ScrollTrigger.refresh();
      },
    });
  }, [activeCategory]);

  const handleCategoryChange = (nextCategory: SkillCategory) => {
    if (nextCategory === activeCategory) return;

    const grid = gridRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (grid && !reduced) {
      flipTweenRef.current?.progress(1).kill();
      flipTweenRef.current = null;

      const cards = Array.from(
        grid.querySelectorAll<HTMLElement>("[data-skill-card]")
      );
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: "opacity,transform" });
      flipStateRef.current = Flip.getState(cards);
    }

    const nextVisible =
      nextCategory === "all"
        ? ARSENAL_SKILLS
        : ARSENAL_SKILLS.filter((skill) => skill.category === nextCategory);

    if (
      nextVisible.length > 0 &&
      !nextVisible.some((skill) => skill.name === inspectedName)
    ) {
      setInspectedName(nextVisible[0].name);
    }

    setActiveCategory(nextCategory);

    if (reduced) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative overflow-x-clip border-b border-border/60 bg-background px-4 py-24 sm:px-6 lg:px-12"
    >
      {/* Ambient dot matrix & tactical amber aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(var(--border)_0.8px,transparent_0.8px)] [background-size:28px_28px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_20%,color-mix(in_oklch,var(--primary)_9%,transparent),transparent_52%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* HUD Header (aligned with Experience & Projects) */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Reveal direction="down">
              <div className="mb-3 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                <span className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                  ARSENAL
                </span>
              </div>
            </Reveal>
            <SplitReveal
              as="h2"
              type="words"
              className="text-4xl font-bold tracking-tight text-foreground md:text-5xl"
            >
              Tech Stack
            </SplitReveal>
            <Reveal delay={0.08}>
              <p className="mt-2 font-mono text-sm sm:text-base text-muted-foreground">
                Technologies and tools I use to bring ideas to life
              </p>
            </Reveal>
          </div>

          <div className="hidden items-center gap-4 font-mono text-xs md:flex">
            <span className="text-muted-foreground">ACTIVE LOADOUT</span>
            <span className="rounded-lg border border-primary/35 bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary tabular-nums">
              {String(visibleSkills.length).padStart(2, "0")} /{" "}
              {String(ARSENAL_SKILLS.length).padStart(2, "0")}
            </span>
          </div>
        </header>

        {/* Category Filter Control Rail */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div
            ref={filterWrapRef}
            className="relative grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-border/80 bg-card/90 p-1.5 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-1"
          >
            <div
              ref={activePillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 rounded-xl bg-primary glow-amber"
            />
            {SKILL_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              const count = categoryCounts[category.id];
              return (
                <button
                  key={category.id}
                  ref={(el) => {
                    buttonRefs.current[category.id] = el;
                  }}
                  type="button"
                  onClick={() => handleCategoryChange(category.id)}
                  className={cn(
                    "relative z-10 inline-flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 font-mono text-[11px] font-medium transition-colors cursor-pointer sm:min-h-[38px] sm:w-auto sm:justify-start sm:px-3.5 sm:text-sm",
                    isActive
                      ? "font-bold text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="truncate">{category.name}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] tabular-nums",
                      isActive
                        ? "bg-black/20 text-primary-foreground"
                        : "bg-secondary/70 text-muted-foreground"
                    )}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground/75 lg:inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/80" />
            Hover or select module to inspect
          </span>
        </div>

        {/* Asymmetric 2-Column Tactical Armory Workspace */}
        <div className="grid items-start gap-6 lg:grid-cols-[330px_1fr] lg:gap-8">
          {/* Left Sticky Loadout Inspector Dossier */}
          <TiltCard
            maxTilt={5}
            className="order-2 overflow-hidden rounded-2xl border border-primary/30 bg-card/95 p-5 shadow-2xl shadow-black/40 lg:order-1 lg:sticky lg:top-24"
          >
            {/* Inspector header */}
            <div className="mb-4 flex items-center justify-between font-mono text-[11px] tracking-widest text-primary">
              <span>LOADOUT // INSPECTOR</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <span className="availability-dot" /> READY
              </span>
            </div>

            <div ref={inspectorBodyRef}>
              {/* Radar Icon Pedestal */}
              <div
                className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-background/60 p-5"
                style={{
                  background: `radial-gradient(ellipse at 70% 28%, ${inspectedSkill.skill.color}2e, transparent 58%), linear-gradient(145deg, ${inspectedSkill.skill.color}12, rgba(11,16,23,0.92) 72%)`,
                }}
              >
                {/* Watermark module number */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 -left-2 select-none font-mono text-[96px] font-bold leading-none text-white/[0.04]"
                >
                  {String(inspectedSkill.index + 1).padStart(2, "0")}
                </span>

                {/* Orbiting dashed radar ring */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-36 w-36 rounded-full border border-dashed opacity-35"
                  style={{ borderColor: inspectedSkill.skill.color }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-26 w-26 rounded-full border opacity-20"
                  style={{ borderColor: inspectedSkill.skill.color }}
                />

                {/* Top-right category tag */}
                <span
                  className="absolute right-3 top-3 rounded-md border px-2 py-0.5 font-mono text-[10px] tracking-wider"
                  style={{
                    color: inspectedSkill.skill.color,
                    borderColor: `${inspectedSkill.skill.color}55`,
                    backgroundColor: `${inspectedSkill.skill.color}14`,
                  }}
                >
                  {CATEGORY_LABEL[inspectedSkill.skill.category]}
                </span>

                {/* Center Emblem */}
                <div
                  className="relative z-10 flex h-18 w-18 items-center justify-center rounded-2xl border bg-card/90 shadow-lg"
                  style={{
                    borderColor: `${inspectedSkill.skill.color}66`,
                    boxShadow: `0 0 28px -4px ${inspectedSkill.skill.color}44`,
                  }}
                >
                  {InspectedIcon && (
                    <InspectedIcon
                      className="h-9 w-9"
                      style={{ color: inspectedSkill.skill.color }}
                    />
                  )}
                </div>
              </div>

              {/* Active Module Details */}
              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-bold tracking-tight text-foreground">
                    {inspectedSkill.skill.name}
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    MOD // {String(inspectedSkill.index + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs uppercase tracking-[0.14em] text-primary">
                  {inspectedSkill.skill.role}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {inspectedSkill.skill.summary}
                </p>
              </div>
            </div>

            {/* Interactive Sector Breakdown Bars */}
            <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-muted-foreground">
                <span>SECTOR DISTRIBUTION</span>
                <span>{ARSENAL_SKILLS.length} MODULES</span>
              </div>

              {(["frontend", "backend", "tools"] as const).map((sector) => {
                const count = categoryCounts[sector];
                const pct = Math.round((count / ARSENAL_SKILLS.length) * 100);
                const isSelected = activeCategory === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() =>
                      handleCategoryChange(isSelected ? "all" : sector)
                    }
                    className="group/bar block w-full text-left cursor-pointer"
                  >
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                      <span
                        className={cn(
                          "transition-colors",
                          isSelected
                            ? "font-bold text-primary"
                            : "text-muted-foreground group-hover/bar:text-foreground"
                        )}
                      >
                        {CATEGORY_LABEL[sector]}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {String(count).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/70">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          isSelected
                            ? "bg-primary glow-amber"
                            : "bg-primary/60 group-hover/bar:bg-primary"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </TiltCard>

          {/* Right Armory Grid (GSAP Flip Filtered) */}
          <div
            ref={gridRef}
            className="order-1 relative grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4 lg:order-2"
          >
            {ARSENAL_SKILLS.map((skill, index) => {
              const isVisible =
                activeCategory === "all" || skill.category === activeCategory;
              return (
                <SkillModuleCard
                  key={skill.name}
                  skill={skill}
                  index={index}
                  isVisible={isVisible}
                  isActive={inspectedSkill.skill.name === skill.name}
                  onInspect={setInspectedName}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
