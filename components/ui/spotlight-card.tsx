"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderSpotlightColor?: string;
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(217, 119, 6, 0.08)",
  borderSpotlightColor = "rgba(217, 119, 6, 0.35)",
  onMouseMove,
  onMouseLeave,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  function handleMouseEnter() {
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (el) {
      const rect = rectRef.current ?? el.getBoundingClientRect();
      rectRef.current = rect;
      el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  }

  function handleMouseLeave(e: React.MouseEvent<HTMLDivElement>) {
    rectRef.current = null;
    const el = cardRef.current;
    if (el) {
      el.style.setProperty("--spot-x", "-1000px");
      el.style.setProperty("--spot-y", "-1000px");
    }
    onMouseLeave?.(e);
  }

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative rounded-2xl border border-border/80 bg-card/92 transition-shadow duration-300 hover:shadow-2xl hover:shadow-primary/5",
        className
      )}
      style={
        {
          "--spot-x": "-1000px",
          "--spot-y": "-1000px",
        } as React.CSSProperties
      }
      {...props}
    >
      {/* Outer border spotlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at var(--spot-x) var(--spot-y), ${borderSpotlightColor}, transparent 80%)`,
        }}
      />

      {/* Inner surface spotlight */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(380px circle at var(--spot-x) var(--spot-y), ${spotlightColor}, transparent 80%)`,
        }}
      />

      {/* Top subtle rim highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />

      {/* Content wrapper */}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

