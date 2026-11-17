"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "@/lib/gsap";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const maxScrollRef = useRef<number>(0);

  const measureMaxScroll = useCallback(() => {
    maxScrollRef.current = Math.max(
      0,
      Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      ) - window.innerHeight
    );
  }, []);

  const updateProgress = useCallback((scrollPos?: number) => {
    const bar = barRef.current;
    if (!bar) return;

    const maxScroll = maxScrollRef.current;
    const currentScroll =
      typeof scrollPos === "number" ? scrollPos : window.scrollY;
    const progress =
      maxScroll > 0 ? Math.min(1, Math.max(0, currentScroll / maxScroll)) : 0;

    bar.style.transform = `scaleX(${progress})`;
  }, []);

  const lenis = useLenis(
    (instance) => {
      updateProgress(instance.scroll);
    },
    [updateProgress]
  );

  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useEffect(() => {
    const getCurrentScroll = () =>
      lenisRef.current?.isScrolling ? lenisRef.current.scroll : window.scrollY;

    const handleSync = () => {
      measureMaxScroll();
      updateProgress(getCurrentScroll());
    };

    const handleWindowScroll = () => {
      if (!lenisRef.current?.isScrolling) {
        updateProgress(window.scrollY);
      }
    };

    handleSync();
    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    window.addEventListener("resize", handleSync, { passive: true });
    ScrollTrigger.addEventListener("refresh", handleSync);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleSync)
        : null;
    resizeObserver?.observe(document.documentElement);
    if (document.body) {
      resizeObserver?.observe(document.body);
    }

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) handleSync();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", handleWindowScroll);
      window.removeEventListener("resize", handleSync);
      ScrollTrigger.removeEventListener("refresh", handleSync);
      resizeObserver?.disconnect();
    };
  }, [measureMaxScroll, updateProgress]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full origin-left bg-primary shadow-[0_0_10px_var(--primary)] will-change-transform"
      />
    </div>
  );
}

