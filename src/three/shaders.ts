import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Shared GLSL chunks                                                 */
/* ------------------------------------------------------------------ */

const NOISE = /* glsl */ `
  float rnd(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float hash1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec3 p){
    vec3 i = floor(p); vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float c000 = rnd(i);
    float c100 = rnd(i + vec3(1.0, 0.0, 0.0));
    float c010 = rnd(i + vec3(0.0, 1.0, 0.0));
    float c110 = rnd(i + vec3(1.0, 1.0, 0.0));
    float c001 = rnd(i + vec3(0.0, 0.0, 1.0));
    float c101 = rnd(i + vec3(1.0, 0.0, 1.0));
    float c011 = rnd(i + vec3(0.0, 1.0, 1.0));
    float c111 = rnd(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(c000, c100, u.x), mix(c010, c110, u.x), u.y),
      mix(mix(c001, c101, u.x), mix(c011, c111, u.x), u.y),
      u.z
    );
  }
  float fbm(vec3 p){
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++){ v += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`;

/* ------------------------------------------------------------------ */
/*  Planet surface                                                     */
/* ------------------------------------------------------------------ */

const PLANET_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vWorldPos;
  void main(){
    vUv = uv;
    vec3 p = position;
    if (uAmp > 0.0){
      float d = sin(p.x * 3.1 + uTime * 0.7) * sin(p.y * 4.2 - uTime * 0.55) * sin(p.z * 3.6 + uTime * 0.35);
      p += normal * d * uAmp;
    }
    vPos = p;
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLANET_FRAG = /* glsl */ `
  precision highp float;
  ${NOISE}
  uniform float uTime;
  uniform float uVariant;
  uniform float uGlow;
  uniform float uScale;
  uniform float uSeed;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uGlowColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vWorldPos;

  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    float t = uTime * 0.12 + uSeed * 17.0;
    vec3 col = uColorA;
    float v = uVariant;

    if (v < 0.5){
      /* ---- neural: flowing veins + firing nodes ---- */
      float n = fbm(vPos * 2.4 + t * 0.5);
      float ridge = 1.0 - abs(2.0 * n - 1.0);
      float veins = smoothstep(0.70, 0.95, ridge + 0.25 * fbm(vPos * 6.0 - t));
      float nodes = smoothstep(0.80, 0.98, fbm(vPos * 5.5 + 3.1 + t * 0.3));
      float pulse = 0.5 + 0.5 * sin(uTime * 2.0 + n * 12.0);
      col = mix(uColorA * 0.24, uColorB, n * 0.85);
      col += uGlowColor * veins * (0.65 + 0.65 * pulse);
      col += uGlowColor * nodes * 1.7;
    } else if (v < 1.5){
      /* ---- data grid: cells, traces and a travelling sweep ---- */
      vec2 g = vUv * vec2(uScale * 2.0, uScale);
      vec2 cell = floor(g);
      vec2 f = fract(g);
      float gx = smoothstep(0.05, 0.0, f.x) + smoothstep(0.95, 1.0, f.x);
      float gy = smoothstep(0.05, 0.0, f.y) + smoothstep(0.95, 1.0, f.y);
      float grid = clamp(gx + gy, 0.0, 1.0);
      float h = hash1(cell);
      float fill = step(0.74, h) * (0.5 + 0.5 * sin(uTime * 2.4 + h * 40.0));
      float sweep = smoothstep(0.14, 0.0, abs(fract(vUv.y - uTime * 0.06) - 0.5));
      float n = fbm(vPos * 3.0 + t);
      col = uColorA * 0.16 + uColorA * n * 0.25;
      col += uGlowColor * grid * 0.5;
      col += uColorB * fill * 0.95;
      col += uGlowColor * sweep * 0.4;
    } else if (v < 2.5){
      /* ---- cloud: soft luminous bands ---- */
      float n = fbm(vPos * 2.0 + vec3(0.0, t * 0.6, t * 0.3));
      float n2 = fbm(vPos * 5.0 - t * 0.4);
      col = mix(uColorA, uColorB, smoothstep(0.35, 0.75, n));
      col += vec3(1.0) * smoothstep(0.62, 0.9, n2) * 0.3;
      col *= 0.72 + 0.48 * n;
    } else if (v < 3.5){
      /* ---- cyber: armor plates + red scan band ---- */
      float plates = smoothstep(0.45, 0.5, fbm(vPos * 4.5 + 7.0));
      float scanY = fract(vPos.y * 0.35 - uTime * 0.15);
      float scan = smoothstep(0.07, 0.0, abs(scanY - 0.5));
      float hexish = smoothstep(0.74, 0.95, fbm(vPos * 8.0 - t));
      col = mix(uColorA * 0.28, uColorA * 0.68, plates);
      col += uColorB * scan * 1.25;
      col += uGlowColor * hexish * 0.45;
      col += uColorB * 0.1 * (0.5 + 0.5 * sin(uTime * 3.0 + vPos.x * 4.0));
    } else if (v < 4.5){
      /* ---- mech: rotating seam rings + brushed bands ---- */
      float bands = smoothstep(0.42, 0.5, fract(vPos.y * 2.2));
      float seam = smoothstep(0.94, 1.0, sin(atan(vPos.z, vPos.x) * 6.0 + uTime * 0.5) * 0.5 + 0.5);
      float n = fbm(vPos * 6.0);
      col = mix(uColorA * 0.35, uColorA * 0.85, bands * 0.55 + n * 0.45);
      col += uGlowColor * seam * 1.15;
      col += uColorB * smoothstep(0.8, 0.95, fbm(vPos * 3.0 + 2.0)) * 0.4;
    } else {
      /* ---- quantum: shifting iridescent fields ---- */
      float n = fbm(vPos * 2.6 + t);
      vec3 iri = 0.5 + 0.5 * sin(n * 6.0 + dot(N, V) * 4.0 + uTime * 0.6 + vec3(0.0, 2.1, 4.2));
      col = uColorA * 0.22 + uColorB * n * 0.6 + iri * uGlowColor * 0.7;
    }

    float diff = max(dot(N, normalize(vec3(0.5, 0.8, 0.6))), 0.0);
    col *= 0.55 + 0.65 * diff;
    col += uGlowColor * fres * (0.5 + 1.15 * uGlow);
    col *= 0.62 + 0.5 * uGlow;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface PlanetMatOpts {
  variant: number;
  colorA: string;
  colorB: string;
  glow: string;
  scale?: number;
  seed?: number;
  amp?: number;
}

export function planetMaterial(o: PlanetMatOpts): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: PLANET_VERT,
    fragmentShader: PLANET_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uVariant: { value: o.variant },
      uGlow: { value: 0.35 },
      uScale: { value: o.scale ?? 10 },
      uSeed: { value: o.seed ?? 1 },
      uAmp: { value: o.amp ?? 0 },
      uColorA: { value: new THREE.Color(o.colorA) },
      uColorB: { value: new THREE.Color(o.colorB) },
      uGlowColor: { value: new THREE.Color(o.glow) },
    },
  });
}

/* ------------------------------------------------------------------ */
/*  Atmosphere shell                                                   */
/* ------------------------------------------------------------------ */

const ATMO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main(){
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main(){
    vec3 V = normalize(cameraPosition - vWorldPos);
    float f = pow(1.0 - abs(dot(normalize(vNormal), V)), 2.6);
    gl_FragColor = vec4(uColor * f * uIntensity, f * uOpacity);
  }
`;

export function atmoMaterial(color: string, intensity = 1.1, opacity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ATMO_VERT,
    fragmentShader: ATMO_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/* ------------------------------------------------------------------ */
/*  Core energy sphere                                                 */
/* ------------------------------------------------------------------ */

const CORE_FRAG = /* glsl */ `
  precision highp float;
  ${NOISE}
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vWorldPos;
  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    float n = fbm(vPos * 1.6 + uTime * 0.22);
    vec2 g = vUv * vec2(26.0, 13.0);
    vec2 cell = floor(g);
    vec2 f = fract(g);
    float gx = smoothstep(0.07, 0.0, f.x) + smoothstep(0.93, 1.0, f.x);
    float gy = smoothstep(0.07, 0.0, f.y) + smoothstep(0.93, 1.0, f.y);
    float grid = clamp(gx + gy, 0.0, 1.0);
    float gate = step(0.8, hash1(cell + floor(uTime * 0.6))) * grid;
    float pulse = 0.5 + 0.5 * sin(uTime * 1.7 - length(vPos) * 2.2);
    vec3 col = mix(vec3(0.012, 0.05, 0.12), uColor * 0.85, n);
    col += uColor * grid * 0.32;
    col += vec3(0.85, 1.0, 1.0) * gate * 1.5;
    col += uColor * pulse * 0.38;
    col += vec3(0.62, 0.96, 1.0) * fres * 1.7;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function coreMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: PLANET_VERT,
    fragmentShader: CORE_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0 },
      uColor: { value: new THREE.Color("#46e5ff") },
    },
  });
}

/* ------------------------------------------------------------------ */
/*  Points (dust / halo / streams)                                     */
/* ------------------------------------------------------------------ */

const DOT_VERT = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  uniform float uSize;
  varying vec3 vColor;
  varying float vFade;
  void main(){
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * aScale * (34.0 / max(1.0, -mv.z));
    vFade = clamp(1.0 - (-mv.z) / 320.0, 0.1, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const DOT_FRAG = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vFade;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor, a * uOpacity * vFade);
  }
`;

export function dotMaterial(size: number, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: DOT_VERT,
    fragmentShader: DOT_FRAG,
    uniforms: {
      uSize: { value: size },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

const STREAM_VERT = /* glsl */ `
  attribute float aT;
  attribute float aR;
  attribute float aS;
  attribute float aY;
  uniform float uTime;
  uniform float uSize;
  varying float vFade;
  void main(){
    float ang = aT * 6.28318 + uTime * aS;
    vec3 p = vec3(cos(ang) * aR, aY + sin(uTime * aS * 1.7 + aT * 31.0) * 0.4, sin(ang) * aR);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (30.0 / max(1.0, -mv.z));
    vFade = clamp(1.0 - (-mv.z) / 260.0, 0.15, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const STREAM_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFade;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * uOpacity * vFade);
  }
`;

export function streamMaterial(color: string, size: number, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: STREAM_VERT,
    fragmentShader: STREAM_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/* ------------------------------------------------------------------ */
/*  Segmented holo ring (RingGeometry on XY plane)                     */
/* ------------------------------------------------------------------ */

const RING_VERT = /* glsl */ `
  varying vec2 vPos;
  void main(){
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSegs;
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  void main(){
    float r = length(vPos);
    float ang = atan(vPos.y, vPos.x) / 6.28318 + 0.5;
    float seg = 1.0;
    if (uSegs > 0.5){
      seg = 0.25 + 0.75 * step(0.34, fract(ang * uSegs + uTime));
    }
    float band = smoothstep(uInner, uInner + 0.045, r) * smoothstep(uOuter, uOuter - 0.045, r);
    gl_FragColor = vec4(uColor, seg * band * uOpacity);
  }
`;

export function segRingMaterial(
  color: string,
  inner: number,
  outer: number,
  segs = 0,
  opacity = 0.5
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uSegs: { value: segs },
      uTime: { value: 0 },
      uInner: { value: inner },
      uOuter: { value: outer },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
