"use client";

import { useEffect, useRef, useState } from "react";
import {
  Map,
  Target,
  BarChart3,
  User,
  MessageSquare,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useLenis } from "lenis/react";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { NAV_ITEMS } from "@/lib/portfolio-data";
import { Magnetic } from "@/components/animations/magnetic";
import { ScrollProgress } from "@/components/animations/scroll-progress";

const ICON_MAP = {
  about: User,
  skills: BarChart3,
  experience: Map,
  projects: Target,
  contact: MessageSquare,
} as const;

export function GameNavigation() {
  const [activeSection, setActiveSection] = useState<string>("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mobileOverlayRef = useRef<HTMLDivElement>(null);
  const mobileMenuOpenRef = useRef(false);
  mobileMenuOpenRef.current = isMobileMenuOpen;
  const isNavigatingRef = useRef(false);
  const navTimerRef = useRef<number | null>(null);

  const lenis = useLenis();

  // Move active pill smoothly behind the active nav wrapper (immune to Magnetic transforms)
  useEffect(() => {
    const syncPill = () => {
      const pill = pillRef.current;
      const container = navContainerRef.current;
      if (!pill || !container) return;

      const target = activeSection ? itemRefs.current[activeSection] : null;
      if (!target) {
        gsap.to(pill, { opacity: 0, duration: 0.2, overwrite: "auto" });
        return;
      }

      gsap.to(pill, {
        x: target.offsetLeft,
        width: target.offsetWidth,
        opacity: 1,
        duration: 0.42,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    syncPill();
    window.addEventListener("resize", syncPill);
    return () => window.removeEventListener("resize", syncPill);
  }, [activeSection]);

  // Smart scroll direction hide/reveal + exact pin-spacer-aware active section tracking
  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return;

      const mm = gsap.matchMedia();

      // Header entrance & scroll-direction hide/reveal
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(header, {
          y: -28,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        });

        let hidden = false;
        let lastScrolled = false;
        const dirTrigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const scrollY = self.scroll();
            const nextScrolled = scrollY > 36;
            if (nextScrolled !== lastScrolled) {
              lastScrolled = nextScrolled;
              setIsScrolled(nextScrolled);
            }

            if (mobileMenuOpenRef.current) return;
            if (scrollY > 140 && self.direction === 1 && !hidden) {
              hidden = true;
              gsap.to(header, {
                yPercent: -115,
                duration: 0.35,
                ease: "power2.out",
                overwrite: "auto",
              });
            } else if ((self.direction === -1 || scrollY <= 140) && hidden) {
              hidden = false;
              gsap.to(header, {
                yPercent: 0,
                duration: 0.35,
                ease: "power3.out",
                overwrite: "auto",
              });
            }
          },
        });

        return () => dirTrigger.kill();
      });

      // Exact section scroll-spy covering full .pin-spacer spans of pinned sections
      type SectionSpan = { id: string; start: number; end: number };
      let sectionSpans: SectionSpan[] = [];
      let cachedViewHeight = window.innerHeight;
      let cachedDocHeight = document.documentElement.scrollHeight;
      const trackedIds = ["hero", ...NAV_ITEMS.map((item) => item.id)];

      const computeSectionSpans = () => {
        const scrollY = window.scrollY;
        cachedViewHeight = window.innerHeight;
        cachedDocHeight = document.documentElement.scrollHeight;
        sectionSpans = trackedIds
          .map((id) => {
            const el = document.getElementById(id);
            if (!el) return null;
            const box = el.closest<HTMLElement>(".pin-spacer") ?? el;
            const start = box.getBoundingClientRect().top + scrollY;
            return {
              id,
              start,
              end: start + box.offsetHeight,
            };
          })
          .filter((item): item is SectionSpan => item !== null)
          .sort((a, b) => a.start - b.start);
      };

      const syncActiveSection = (scrollY: number) => {
        if (isNavigatingRef.current) return;
        if (!sectionSpans.length) computeSectionSpans();
        if (!sectionSpans.length) return;

        if (scrollY < 40) {
          setActiveSection((prev) => (prev === "" ? prev : ""));
          return;
        }

        const docBottom = cachedViewHeight + scrollY >= cachedDocHeight - 40;
        if (docBottom) {
          setActiveSection((prev) => (prev === "contact" ? prev : "contact"));
          return;
        }

        const probeY = scrollY + cachedViewHeight * 0.35;
        let currentId = "";

        for (const span of sectionSpans) {
          if (probeY >= span.start) {
            currentId = span.id === "hero" ? "" : span.id;
          } else {
            break;
          }
        }

        setActiveSection((prev) => (prev === currentId ? prev : currentId));
      };

      const cancelProgrammaticNav = () => {
        if (!isNavigatingRef.current) return;
        isNavigatingRef.current = false;
        if (navTimerRef.current !== null) {
          window.clearTimeout(navTimerRef.current);
          navTimerRef.current = null;
        }
      };

      const onRefresh = () => {
        computeSectionSpans();
        syncActiveSection(window.scrollY);
      };

      ScrollTrigger.addEventListener("refresh", onRefresh);
      window.addEventListener("wheel", cancelProgrammaticNav, { passive: true });
      window.addEventListener("touchstart", cancelProgrammaticNav, {
        passive: true,
      });
      const rafId = window.requestAnimationFrame(onRefresh);

      const spyTrigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        refreshPriority: -2,
        onUpdate: (self) => {
          syncActiveSection(self.scroll());
        },
      });

      return () => {
        cancelProgrammaticNav();
        window.cancelAnimationFrame(rafId);
        ScrollTrigger.removeEventListener("refresh", onRefresh);
        window.removeEventListener("wheel", cancelProgrammaticNav);
        window.removeEventListener("touchstart", cancelProgrammaticNav);
        spyTrigger.kill();
        mm.revert();
      };
    },
    { scope: headerRef }
  );

  // Mobile menu GSAP entrance
  useEffect(() => {
    const overlay = mobileOverlayRef.current;
    if (!overlay) return;

    if (isMobileMenuOpen) {
      lenis?.stop();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const items = overlay.querySelectorAll(".mobile-nav-item");

      if (reduced) {
        gsap.set(overlay, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        overlay,
        { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0%)" },
        {
          autoAlpha: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.42,
          ease: "power3.inOut",
        }
      );
      gsap.fromTo(
        items,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.055,
          delay: 0.14,
          ease: "power3.out",
        }
      );
    } else {
      lenis?.start();
      gsap.to(overlay, {
        autoAlpha: 0,
        duration: 0.22,
        ease: "power2.in",
      });
    }
  }, [isMobileMenuOpen, lenis]);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishNav = () => {
      isNavigatingRef.current = false;
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
    };

    const startNav = (targetActive: string, targetY: number) => {
      setActiveSection(targetActive);
      if (lenis && !reduced) {
        isNavigatingRef.current = true;
        if (navTimerRef.current !== null) {
          window.clearTimeout(navTimerRef.current);
        }
        navTimerRef.current = window.setTimeout(finishNav, 1250);
        lenis.start();
        lenis.scrollTo(targetY, {
          duration: 1.05,
          onComplete: finishNav,
        });
      } else {
        finishNav();
        window.scrollTo({
          top: targetY,
          behavior: reduced ? "auto" : "smooth",
        });
      }
    };

    if (id === "top") {
      startNav("", 0);
      return;
    }

    const rawTarget = document.getElementById(id);
    if (!rawTarget) return;
    const box = rawTarget.closest<HTMLElement>(".pin-spacer") ?? rawTarget;
    const targetY = Math.max(
      0,
      Math.ceil(box.getBoundingClientRect().top + window.scrollY) + 1
    );

    startNav(id, targetY);
  };

  return (
    <>
      <ScrollProgress />

      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
          isScrolled
            ? "bg-background/85 backdrop-blur-xl border-b border-border/80"
            : "bg-gradient-to-b from-background/80 to-transparent"
        )}
      >
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-4 sm:px-8"
        >
          <Magnetic strength={0.25}>
            <button
              onClick={() => scrollToSection("top")}
              className="flex items-center gap-2.5 text-left cursor-pointer"
              aria-label="Scroll to top"
            >
              <span className="brand-mark">&lt;</span>
              <span className="font-mono text-base sm:text-lg font-bold tracking-wider text-primary hover:text-glow transition-all">
                &lt;3ATEF/&gt;
              </span>
            </button>
          </Magnetic>

          {/* Desktop nav with sliding GSAP pill */}
          <div
            ref={navContainerRef}
            className="relative hidden md:flex items-center gap-1 rounded-full border border-border/80 bg-card/65 p-1.5 backdrop-blur-md"
          >
            <div
              ref={pillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1.5 bottom-1.5 rounded-full bg-primary/15 border border-primary/40 opacity-0"
            />
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.id as keyof typeof ICON_MAP];
              const isActive = activeSection === item.id;
              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                >
                  <Magnetic strength={0.18}>
                    <button
                      onClick={() => scrollToSection(item.id)}
                      className={cn(
                        "relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  </Magnetic>
                </div>
              );
            })}
          </div>

          <Magnetic strength={0.25} className="hidden md:inline-block">
            <button
              onClick={() => scrollToSection("contact")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-primary-foreground transition-all hover:brightness-110 glow-amber cursor-pointer"
            >
              CONNECT <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </Magnetic>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card/90 text-primary backdrop-blur-md transition-colors hover:border-primary/50 md:hidden cursor-pointer"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </nav>
      </header>

      {/* Mobile Full-Screen GSAP Overlay */}
      <div
        ref={mobileOverlayRef}
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-center bg-background/96 px-6 backdrop-blur-xl md:hidden invisible opacity-0",
          isMobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
          {NAV_ITEMS.map((item, i) => {
            const Icon = ICON_MAP[item.id as keyof typeof ICON_MAP];
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "mobile-nav-item flex items-center justify-between rounded-xl border px-5 py-4 font-mono tracking-wider transition-colors cursor-pointer",
                  isActive
                    ? "border-primary/60 bg-primary/10 text-primary glow-amber"
                    : "border-border bg-card/60 text-foreground hover:border-primary/40"
                )}
              >
                <div className="flex items-center gap-4">
                  <Icon className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <div className="text-sm font-bold uppercase">
                      {item.label}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {item.sublabel}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-primary/60">0{i + 1}</span>
              </button>
            );
          })}
          <button
            onClick={() => scrollToSection("contact")}
            className="mobile-nav-item mt-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary font-mono text-xs font-bold tracking-wider text-primary-foreground glow-amber cursor-pointer"
          >
            SEND TRANSMISSION <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}
