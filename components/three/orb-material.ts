import * as THREE from "three";

export const ORB_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDistort;
  uniform vec2 uPointer;

  varying float vNoise;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float sampleDisplace(vec3 p) {
    float n1 = snoise(p * 1.15 + vec3(uTime * 0.22, -uTime * 0.16, uTime * 0.12));
    float n2 = snoise(p * 2.35 - vec3(uTime * 0.18, uTime * 0.24, 0.0)) * 0.35;
    float pointerWave = sin(p.x * 2.4 + uPointer.x * 2.2) * cos(p.y * 2.4 + uPointer.y * 2.2) * 0.08;
    return (n1 + n2) * uDistort + pointerWave * uDistort;
  }

  void main() {
    vec3 pos = position;
    float d = sampleDisplace(pos);
    vec3 displaced = pos + normal * d;

    // Perturbed normal via spherical tangent offsets for smooth highlights
    vec3 tangent = normalize(cross(abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), normal));
    vec3 bitangent = normalize(cross(normal, tangent));
    float eps = 0.05;
    float radius = length(pos);
    vec3 nT = normalize(pos + tangent * eps);
    vec3 nB = normalize(pos + bitangent * eps);
    vec3 dT = (nT * radius + nT * sampleDisplace(nT * radius)) - displaced;
    vec3 dB = (nB * radius + nB * sampleDisplace(nB * radius)) - displaced;
    vec3 perturbedNormal = normalize(mix(normal, normalize(cross(dT, dB)), 0.65));

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vNoise = d / max(uDistort, 0.001);
    vNormalWorld = normalize(mat3(modelMatrix) * perturbedNormal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorBase;
  uniform vec3 uColorAmber;
  uniform vec3 uColorRust;
  uniform vec3 uColorHighlight;
  uniform float uFresnelPower;

  varying float vNoise;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    vec3 keyDir = normalize(vec3(1.2, 1.1, 1.0));
    vec3 fillDir = normalize(vec3(-1.0, -0.7, 0.5));
    float keyDiff = max(dot(N, keyDir), 0.0);
    float fillDiff = max(dot(N, fillDir), 0.0);

    vec3 halfVec = normalize(keyDir + V);
    float spec = pow(max(dot(N, halfVec), 0.0), 36.0);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), uFresnelPower);
    float ridge = smoothstep(-0.35, 0.75, vNoise);
    float hotVein = smoothstep(0.32, 0.92, vNoise);

    vec3 color = uColorBase;
    color = mix(color, uColorRust, ridge * 0.54 + fillDiff * 0.16);
    color = mix(color, uColorAmber, hotVein * 0.58 + keyDiff * 0.24);

    // Iridescent amber fresnel rim + specular catchlight (bloom look without post-processing)
    color += uColorAmber * fresnel * 1.15;
    color += uColorHighlight * pow(fresnel, 2.0) * 0.65;
    color += uColorHighlight * spec * 0.48;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.12;
    pos.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.08;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = 16.0 * aScale * uPixelRatio;
    gl_PointSize = clamp(baseSize / max(-mvPosition.z, 1.0), 1.5, 9.0);

    vAlpha = 0.28 + 0.52 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase));
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float strength = smoothstep(0.5, 0.05, d);
    if (strength <= 0.01) discard;
    gl_FragColor = vec4(uColor, strength * vAlpha);
  }
`;

export function createOrbUniforms() {
  return {
    uTime: { value: 0 },
    uDistort: { value: 0.26 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uColorBase: { value: new THREE.Color("#0b111b") },
    uColorAmber: { value: new THREE.Color("#ec962b") },
    uColorRust: { value: new THREE.Color("#b64326") },
    uColorHighlight: { value: new THREE.Color("#fbbf58") },
    uFresnelPower: { value: 2.6 },
  };
}

