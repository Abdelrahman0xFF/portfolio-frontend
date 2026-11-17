"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

export function TiltCard({
  children,
  className = "",
  maxTilt = 7,
  glare = true,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    gsap.set(el, { transformPerspective: 900 });
    const rxTo = gsap.quickTo(el, "rotateX", { duration: 0.35, ease: "power3.out" });
    const ryTo = gsap.quickTo(el, "rotateY", { duration: 0.35, ease: "power3.out" });
    let cachedRect: DOMRect | null = null;

    const onEnter = () => {
      cachedRect = el.getBoundingClientRect();
    };

    const onMove = (e: MouseEvent) => {
      const rect = cachedRect ?? el.getBoundingClientRect();
      cachedRect = rect;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      rxTo((0.5 - py) * maxTilt * 2);
      ryTo((px - 0.5) * maxTilt * 2);

      if (glare) {
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      }
    };

    const onLeave = () => {
      cachedRect = null;
      rxTo(0);
      ryTo(0);
    };

    el.addEventListener("mouseenter", onEnter, { passive: true });
    el.addEventListener("mousemove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [maxTilt, glare]);

  return (
    <div
      ref={cardRef}
      className={cn("tilt-card-surface relative", className)}
      {...props}
    >
      {children}
      {glare && <div className="tilt-glare" aria-hidden="true" />}
    </div>
  );
}

