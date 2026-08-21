import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
} from "@react-three/postprocessing";
import { TECHS } from "../data/techs";
import { bus, DAMP, motion, POST_FX, QUALITY } from "../state/bus";
import { useStore } from "../state/store";
import TechPlanet from "./TechPlanet";
import Core from "./Core";
import ParticleField from "./ParticleField";

const Y_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Cinematic camera rig.
 * GSAP + ScrollTrigger write into `bus` (offset / scrollFocus / manual / shake);
 * this rig blends, damps and applies those values every frame so the camera
 * never feels static and never fights the scroll choreography.
 */
function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const v = useMemo(
    () => ({
      target: new THREE.Vector3(),
      desired: new THREE.Vector3(),
      look: new THREE.Vector3(0, 0, 0),
      off: new THREE.Vector3(),
      moff: new THREE.Vector3(),
    }),
    []
  );
  const yaw = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      bus.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      bus.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);

    // smoothed simulation speed (play / pause / rate controls)
    const speedTarget = motion.playing ? motion.speed : 0;
    motion.current += (speedTarget - motion.current) * Math.min(1, d * 2.5);

    // blended focus: scroll-driven value, overridden by manual planet focus
    const blend = bus.manual.blend;
    const f =
      bus.scrollFocus.value + (bus.manual.focus - bus.scrollFocus.value) * blend;
    const i0 = Math.min(8, Math.max(0, Math.floor(f)));
    const i1 = Math.min(8, i0 + 1);
    const fr = f - i0;
    v.target.lerpVectors(bus.planetWorld[i0], bus.planetWorld[i1], fr);

    // slow ambient orbital drift of the camera itself
    yaw.current += d * 0.05 * motion.current;
    v.off
      .set(bus.offset.x, bus.offset.y, bus.offset.z)
      .applyAxisAngle(Y_AXIS, yaw.current);

    const rScale = THREE.MathUtils.lerp(bus.radii[i0], bus.radii[i1], fr) / 1.25;
    v.moff
      .set(bus.manualOffset.x, bus.manualOffset.y, bus.manualOffset.z)
      .multiplyScalar(rScale);
    v.off.lerp(v.moff, blend);

    v.desired.copy(v.target).add(v.off);
    if (!QUALITY.mobile) {
      v.desired.x += bus.mouse.x * 0.7;
      v.desired.y += -bus.mouse.y * 0.45;
    }

    const k = 1 - Math.exp(-DAMP * d);
    camera.position.lerp(v.desired, k);

    // transition shake
    bus.shake *= Math.exp(-2.6 * d);
    if (bus.shake > 0.001 && !QUALITY.reduced) {
      camera.position.x += (Math.random() - 0.5) * bus.shake;
      camera.position.y += (Math.random() - 0.5) * bus.shake;
    }

    v.look.lerp(v.target, Math.min(1, k * 1.6));
    camera.lookAt(v.look);

    // global orbit slow-down while a world is emphasized
    let maxE = 0;
    for (let i = 1; i <= 8; i++) {
      let e = 1 - Math.min(Math.abs(f - i), 1);
      e *= e;
      if (e > maxE) maxE = e;
    }
    bus.slowFactor = 1 - 0.6 * Math.max(maxE, blend);
  });

  return null;
}

export default function UniverseScene() {
  const set = useStore((s) => s.set);

  return (
    <Canvas
      dpr={QUALITY.mobile ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: 55, near: 0.1, far: 500, position: [0, 7, 92] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={() => set({ ready: true })}
    >
      <color attach="background" args={["#020409"]} />
      <fogExp2 attach="fog" args={["#020409", 0.006]} />
      <ambientLight intensity={0.35} />

      <CameraRig />
      <Core />
      {TECHS.map((t, i) => (
        <TechPlanet key={t.id} cfg={t} index={i + 1} />
      ))}
      <ParticleField />
      <Stars
        radius={140}
        depth={70}
        count={QUALITY.mobile ? 1400 : 4200}
        factor={4}
        saturation={0}
        fade
        speed={QUALITY.reduced ? 0 : 0.5}
      />

      {POST_FX && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={1.15} luminanceThreshold={0.16} mipmapBlur radius={0.72} />
          <ChromaticAberration
            offset={new THREE.Vector2(0.00055, 0.00035)}
            radialModulation={false}
            modulationOffset={0.15}
          />
          <Vignette eskil={false} offset={0.18} darkness={0.78} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
