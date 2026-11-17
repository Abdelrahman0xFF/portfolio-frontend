"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  ORB_FRAGMENT_SHADER,
  ORB_VERTEX_SHADER,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  createOrbUniforms,
} from "@/components/three/orb-material";

interface HeroSceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  onLowPerformance?: () => void;
}

export function HeroScene({
  progressRef,
  isMobile,
  onLowPerformance,
}: HeroSceneProps) {
  const orbGroupRef = useRef<THREE.Group>(null);
  const orbMeshRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const { gl, camera } = useThree();
  const uniforms = useMemo(() => createOrbUniforms(), []);

  const particleCount = isMobile ? 160 : 480;

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
      uColor: { value: new THREE.Color("#ec962b") },
    }),
    [gl]
  );

  const particleAttributes = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.6 + Math.random() * 5.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 0.8;

      scales[i] = 0.45 + Math.random() * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, scales, phases };
  }, [particleCount]);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerSmooth = useRef({ x: 0, y: 0 });
  const scrollSmooth = useRef(0);
  const slowFramesRef = useRef(0);
  const fallbackTriggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, rawDelta) => {
    if (!fallbackTriggeredRef.current && onLowPerformance) {
      if (rawDelta > 0.055 && rawDelta < 0.25) {
        slowFramesRef.current += 1;
        if (slowFramesRef.current >= 36) {
          fallbackTriggeredRef.current = true;
          onLowPerformance();
          return;
        }
      } else if (rawDelta <= 0.04) {
        slowFramesRef.current = Math.max(0, slowFramesRef.current - 2);
      }
    }

    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    scrollSmooth.current = THREE.MathUtils.damp(
      scrollSmooth.current,
      progressRef.current,
      6,
      delta
    );
    const scroll = scrollSmooth.current;

    pointerSmooth.current.x = THREE.MathUtils.damp(
      pointerSmooth.current.x,
      pointerTarget.current.x,
      4.5,
      delta
    );
    pointerSmooth.current.y = THREE.MathUtils.damp(
      pointerSmooth.current.y,
      pointerTarget.current.y,
      4.5,
      delta
    );

    const px = pointerSmooth.current.x;
    const py = pointerSmooth.current.y;

    uniforms.uTime.value = elapsed;
    uniforms.uDistort.value = 0.25 + scroll * 0.36;
    uniforms.uPointer.value.set(px, py);

    particleUniforms.uTime.value = elapsed;

    if (orbGroupRef.current && orbMeshRef.current) {
      const baseX = isMobile ? 0 : 1.55;
      const baseY = isMobile ? 0.42 : 0.06;
      const targetX = baseX + (isMobile ? 0 : scroll * 0.72);
      const targetY = baseY - scroll * 0.34;
      const targetScale = (isMobile ? 0.68 : 1.02) * (1 - scroll * 0.32);

      orbGroupRef.current.position.x = THREE.MathUtils.damp(
        orbGroupRef.current.position.x,
        targetX,
        5,
        delta
      );
      orbGroupRef.current.position.y = THREE.MathUtils.damp(
        orbGroupRef.current.position.y,
        targetY,
        5,
        delta
      );
      orbGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(orbGroupRef.current.scale.x, targetScale, 5, delta)
      );

      orbMeshRef.current.rotation.y = elapsed * 0.14 + px * 0.38;
      orbMeshRef.current.rotation.x = Math.sin(elapsed * 0.11) * 0.14 - py * 0.28;
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.028 + px * 0.14;
      pointsRef.current.rotation.x = py * 0.09;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.28, 3.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py * 0.18, 3.5, delta);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <group
        ref={orbGroupRef}
        position={[isMobile ? 0 : 1.55, isMobile ? 0.42 : 0.06, 0]}
      >
        <mesh ref={orbMeshRef}>
          <sphereGeometry args={[1.55, isMobile ? 36 : 64, isMobile ? 28 : 48]} />
          <shaderMaterial
            vertexShader={ORB_VERTEX_SHADER}
            fragmentShader={ORB_FRAGMENT_SHADER}
            uniforms={uniforms}
          />
        </mesh>
      </group>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particleAttributes.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-aScale"
            args={[particleAttributes.scales, 1]}
          />
          <bufferAttribute
            attach="attributes-aPhase"
            args={[particleAttributes.phases, 1]}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

