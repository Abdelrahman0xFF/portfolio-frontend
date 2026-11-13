"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type CursorState = "default" | "hover" | "text" | "view";

export default function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const dotCoreRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    const dotCore = dotCoreRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !dotCore || !label) return;

    const rootEl = document.documentElement;
    rootEl.classList.add("has-custom-cursor");

    const ringX = gsap.quickTo(ring, "x", { duration: 0.16, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.16, ease: "power3.out" });

    let visible = false;
    let isTouchMode = false;
    let currentState: CursorState = "default";

    const show = () => {
      if (isTouchMode) {
        isTouchMode = false;
        rootEl.classList.add("has-custom-cursor");
      }
      if (visible) return;
      visible = true;
      gsap.to([ring, dot], { opacity: 1, duration: 0.18, overwrite: "auto" });
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      gsap.to([ring, dot], { opacity: 0, duration: 0.18, overwrite: "auto" });
    };

    const setCursorState = (nextState: CursorState, text = "") => {
      if (nextState === currentState && label.textContent === text) return;
      currentState = nextState;
      ring.dataset.state = nextState;
      dot.dataset.state = nextState;
      label.textContent = text;

      gsap.to(dotCore, {
        opacity: nextState === "view" ? 0 : 1,
        scale: nextState === "hover" ? 1.25 : nextState === "text" ? 0.85 : 1,
        duration: 0.14,
        overwrite: "auto",
      });
    };

    const updateTargetState = (target: HTMLElement | null) => {
      const viewTarget = target?.closest<HTMLElement>("[data-cursor]");
      if (viewTarget) {
        setCursorState("view", viewTarget.dataset.cursor || "VIEW");
        return;
      }

      if (target?.closest("input, textarea, [contenteditable='true']")) {
        setCursorState("text", "");
        return;
      }

      if (
        target?.closest(
          "a, button, select, [role='button'], .cursor-pointer, .skill-module"
        )
      ) {
        setCursorState("hover", "");
        return;
      }

      setCursorState("default", "");
    };

    const movePointer = (clientX: number, clientY: number, target: HTMLElement | null) => {
      show();
      // Zero-lag direct transform for the core dot so it feels native & crisp
      dot.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
      ringX(clientX);
      ringY(clientY);
      updateTargetState(target);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        isTouchMode = true;
        rootEl.classList.remove("has-custom-cursor");
        hide();
        return;
      }
      movePointer(e.clientX, e.clientY, e.target as HTMLElement | null);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isTouchMode) return;
      movePointer(e.clientX, e.clientY, e.target as HTMLElement | null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      gsap.to(ring, { scale: 0.82, duration: 0.1, overwrite: "auto" });
      gsap.to(dotCore, { scale: 0.72, duration: 0.1, overwrite: "auto" });
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      gsap.to(ring, {
        scale: 1,
        duration: 0.22,
        ease: "back.out(2.2)",
        overwrite: "auto",
      });
      gsap.to(dotCore, {
        scale:
          currentState === "hover" ? 1.25 : currentState === "text" ? 0.85 : 1,
        duration: 0.18,
        overwrite: "auto",
      });
    };

    const onBlur = () => hide();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("mouseleave", hide);

    return () => {
      rootEl.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("mouseleave", hide);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        className="cursor-ring"
        data-state="default"
        aria-hidden="true"
      >
        <span className="cursor-reticle-ticks" />
        <span
          ref={labelRef}
          className="relative z-10 font-mono text-[10px] font-bold tracking-[0.14em] uppercase"
        />
      </div>
      <div
        ref={dotRef}
        className="cursor-dot"
        data-state="default"
        aria-hidden="true"
      >
        <span ref={dotCoreRef} className="cursor-dot-core" />
      </div>
    </>
  );
}
