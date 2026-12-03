"use client";

import React from "react";
import { Canvas } from "@react-three/fiber";
import { HeroScene } from "@/components/three/hero-scene";

interface HeroStageProps {
  progressRef: React.MutableRefObject<number>;
  inView: boolean;
  isMobile: boolean;
  onContextLost: () => void;
}

export default function HeroStage({
  progressRef,
  inView,
  isMobile,
  onContextLost,
}: HeroStageProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      gl={{
        antialias: !isMobile,
        alpha: true,
        stencil: false,
        powerPreference: "high-performance",
      }}
      frameloop={inView ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 40, near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost();
          },
          false
        );
      }}
    >
      <HeroScene
        progressRef={progressRef}
        isMobile={isMobile}
        onLowPerformance={onContextLost}
      />
    </Canvas>
  );
}

