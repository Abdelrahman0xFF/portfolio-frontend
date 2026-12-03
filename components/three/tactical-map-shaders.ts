import * as THREE from "three";

export const TERRAIN_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uElevationScale;

  varying vec2 vUv;
  varying float vElevation;
  varying float vRadius;
  varying vec3 vLocalPos;

  // Hash & 2D value noise for deterministic coastal + ridge topography
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.05;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // PlaneGeometry is in XY before rotation; map [-1.7, 1.7]
    vec2 mapCoord = pos.xy;
    float r = length(mapCoord);
    vRadius = r;

    // Ridge + coastal valley shaping
    float n = fbm(mapCoord * 1.45 + vec2(1.4, -0.9));
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    float hill = pow(ridge, 1.65) * 0.72 + n * 0.35;

    // Flatten slightly near the center-right downtown cluster & taper at rim
    float rimMask = 1.0 - smoothstep(1.22, 1.68, r);
    float downtownFlat = smoothstep(0.25, 0.75, length(mapCoord - vec2(0.28, -0.15)));
    float elevation = hill * rimMask * mix(0.32, 1.0, downtownFlat);

    pos.z += elevation * uElevationScale;
    vElevation = elevation;
    vLocalPos = pos;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorDeep;
  uniform vec3 uColorSurface;
  uniform vec3 uColorAmber;
  uniform vec3 uColorHighlight;
  uniform vec3 uColorRust;

  varying vec2 vUv;
  varying float vElevation;
  varying float vRadius;
  varying vec3 vLocalPos;

  void main() {
    // Clip cleanly to circular radar disc
    if (vRadius > 1.68) discard;

    // Topographic contour lines
    float contourCoord = vElevation * 15.0;
    float contourDist = abs(fract(contourCoord) - 0.5);
    float contourLine = 1.0 - smoothstep(0.0, 0.09, contourDist);

    // Major index contour every 3rd band
    float majorDist = abs(fract(vElevation * 5.0) - 0.5);
    float majorLine = 1.0 - smoothstep(0.0, 0.06, majorDist);

    // Fine tactical coordinate grid
    vec2 gridUv = vLocalPos.xy * 6.0;
    vec2 gridDist = abs(fract(gridUv) - 0.5);
    float gridLine = 1.0 - smoothstep(0.0, 0.055, min(gridDist.x, gridDist.y));

    // Rotating radar sweep angle
    float angle = atan(vLocalPos.y, vLocalPos.x);
    float sweepAngle = mod(-uTime * 1.15, 6.2831853) - 3.14159265;
    float angleDiff = mod(angle - sweepAngle + 6.2831853, 6.2831853);
    float sweepTrail = exp(-angleDiff * 2.8) * step(angleDiff, 2.2);
    float sweepBeam = smoothstep(0.07, 0.0, angleDiff);

    // Base dark tactical slate shading by elevation
    vec3 color = mix(uColorDeep, uColorSurface, smoothstep(0.05, 0.55, vElevation));

    // Subtle coordinate grid
    color = mix(color, uColorAmber * 0.45, gridLine * 0.16);

    // Glowing amber topographic contours
    color += uColorAmber * contourLine * (0.28 + sweepTrail * 0.65);
    color += uColorHighlight * majorLine * (0.35 + sweepTrail * 0.75);

    // Rust-red warning tint on highest peaks
    float peakMask = smoothstep(0.45, 0.78, vElevation);
    color = mix(color, uColorRust, peakMask * 0.28);

    // Radar sweep illumination & leading edge
    color += uColorAmber * sweepTrail * 0.16;
    color += uColorHighlight * sweepBeam * 0.55;

    // Circular radar range rings at r = 0.55, 1.1, 1.62
    float r1 = 1.0 - smoothstep(0.0, 0.018, abs(vRadius - 0.55));
    float r2 = 1.0 - smoothstep(0.0, 0.018, abs(vRadius - 1.10));
    float r3 = 1.0 - smoothstep(0.0, 0.025, abs(vRadius - 1.64));
    color += uColorAmber * (r1 * 0.35 + r2 * 0.35 + r3 * 0.85);

    // Alpha fade near the outer disc edge for seamless integration
    float alpha = (1.0 - smoothstep(1.56, 1.68, vRadius)) * 0.92;
    alpha = max(alpha, r3 * 0.85);

    gl_FragColor = vec4(color, alpha);
  }
`;

export function createTerrainUniforms() {
  return {
    uTime: { value: 0 },
    uElevationScale: { value: 0.62 },
    uColorDeep: { value: new THREE.Color("#090e17") },
    uColorSurface: { value: new THREE.Color("#141e2e") },
    uColorAmber: { value: new THREE.Color("#ec962b") },
    uColorHighlight: { value: new THREE.Color("#fbbf58") },
    uColorRust: { value: new THREE.Color("#b64326") },
  };
}
