import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { bus, motion, QUALITY } from "../state/bus";
import { dotMaterial } from "./shaders";

interface PaletteEntry {
  color: THREE.Color;
  weight: number;
}

function buildShell(
  count: number,
  rMin: number,
  rMax: number,
  palette: PaletteEntry[],
  scaleMin: number,
  scaleMax: number,
  ySquash = 0.6
) {
  const pos = new Float32Array(count * 3);
  const sc = new Float32Array(count);
  const col = new Float32Array(count * 3);
  const total = palette.reduce((s, p) => s + p.weight, 0);
  const dir = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    dir.randomDirection();
    const r = rMin + Math.pow(Math.random(), 0.8) * (rMax - rMin);
    pos[i * 3] = dir.x * r;
    pos[i * 3 + 1] = dir.y * r * ySquash;
    pos[i * 3 + 2] = dir.z * r;
    sc[i] = scaleMin + Math.random() * (scaleMax - scaleMin);
    let pick = Math.random() * total;
    let c = palette[0].color;
    for (const p of palette) {
      pick -= p.weight;
      if (pick <= 0) {
        c = p.color;
        break;
      }
    }
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aScale", new THREE.BufferAttribute(sc, 1));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  return geo;
}

export default function ParticleField() {
  const group = useRef<THREE.Group>(null!);

  const dust = useMemo(() => {
    const palette: PaletteEntry[] = [
      { color: new THREE.Color("#9fd4ff"), weight: 0.55 },
      { color: new THREE.Color("#46e5ff"), weight: 0.2 },
      { color: new THREE.Color("#ffffff"), weight: 0.15 },
      { color: new THREE.Color("#3d7bff"), weight: 0.1 },
    ];
    const geo = buildShell(
      QUALITY.mobile ? 750 : 2600,
      26,
      95,
      palette,
      0.5,
      1.9,
      0.55
    );
    const mat = dotMaterial(2.1, 0.8);
    return { geo, mat };
  }, []);

  const nebula = useMemo(() => {
    const palette: PaletteEntry[] = [
      { color: new THREE.Color("#1a4a8a"), weight: 0.5 },
      { color: new THREE.Color("#0d5c6e"), weight: 0.3 },
      { color: new THREE.Color("#2a7fd4"), weight: 0.2 },
    ];
    const geo = buildShell(QUALITY.mobile ? 24 : 64, 35, 90, palette, 7, 15, 0.5);
    const mat = dotMaterial(9, 0.2);
    return { geo, mat };
  }, []);

  useEffect(
    () => () => {
      dust.geo.dispose();
      dust.mat.dispose();
      nebula.geo.dispose();
      nebula.mat.dispose();
    },
    [dust, nebula]
  );

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    dust.mat.uniforms.uOpacity.value = bus.stars.opacity * 0.8;
    nebula.mat.uniforms.uOpacity.value = bus.stars.opacity * 0.16;
    group.current.rotation.y += d * 0.005 * motion.current;
    group.current.rotation.x +=
      (bus.mouse.y * 0.02 - group.current.rotation.x) * Math.min(1, d * 1.5);
    group.current.rotation.z +=
      (bus.mouse.x * 0.012 - group.current.rotation.z) * Math.min(1, d * 1.5);
  });

  return (
    <group ref={group}>
      <points geometry={dust.geo} material={dust.mat} frustumCulled={false} />
      <points geometry={nebula.geo} material={nebula.mat} frustumCulled={false} />
    </group>
  );
}
