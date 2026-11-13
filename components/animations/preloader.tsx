"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";

export const PRELOADER_DONE_EVENT = "preloader:done";

declare global {
  interface Window {
    __preloaderDone?: boolean;
  }
}

export function markPreloaderDone() {
  if (typeof window === "undefined") return;
  window.__preloaderDone = true;
  window.dispatchEvent(new CustomEvent(PRELOADER_DONE_EVENT));
}

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen = sessionStorage.getItem("3atef-intro") === "true";

    if (reduced || alreadySeen) {
      markPreloaderDone();
      return;
    }

    window.__preloaderDone = false;
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const root = rootRef.current;
    const topCurtain = topCurtainRef.current;
    const bottomCurtain = bottomCurtainRef.current;
    const content = contentRef.current;
    const countEl = countRef.current;
    const barEl = barRef.current;
    if (!root || !topCurtain || !bottomCurtain || !content || !countEl || !barEl) {
      return;
    }

    lenisRef.current?.stop();

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem("3atef-intro", "true");
        lenisRef.current?.start();
        setVisible(false);
      },
    });

    tl.fromTo(
      content,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" },
      0
    )
      .to(
        counter,
        {
          value: 100,
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate: () => {
            countEl.textContent = String(Math.round(counter.value)).padStart(3, "0");
          },
        },
        0.04
      )
      .to(
        barEl,
        {
          scaleX: 1,
          duration: 0.85,
          ease: "power2.inOut",
        },
        0.04
      )
      .to(
        content,
        {
          opacity: 0,
          y: -14,
          scale: 0.96,
          duration: 0.22,
          ease: "power2.in",
          onComplete: () => {
            markPreloaderDone();
          },
        },
        0.92
      )
      .to(
        topCurtain,
        {
          yPercent: -100,
          duration: 0.5,
          ease: "power4.inOut",
        },
        1.0
      )
      .to(
        bottomCurtain,
        {
          yPercent: 100,
          duration: 0.5,
          ease: "power4.inOut",
        },
        1.0
      );

    return () => {
      tl.kill();
      lenisRef.current?.start();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden"
    >
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-background border-b border-primary/25 will-change-transform"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-background border-t border-primary/25 will-change-transform"
      />

      <div
        ref={contentRef}
        className="relative z-10 flex w-full max-w-xs flex-col items-center gap-5 px-6 text-center"
      >
        <div className="flex items-center gap-3">
          <span className="brand-mark">&lt;</span>
          <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-primary text-glow">
            &lt;3ATEF/&gt;
          </span>
        </div>

        <div className="w-full space-y-2">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-border/70">
            <div
              ref={barRef}
              className="h-full w-full origin-left scale-x-0 bg-primary shadow-[0_0_12px_var(--primary)]"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
            <span>SYSTEM_BOOT</span>
            <span className="text-primary tabular-nums">
              <span ref={countRef}>000</span>%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

