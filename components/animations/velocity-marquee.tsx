"use client";

import React, { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface VelocityMarqueeProps {
  children: React.ReactNode;
  className?: string;
  baseSpeed?: number;
  direction?: 1 | -1;
  flipOnScroll?: boolean;
  maxSkew?: number;
  pauseOnHover?: boolean;
}

export function VelocityMarquee({
  children,
  className = "",
  baseSpeed = 3.0,
  direction = -1,
  flipOnScroll = false,
  maxSkew = 7,
  pauseOnHover = false,
}: VelocityMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const track = trackRef.current;
      if (!container || !track) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let xPercent = direction === 1 ? -50 : 0;
        let currentDir = direction;
        let velocityBoost = 0;
        let paused = false;
        let inViewport = true;

        const setX = gsap.quickSetter(track, "xPercent");
        const setSkew = gsap.quickSetter(container, "skewX", "deg");
        const wrap = gsap.utils.wrap(-50, 0);
        const clampSkew = gsap.utils.clamp(-maxSkew, maxSkew);
        const skewProxy = { skew: 0 };

        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            if (!inViewport) return;
            const rawVel = self.getVelocity();
            const absVel = Math.min(Math.abs(rawVel), 3200);
            velocityBoost = Math.max(velocityBoost, absVel / 220);

            if (flipOnScroll && self.direction !== 0) {
              currentDir = self.direction === 1 ? -1 : 1;
            }

            const targetSkew = clampSkew(rawVel / -320);
            if (Math.abs(targetSkew) > Math.abs(skewProxy.skew)) {
              skewProxy.skew = targetSkew;
              gsap.to(skewProxy, {
                skew: 0,
                duration: 0.75,
                ease: "power3.out",
                overwrite: true,
                onUpdate: () => {
                  setSkew(skewProxy.skew);
                },
              });
            }
          },
        });

        const tick = (_time: number, deltaMs: number) => {
          if (!inViewport) return;
          const dt = Math.min(deltaMs, 50) / 1000;
          velocityBoost *= 0.92;
          if (paused) return;

          const speed = baseSpeed + velocityBoost;
          xPercent = wrap(xPercent + currentDir * speed * dt);
          setX(xPercent);
        };

        const observer =
          typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver(
                ([entry]) => {
                  inViewport = entry.isIntersecting;
                },
                { rootMargin: "120px 0px" }
              )
            : null;
        observer?.observe(container);

        gsap.ticker.add(tick);

        const onEnter = () => {
          if (pauseOnHover) paused = true;
        };
        const onLeave = () => {
          if (pauseOnHover) paused = false;
        };

        container.addEventListener("mouseenter", onEnter);
        container.addEventListener("mouseleave", onLeave);

        return () => {
          observer?.disconnect();
          gsap.ticker.remove(tick);
          st.kill();
          container.removeEventListener("mouseenter", onEnter);
          container.removeEventListener("mouseleave", onLeave);
          gsap.set(track, { clearProps: "transform" });
          gsap.set(container, { clearProps: "transform" });
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [baseSpeed, direction, flipOnScroll, maxSkew, pauseOnHover] }
  );

  return (
    <div ref={containerRef} className={cn("overflow-hidden select-none", className)}>
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

