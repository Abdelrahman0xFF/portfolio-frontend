"use client";

import React, { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

interface SplitRevealProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  type?: "chars" | "words" | "lines";
  mask?: "chars" | "words" | "lines";
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  triggerOnLoad?: boolean;
  waitForPreloader?: boolean;
  scrub?: boolean;
  start?: string;
}

export function SplitReveal({
  children,
  as: Tag = "div",
  type = "lines",
  mask,
  className = "",
  delay = 0,
  stagger,
  duration = 0.75,
  triggerOnLoad = false,
  waitForPreloader = false,
  scrub = false,
  start = "top 85%",
}: SplitRevealProps) {
  const elRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const effectiveMask = mask ?? (type === "chars" ? "lines" : type);
        const defaultStagger =
          stagger ?? (type === "chars" ? 0.02 : type === "words" ? 0.04 : 0.09);

        let activeTween: gsap.core.Tween | null = null;
        let removeListener: (() => void) | null = null;

        const split = SplitText.create(el, {
          type: type === "chars" ? "lines,chars" : type,
          mask: effectiveMask,
          autoSplit: true,
          aria: "auto",
          onSplit: (self) => {
            const targets =
              type === "chars"
                ? self.chars
                : type === "words"
                ? self.words
                : self.lines;

            if (!targets.length) return;

            if (scrub) {
              activeTween = gsap.fromTo(
                targets,
                { opacity: 0.18 },
                {
                  opacity: 1,
                  stagger: defaultStagger,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top 78%",
                    end: "bottom 42%",
                    scrub: true,
                  },
                }
              );
              return activeTween;
            }

            if (triggerOnLoad) {
              const alreadyDone =
                typeof window !== "undefined" &&
                (window.__preloaderDone ||
                  sessionStorage.getItem("3atef-intro") === "true");

              activeTween = gsap.from(targets, {
                yPercent: 112,
                opacity: 0,
                duration,
                stagger: defaultStagger,
                delay,
                ease: "power4.out",
                paused: waitForPreloader && !alreadyDone,
              });

              if (waitForPreloader && !alreadyDone) {
                const tweenRef = activeTween;
                const handler = () => {
                  tweenRef.play();
                  window.removeEventListener("preloader:done", handler);
                };
                window.addEventListener("preloader:done", handler);
                removeListener = () =>
                  window.removeEventListener("preloader:done", handler);
              }

              return activeTween;
            }

            activeTween = gsap.from(targets, {
              yPercent: 110,
              opacity: 0,
              duration,
              stagger: defaultStagger,
              delay,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
              },
              onComplete: () => {
                split.revert();
              },
            });
            return activeTween;
          },
        });

        return () => {
          removeListener?.();
          activeTween?.kill();
          split.revert();
        };
      });

      return () => mm.revert();
    },
    {
      scope: elRef,
      dependencies: [
        type,
        mask,
        delay,
        stagger,
        duration,
        triggerOnLoad,
        waitForPreloader,
        scrub,
        start,
      ],
    }
  );

  return (
    <Tag ref={elRef as React.RefObject<never>} className={className}>
      {children}
    </Tag>
  );
}

