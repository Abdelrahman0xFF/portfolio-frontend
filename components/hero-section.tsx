"use client";

import { useRef } from "react";
import { ChevronDown, ArrowUpRight, MapPin, Terminal } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { HERO_STATS } from "@/lib/portfolio-data";
import { HeroCanvas } from "@/components/three/hero-canvas";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Magnetic } from "@/components/animations/magnetic";
import { TiltCard } from "@/components/animations/tilt-card";

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);
  const progressRef = useRef<number>(0);
  const lenis = useLenis();

  const scrollTo = (id: string) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.getElementById(id);
    const box = el?.closest<HTMLElement>(".pin-spacer") ?? el;
    if (!box) return;

    const targetY = Math.max(
      0,
      Math.ceil(box.getBoundingClientRect().top + window.scrollY) + 1
    );

    if (lenis && !reduced) {
      lenis.scrollTo(targetY, { duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
    }
  };

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const playEntrance = () => {
          gsap.fromTo(
            ".hero-stagger",
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        };

        const alreadyDone =
          typeof window !== "undefined" &&
          (window.__preloaderDone ||
            sessionStorage.getItem("3atef-intro") === "true");

        let removeListener: (() => void) | undefined;
        if (alreadyDone) {
          playEntrance();
        } else {
          gsap.set(".hero-stagger", { opacity: 0, y: 24 });
          const handler = () => {
            playEntrance();
            window.removeEventListener("preloader:done", handler);
          };
          window.addEventListener("preloader:done", handler);
          removeListener = () =>
            window.removeEventListener("preloader:done", handler);
        }

        // Scroll-driven depth parallax & 3D orb distortion feed
        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              progressRef.current = self.progress;
            },
          },
        });

        scrollTl
          .to(".hero-copy-layer", { yPercent: -24, opacity: 0.12, ease: "none" }, 0)
          .to(".hero-stats-layer", { yPercent: -42, ease: "none" }, 0);

        return () => {
          removeListener?.();
          scrollTl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative flex min-h-dvh flex-col justify-center overflow-hidden bg-background px-5 pb-14 pt-28 sm:px-8 lg:px-12"
    >
      {/* 3D WebGL Amber Orb & Particle Starfield (Lazy loaded + capability gated) */}
      <HeroCanvas progressRef={progressRef} />

      {/* Readability gradient veil on the left behind copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_24%_48%,oklch(0.12_0.01_250_/_0.82)_0%,transparent_66%)]"
      />

      {/* Corner HUD brackets (signature d53c572 detail) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-20 z-[1] hidden h-16 w-16 border-l-2 border-t-2 border-primary/25 sm:left-8 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-20 z-[1] hidden h-16 w-16 border-r-2 border-t-2 border-primary/25 sm:right-8 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-4 z-[1] hidden h-16 w-16 border-b-2 border-l-2 border-primary/25 sm:left-8 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-4 z-[1] hidden h-16 w-16 border-b-2 border-r-2 border-primary/25 sm:right-8 sm:block"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        {/* Left Editorial-HUD Column */}
        <div className="hero-copy-layer will-change-transform">
          <div className="hero-stagger mb-5 inline-flex items-center gap-2.5 rounded-lg border border-primary/40 bg-primary/10 px-4 py-1.5 font-mono text-xs tracking-[0.18em] text-primary backdrop-blur-sm">
            <span className="availability-dot" />
            <span>WELCOME, PLAYER</span>
          </div>

          <SplitReveal
            as="h1"
            type="chars"
            triggerOnLoad
            waitForPreloader
            className="text-[clamp(2.65rem,6.5vw,5.4rem)] font-bold leading-[0.95] tracking-tight text-foreground"
          >
            Abdelrahman{" "}
            <span className="text-primary text-glow">Ashraf</span>
          </SplitReveal>

          <div className="hero-stagger mt-5 flex flex-wrap items-center gap-3 font-mono text-base sm:text-xl text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 text-primary">
              <Terminal className="h-4 w-4" />
              CLASS:
            </span>
            <span className="text-foreground text-glow">Software Engineer</span>
          </div>

          <p className="hero-stagger mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Computer Engineering student at Helwan University crafting clean,
            scalable, high-performance web applications from Hurghada, Egypt.
          </p>

          {/* Actions */}
          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
            <Magnetic strength={0.28}>
              <button
                onClick={() => scrollTo("about")}
                className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-primary px-7 py-3.5 font-mono text-sm font-bold tracking-wider text-primary-foreground glow-amber transition-all hover:brightness-110 cursor-pointer"
              >
                <span>START GAME</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={0.24}>
              <button
                onClick={() => scrollTo("projects")}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-border bg-card/70 px-6 py-3.5 font-mono text-sm tracking-wider text-foreground backdrop-blur-md transition-colors hover:border-primary/60 hover:text-primary cursor-pointer"
              >
                MISSION LOG
              </button>
            </Magnetic>
          </div>

          {/* Socials + Location */}
          <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3 text-muted-foreground">
            <Magnetic strength={0.25}>
              <a
                href="https://github.com/Abdelrahman0xFF"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card/60 backdrop-blur-sm transition-colors hover:border-primary/50 hover:text-primary"
              >
                <FaGithub className="h-[18px] w-[18px]" />
              </a>
            </Magnetic>
            <Magnetic strength={0.25}>
              <a
                href="https://www.linkedin.com/in/abdelrahman-ashraf-fathey"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card/60 backdrop-blur-sm transition-colors hover:border-primary/50 hover:text-primary"
              >
                <FaLinkedin className="h-[18px] w-[18px]" />
              </a>
            </Magnetic>
            <span className="h-5 w-px bg-border" />
            <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm">
              <MapPin className="h-4 w-4 text-primary" /> Hurghada, Egypt
            </span>
          </div>
        </div>

        {/* Right HUD Stats Row (floats cleanly below/beside the 3D orb) */}
        <div className="hero-stats-layer grid grid-cols-3 gap-2.5 sm:gap-3.5 lg:self-end lg:pb-4 will-change-transform">
          {HERO_STATS.map((stat, idx) => (
            <TiltCard
              key={stat.label}
              maxTilt={8}
              className="hero-stagger rounded-xl border border-primary/25 bg-card/70 p-3.5 sm:p-4 backdrop-blur-md transition-colors hover:border-primary/55"
            >
              <p className="font-mono text-[10px] tracking-widest text-muted-foreground">
                0{idx + 1} // STAT
              </p>
              <div className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-primary text-glow">
                {stat.label}
              </div>
              <div className="font-mono text-xs sm:text-sm text-foreground/85">
                {stat.value}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => scrollTo("about")}
        aria-label="Scroll to Character Profile"
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary md:inline-flex cursor-pointer"
      >
        <span>SCROLL TO EXPLORE</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-primary" />
      </button>
    </section>
  );
}
