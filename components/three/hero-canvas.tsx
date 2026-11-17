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
  const [tabVisible, setTabVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cores = navigator.hardwareConcurrency;
    const lowCores = typeof cores === "number" && cores > 0 && cores <= 2;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowMemory = typeof deviceMemory === "number" && deviceMemory <= 2;
    const saveData =
      typeof navigator !== "undefined" &&
      "connection" in navigator &&
      Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData
      );

    const mobileMq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mobileMq.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mobileMq.addEventListener("change", onMobileChange);

    let rafId: number | null = null;
    let removePreloaderListener: (() => void) | null = null;

    if (!reduced && !lowCores && !lowMemory && !saveData && checkWebGLSupport()) {
      const mount3D = () => {
        rafId = window.requestAnimationFrame(() => setCanRender3D(true));
      };

      const preloaderDone =
        window.__preloaderDone ||
        sessionStorage.getItem("3atef-intro") === "true";

      if (preloaderDone) {
        mount3D();
      } else {
        const onDone = () => {
          window.removeEventListener("preloader:done", onDone);
          mount3D();
        };
        window.addEventListener("preloader:done", onDone);
        removePreloaderListener = () =>
          window.removeEventListener("preloader:done", onDone);
      }
    }

    return () => {
      mobileMq.removeEventListener("change", onMobileChange);
      removePreloaderListener?.();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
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
          inView={inView && tabVisible}
          isMobile={isMobile}
          onContextLost={() => setCanRender3D(false)}
        />
      ) : (
        <div className="orb-fallback" />
      )}
    </div>
  );
}

