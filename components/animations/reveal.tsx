"use client";

import React, { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right";
  delay?: number;
  distance?: number;
  duration?: number;
  start?: string;
}

export function Reveal({
  children,
  className = "",
  direction = "up",
  delay = 0,
  distance = 34,
  duration = 0.8,
  start = "top 86%",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const fromVars: gsap.TweenVars = { opacity: 0 };
        if (direction === "up") fromVars.y = distance;
        if (direction === "down") fromVars.y = -distance;
        if (direction === "left") fromVars.x = distance;
        if (direction === "right") fromVars.x = -distance;

        gsap.from(el, {
          ...fromVars,
          duration,
          delay,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [direction, delay, distance, duration, start] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface RevealBatchProps {
  children: React.ReactNode;
  className?: string;
  selector?: string;
  stagger?: number;
  distance?: number;
}

export function RevealBatch({
  children,
  className = "",
  selector = "[data-reveal]",
  stagger = 0.08,
  distance = 30,
}: RevealBatchProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(selector, container);
        if (!items.length) return;

        gsap.set(items, { opacity: 0, y: distance });

        const triggers = ScrollTrigger.batch(items, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          },
        });

        return () => {
          triggers.forEach((t) => t.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [selector, stagger, distance] }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

