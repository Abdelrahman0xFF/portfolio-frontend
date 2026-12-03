"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
} from "@/components/three/orb-material";
import {
  TERRAIN_FRAGMENT_SHADER,
  TERRAIN_VERTEX_SHADER,
  createTerrainUniforms,
} from "@/components/three/tactical-map-shaders";

interface HeroSceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  onLowPerformance?: () => void;
}

const CITY_BLOCKS: Array<{
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  baseY: number;
  beacon?: boolean;
}> = [
  { x: 0.28, z: 0.15, w: 0.14, d: 0.14, h: 0.48, baseY: 0.12, beacon: true },
  { x: 0.12, z: 0.08, w: 0.11, d: 0.13, h: 0.32, baseY: 0.11 },
  { x: 0.45, z: 0.08, w: 0.12, d: 0.11, h: 0.38, baseY: 0.11, beacon: true },
  { x: 0.22, z: 0.34, w: 0.15, d: 0.1, h: 0.26, baseY: 0.1 },
  { x: 0.42, z: 0.29, w: 0.11, d: 0.14, h: 0.34, baseY: 0.1 },
  { x: 0.05, z: 0.25, w: 0.1, d: 0.1, h: 0.21, baseY: 0.1 },
  { x: 0.56, z: 0.22, w: 0.09, d: 0.12, h: 0.24, baseY: 0.11 },
  { x: 0.31, z: -0.05, w: 0.13, d: 0.09, h: 0.29, baseY: 0.12 },
  { x: 0.14, z: -0.09, w: 0.09, d: 0.09, h: 0.19, baseY: 0.12 },
  { x: 0.48, z: -0.08, w: 0.1, d: 0.1, h: 0.22, baseY: 0.12 },
  { x: -0.04, z: 0.09, w: 0.09, d: 0.11, h: 0.18, baseY: 0.12 },
  { x: 0.36, z: 0.46, w: 0.11, d: 0.09, h: 0.17, baseY: 0.1 },
];

const WAYPOINTS: Array<{
  x: number;
  z: number;
  baseY: number;
  tetherHeight: number;
  color: string;
}> = [
  { x: 0.28, z: 0.15, baseY: 0.6, tetherHeight: 0.34, color: "#fbbf58" },
  { x: -0.76, z: -0.52, baseY: 0.34, tetherHeight: 0.38, color: "#ec962b" },
  { x: 0.84, z: -0.62, baseY: 0.3, tetherHeight: 0.34, color: "#b64326" },
  { x: -0.58, z: 0.72, baseY: 0.28, tetherHeight: 0.32, color: "#ec962b" },
];

const COMPASS_TICKS: Array<{
  pos: [number, number, number];
  rotY: number;
  isNorth?: boolean;
}> = [
  { pos: [0, 0.01, -1.72], rotY: 0, isNorth: true },
  { pos: [0, 0.01, 1.72], rotY: 0 },
  { pos: [1.72, 0.01, 0], rotY: Math.PI / 2 },
  { pos: [-1.72, 0.01, 0], rotY: Math.PI / 2 },
];

