"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const HeroStage = dynamic(() => import("@/components/three/hero-stage"), {
  ssr: false,
  loading: () => <div className="orb-fallback" aria-hidden="true" />,
});

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface HeroCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

export function HeroCanvas({ progressRef }: HeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canRender3D, setCanRender3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cores = navigator.hardwareConcurrency;
    const lowCores = typeof cores === "number" && cores > 0 && cores <= 2;
    const saveData =
      typeof navigator !== "undefined" &&
      "connection" in navigator &&
      Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData
      );

    setIsMobile(window.innerWidth < 768);

    if (!reduced && !lowCores && !saveData && checkWebGLSupport()) {
      const id = window.requestAnimationFrame(() => setCanRender3D(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {canRender3D ? (
        <HeroStage
          progressRef={progressRef}
          inView={inView}
          isMobile={isMobile}
          onContextLost={() => setCanRender3D(false)}
        />
      ) : (
        <div className="orb-fallback" />
      )}
    </div>
  );
}

