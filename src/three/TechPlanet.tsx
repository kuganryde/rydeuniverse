import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { bus, motion, QUALITY } from "../state/bus";
import { getState } from "../state/store";
import { planetMaterial, atmoMaterial, segRingMaterial, dotMaterial } from "./shaders";
import type { Tech } from "../data/techs";

interface Props {
  cfg: Tech;
  index: number; // 1..8
}

export default function TechPlanet({ cfg, index }: Props) {
  const group = useRef<THREE.Group>(null!);
  const vis = useRef<THREE.Group>(null!);
  const haloRef = useRef<THREE.Points>(null!);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const moonRefs = useRef<(THREE.Group | null)[]>([]);
  const gemMat = useRef<THREE.MeshStandardMaterial>(null!);
  const wireMat = useRef<THREE.MeshBasicMaterial>(null!);
  const angle = useRef(cfg.phase);
  const spin = useRef(0);
  const tAcc = useRef(0);
  const glowCur = useRef(0.35);

  const mats = useMemo(() => {
    const surface =
      cfg.variant === 5
        ? null
        : planetMaterial({
            variant: cfg.variant,
            colorA: cfg.colorA,
            colorB: cfg.colorB,
            glow: cfg.glow,
            scale: 8 + index,
            seed: index * 1.37,
            amp: cfg.variant === 6 ? (QUALITY.mobile ? 0.05 : 0.09) : 0,
          });
    const atmo = atmoMaterial(cfg.atmo, 1.1, cfg.variant === 2 ? 0.9 : 0.62);
    const rings = cfg.rings.map((r) =>
      segRingMaterial(r.color, r.r - 0.05, r.r + 0.05, r.seg ? 26 : 0, 0.4)
    );
    const path = segRingMaterial(cfg.glow, cfg.orbit - 0.05, cfg.orbit + 0.05, 0, 0.1);
    return { surface, atmo, rings, path };
  }, [cfg, index]);

  const halo = useMemo(() => {
    const count = QUALITY.mobile ? 46 : 130;
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const col = new Float32Array(count * 3);
    const base = new THREE.Color(cfg.glow);
    const white = new THREE.Color("#ffffff");
    const c = new THREE.Color();
    const dir = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      dir.randomDirection();
      const r = 1.35 + Math.random() * 0.95;
      pos[i * 3] = dir.x * r;
      pos[i * 3 + 1] = dir.y * r * 0.7;
      pos[i * 3 + 2] = dir.z * r;
      sc[i] = 0.5 + Math.random() * 1.1;
      c.copy(base).lerp(white, Math.random() * 0.4);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(sc, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    const mat = dotMaterial(QUALITY.mobile ? 1.7 : 2.3, 0.5);
    return { geo, mat };
  }, [cfg.glow]);

  useEffect(() => {
    return () => {
      mats.surface?.dispose();
      mats.atmo.dispose();
      mats.path.dispose();
      mats.rings.forEach((r) => r.dispose());
      halo.geo.dispose();
      halo.mat.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const st = getState();
    const f =
      bus.scrollFocus.value +
      (bus.manual.focus - bus.scrollFocus.value) * bus.manual.blend;
    let e = 1 - Math.min(Math.abs(f - index), 1);
    e = e * e;
    if (bus.manual.blend > 0.01) {
      e = THREE.MathUtils.lerp(e, bus.manual.focus === index ? 1 : 0, bus.manual.blend);
    }
    const hov = st.hovered === index ? 1 : 0;

    // orbital motion
    angle.current +=
      d * cfg.speed * motion.current * bus.slowFactor * (QUALITY.reduced ? 0.35 : 1);
    const a = angle.current;
    const g = group.current;
    g.position.set(
      Math.cos(a) * cfg.orbit,
      Math.sin(a * 0.7 + cfg.phase) * 0.55,
      Math.sin(a) * cfg.orbit
    );
    g.getWorldPosition(bus.planetWorld[index]);

    // emphasis scale + reveal
    const target = bus.reveal[index] * (1 + 0.22 * e + hov * 0.14);
    const s = g.scale.x + (target - g.scale.x) * Math.min(1, d * 5);
    g.scale.setScalar(Math.max(0.0001, s));

    // self rotation
    spin.current += d * (0.1 + 0.16 * e) * (0.35 + 0.65 * motion.current);
    vis.current.rotation.y = spin.current;

    // glow + atmosphere + halo
    glowCur.current += (0.3 + e * 1.05 + hov * 0.3 - glowCur.current) * Math.min(1, d * 4);
    if (mats.surface) {
      mats.surface.uniforms.uGlow.value = glowCur.current;
      mats.surface.uniforms.uTime.value += d * (0.35 + 0.65 * motion.current);
    }
    if (cfg.variant === 5) {
      if (gemMat.current) gemMat.current.emissiveIntensity = 0.3 + e * 1.3 + hov * 0.4;
      if (wireMat.current) wireMat.current.opacity = 0.22 + e * 0.5;
    }
    mats.atmo.uniforms.uIntensity.value = 1.0 + e * 1.0 + hov * 0.3;
    halo.mat.uniforms.uOpacity.value = 0.28 + e * 0.6 + hov * 0.2;
    haloRef.current.rotation.y -= d * 0.18 * motion.current;
    mats.path.uniforms.uOpacity.value = 0.07 + e * 0.55 + hov * 0.15;

    // rings + satellites
    tAcc.current += d * motion.current;
    ringRefs.current.forEach((m, ri) => {
      if (!m || !cfg.rings[ri]) return;
      const r = cfg.rings[ri];
      m.rotation.z += d * r.speed * (0.3 + 0.7 * motion.current);
      const sm = m.material as THREE.ShaderMaterial;
      sm.uniforms.uOpacity.value = 0.22 + e * 0.6;
      sm.uniforms.uTime.value += d * 0.06 * motion.current;
    });
    moonRefs.current.forEach((m, mi) => {
      if (!m) return;
      const mr = 1.85 + mi * 0.38;
      const ma = tAcc.current * (0.55 + mi * 0.22) + mi * 2.1;
      m.position.set(Math.cos(ma) * mr, Math.sin(ma * 1.4) * 0.32, Math.sin(ma) * mr);
    });
  });

  const seg = QUALITY.mobile ? 40 : 64;

  return (
    <>
      {/* orbital trajectory */}
      <mesh rotation-x={-Math.PI / 2} material={mats.path}>
        <ringGeometry args={[cfg.orbit - 0.05, cfg.orbit + 0.05, 200]} />
      </mesh>

      <group ref={group} rotation-z={index * 0.11}>
        <group ref={vis}>
          {cfg.variant === 5 ? (
            <>
              <mesh>
                <icosahedronGeometry args={[1, 1]} />
                <meshStandardMaterial
                  ref={gemMat}
                  color={cfg.colorA}
                  emissive={cfg.glow}
                  emissiveIntensity={0.35}
                  metalness={0.55}
                  roughness={0.25}
                  flatShading
                />
              </mesh>
              <mesh scale={1.02}>
                <icosahedronGeometry args={[1, 1]} />
                <meshBasicMaterial
                  ref={wireMat}
                  color={cfg.glow}
                  wireframe
                  transparent
                  opacity={0.3}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            </>
          ) : (
            <mesh material={mats.surface!}>
              <sphereGeometry args={[1, seg, seg]} />
            </mesh>
          )}

          {/* interaction hit area */}
          <mesh
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              getState().setManual(index);
            }}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              if (getState().manual === null) {
                getState().set({ hovered: index });
                document.body.style.cursor = "pointer";
              }
            }}
            onPointerOut={() => {
              getState().set({ hovered: null });
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry args={[1.6, 10, 10]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        </group>

        {/* atmosphere */}
        <mesh scale={1.24} material={mats.atmo}>
          <sphereGeometry args={[1, seg, seg]} />
        </mesh>

        {/* scanner / holo rings */}
        {cfg.rings.map((r, ri) => (
          <group key={ri} rotation={[0, 0, (ri % 2 === 0 ? 0.35 : -0.3) * (1 + index * 0.05)]}>
            <mesh
              ref={(el) => {
                ringRefs.current[ri] = el;
              }}
              rotation-x={-Math.PI / 2}
              material={mats.rings[ri]}
            >
              <ringGeometry args={[r.r - 0.05, r.r + 0.05, 120]} />
            </mesh>
          </group>
        ))}

        {/* particle halo */}
        <points ref={haloRef} geometry={halo.geo} material={halo.mat} frustumCulled={false} />

        {/* satellites */}
        {Array.from({ length: cfg.moons }).map((_, mi) => (
          <group
            key={mi}
            ref={(el) => {
              moonRefs.current[mi] = el;
            }}
          >
            <mesh>
              <octahedronGeometry args={[0.09, 0]} />
              <meshStandardMaterial
                color={cfg.glow}
                emissive={cfg.glow}
                emissiveIntensity={0.9}
                metalness={0.4}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