export function HeroScene({
  progressRef,
  isMobile,
  onLowPerformance,
}: HeroSceneProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const mapTiltRef = useRef<THREE.Group>(null);
  const cityGroupRef = useRef<THREE.Group>(null);
  const outerArcRef = useRef<THREE.Group>(null);
  const waypointDiamondRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pointsRef = useRef<THREE.Points>(null);

  const { gl, camera } = useThree();

  const terrainUniforms = useMemo(() => createTerrainUniforms(), []);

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

    terrainUniforms.uTime.value = elapsed;
    terrainUniforms.uElevationScale.value = 0.58 + scroll * 0.34;
    particleUniforms.uTime.value = elapsed;

    if (rootGroupRef.current) {
      const baseX = isMobile ? 0 : 1.55;
      const baseY = isMobile ? 0.42 : 0.08;
      const floatY = Math.sin(elapsed * 1.1) * 0.045;
      const targetX = baseX + (isMobile ? 0 : scroll * 0.72);
      const targetY = baseY + floatY - scroll * 0.34;
      const targetScale = (isMobile ? 0.64 : 0.94) * (1 - scroll * 0.28);

      rootGroupRef.current.position.x = THREE.MathUtils.damp(
        rootGroupRef.current.position.x,
        targetX,
        6,
        delta
      );
      rootGroupRef.current.position.y = THREE.MathUtils.damp(
        rootGroupRef.current.position.y,
        targetY,
        6,
        delta
      );
      rootGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(
          rootGroupRef.current.scale.x,
          targetScale,
          6,
          delta
        )
      );
    }

    // Isometric tactical radar tilt + gentle orbit + pointer response
    if (mapTiltRef.current) {
      mapTiltRef.current.rotation.x = 0.62 - py * 0.22 + scroll * 0.22;
      mapTiltRef.current.rotation.y =
        -0.36 + Math.sin(elapsed * 0.22) * 0.14 + px * 0.34;
      mapTiltRef.current.rotation.z = Math.cos(elapsed * 0.18) * 0.04;
    }

    // Rise city blocks slightly on scroll for holographic inspection
    if (cityGroupRef.current) {
      cityGroupRef.current.scale.y = 1 + scroll * 0.45;
    }

    // Rotating outer radar targeting arcs
    if (outerArcRef.current) {
      outerArcRef.current.rotation.y = elapsed * (0.32 + scroll * 0.35);
    }

    // Spin and bob tactical mission waypoints
    waypointDiamondRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.rotation.y = elapsed * 1.4 + idx * 0.8;
      mesh.position.y = Math.sin(elapsed * 2.1 + idx * 1.3) * 0.035;
    });

    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.028 + px * 0.14;
      pointsRef.current.rotation.x = py * 0.09;
    }

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      px * 0.28,
      3.5,
      delta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      py * 0.18,
      3.5,
      delta
    );
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#a6bddb" />
      <directionalLight position={[4, 5, 4]} intensity={1.85} color="#ffe4ba" />
      <pointLight
        position={[-2.8, 1.5, 2.5]}
        intensity={2.4}
        distance={11}
        color="#ec962b"
      />

      <group
        ref={rootGroupRef}
        position={[isMobile ? 0 : 1.55, isMobile ? 0.42 : 0.08, 0]}
      >
        <group ref={mapTiltRef}>
          {/* Holographic Topographical Terrain Disc */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry
              args={[3.4, 3.4, isMobile ? 48 : 84, isMobile ? 48 : 84]}
            />
            <shaderMaterial
              vertexShader={TERRAIN_VERTEX_SHADER}
              fragmentShader={TERRAIN_FRAGMENT_SHADER}
              uniforms={terrainUniforms}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* 3D Downtown Architectural City Blocks */}
          <group ref={cityGroupRef}>
            {CITY_BLOCKS.map((block, idx) => (
              <group
                key={idx}
                position={[block.x, block.baseY + block.h * 0.5, block.z]}
              >
                <mesh>
                  <boxGeometry args={[block.w, block.h, block.d]} />
                  <meshStandardMaterial
                    color="#0f1726"
                    metalness={0.82}
                    roughness={0.28}
                    transparent
                    opacity={0.88}
                  />
                </mesh>
                {block.beacon && (
                  <mesh position={[0, block.h * 0.5 + 0.015, 0]}>
                    <boxGeometry
                      args={[block.w * 0.72, 0.02, block.d * 0.72]}
                    />
                    <meshStandardMaterial
                      color="#fbbf58"
                      emissive="#ec962b"
                      emissiveIntensity={1.5}
                    />
                  </mesh>
                )}
              </group>
            ))}
          </group>

          {/* Tactical Mission Waypoints */}
          {WAYPOINTS.map((wp, idx) => (
            <group key={idx} position={[wp.x, wp.baseY, wp.z]}>
              {/* Ground Target Ring */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <ringGeometry args={[0.075, 0.11, 24]} />
                <meshBasicMaterial
                  color={wp.color}
                  transparent
                  opacity={0.75}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Laser Tether */}
              <mesh position={[0, wp.tetherHeight * 0.5, 0]}>
                <cylinderGeometry args={[0.007, 0.007, wp.tetherHeight, 6]} />
                <meshBasicMaterial
                  color={wp.color}
                  transparent
                  opacity={0.65}
                />
              </mesh>
              {/* Floating Mission Diamond */}
              <group position={[0, wp.tetherHeight + 0.08, 0]}>
                <mesh
                  ref={(el) => {
                    waypointDiamondRefs.current[idx] = el;
                  }}
                >
                  <octahedronGeometry args={[0.08, 0]} />
                  <meshStandardMaterial
                    color={wp.color}
                    emissive={wp.color}
                    emissiveIntensity={1.65}
                    metalness={0.3}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            </group>
          ))}

          {/* Outer Radar Bezel & Cardinal Compass Ticks */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.7, 0.024, 12, 84]} />
            <meshStandardMaterial
              color="#1b2638"
              metalness={0.88}
              roughness={0.25}
            />
          </mesh>
          {COMPASS_TICKS.map((tick, idx) => (
            <mesh key={idx} position={tick.pos} rotation={[0, tick.rotY, 0]}>
              <boxGeometry args={[0.045, 0.035, 0.15]} />
              <meshStandardMaterial
                color={tick.isNorth ? "#b64326" : "#ec962b"}
                emissive={tick.isNorth ? "#b64326" : "#ec962b"}
                emissiveIntensity={1.4}
              />
            </mesh>
          ))}

          {/* Rotating Outer Targeting Arcs */}
          <group ref={outerArcRef}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.86, 0.012, 8, 48, Math.PI * 0.42]} />
              <meshStandardMaterial
                color="#ec962b"
                emissive="#ec962b"
                emissiveIntensity={1.25}
                transparent
                opacity={0.85}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, Math.PI]}>
              <torusGeometry args={[1.86, 0.012, 8, 48, Math.PI * 0.42]} />
              <meshStandardMaterial
                color="#ec962b"
                emissive="#ec962b"
                emissiveIntensity={1.25}
                transparent
                opacity={0.85}
              />
            </mesh>
          </group>

          {/* Subtle Holographic Projection Cone Underneath */}
          <mesh position={[0, -0.56, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.66, 1.1, 48, 1, true]} />
            <meshBasicMaterial
              color="#ec962b"
              transparent
              opacity={0.045}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Ambient Amber HUD Particle Field */}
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
