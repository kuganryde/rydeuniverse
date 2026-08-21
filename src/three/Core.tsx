import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { bus, motion, QUALITY } from "../state/bus";
import { coreMaterial, segRingMaterial, streamMaterial } from "./shaders";

export default function Core() {
  const core = useRef<THREE.Group>(null!);
  const holo = useRef<THREE.Mesh>(null!);
  const ringA = useRef<THREE.Mesh>(null!);
  const ringB = useRef<THREE.Mesh>(null!);

  const coreMat = useMemo(() => coreMaterial(), []);
  const ringMats = useMemo(
    () => [
      segRingMaterial("#46e5ff", 2.95, 3.12, 36, 0.55),
      segRingMaterial("#3d7bff", 3.9, 4.04, 0, 0.3),
      segRingMaterial("#46e5ff", 5.0, 5.12, 52, 0.32),
    ],
    []
  );
  const stream = useMemo(
    () => streamMaterial("#7ae8ff", QUALITY.mobile ? 2.0 : 2.6, 0.85),
    []
  );

  const streamGeo = useMemo(() => {
    const per = QUALITY.mobile ? 130 : 380;
    const bands = 3;
    const count = per * bands;
    const pos = new Float32Array(count * 3);
    const aT = new Float32Array(count);
    const aR = new Float32Array(count);
    const aS = new Float32Array(count);
    const aY = new Float32Array(count);
    for (let b = 0; b < bands; b++) {
      for (let i = 0; i < per; i++) {
        const k = b * per + i;
        aT[k] = Math.random();
        aR[k] = 3.3 + b * 0.85 + Math.random() * 0.3;
        aS[k] = (0.22 + Math.random() * 0.5) * (b % 2 === 0 ? 1 : -1);
        aY[k] = (Math.random() - 0.5) * (0.5 + b * 0.25);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
    geo.setAttribute("aR", new THREE.BufferAttribute(aR, 1));
    geo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
    geo.setAttribute("aY", new THREE.BufferAttribute(aY, 1));
    return geo;
  }, []);

  useEffect(
    () => () => {
      coreMat.dispose();
      ringMats.forEach((m) => m.dispose());
      stream.dispose();
      streamGeo.dispose();
    },
    [coreMat, ringMats, stream, streamGeo]
  );

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    coreMat.uniforms.uTime.value += d * (0.5 + 0.5 * motion.current);
    stream.uniforms.uTime.value += d * motion.current;
    ringMats[0].uniforms.uTime.value += d * 0.03 * motion.current;
    ringMats[2].uniforms.uTime.value -= d * 0.02 * motion.current;
    if (ringA.current) ringA.current.rotation.z += d * 0.14 * motion.current;
    if (ringB.current) ringB.current.rotation.z -= d * 0.09 * motion.current;
    if (holo.current) {
      holo.current.rotation.y += d * 0.05 * motion.current;
      holo.current.rotation.x += d * 0.02 * motion.current;
    }
    if (!QUALITY.reduced && core.current) {
      core.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.022);
    }
    bus.planetWorld[0].set(0, 0, 0);
  });

  const seg = QUALITY.mobile ? 48 : 72;

  return (
    <group ref={core}>
      {/* energy sphere */}
      <mesh material={coreMat}>
        <sphereGeometry args={[2.2, seg, seg]} />
      </mesh>
      {/* inner glow shell */}
      <mesh scale={1.14}>
        <sphereGeometry args={[2.2, 24, 24]} />
        <meshBasicMaterial
          color="#bff4ff"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* holographic grid cage */}
      <mesh ref={holo} scale={1.5}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial
          color="#46e5ff"
          wireframe
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* rotating digital rings */}
      <mesh ref={ringA} rotation-x={-Math.PI / 2.15} material={ringMats[0]}>
        <ringGeometry args={[2.95, 3.12, 160]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 1.85} rotation-y={0.5} material={ringMats[1]}>
        <ringGeometry args={[3.9, 4.04, 160]} />
      </mesh>
      <mesh ref={ringB} rotation-x={-Math.PI / 2.4} rotation-z={0.8} material={ringMats[2]}>
        <ringGeometry args={[5.0, 5.12, 160]} />
      </mesh>
      {/* orbiting data streams */}
      <points geometry={streamGeo} material={stream} frustumCulled={false} />

      <pointLight color="#7fdcff" intensity={2.6} distance={130} decay={1.4} />

      <Html
        position={[0, 3.7, 0]}
        center
        distanceFactor={18}
        zIndexRange={[20, 10]}
        wrapperClass="pointer-events-none"
      >
        <div
          className="font-hud text-[11px] tracking-[0.35em] whitespace-nowrap select-none"
          style={{ color: "rgba(70,229,255,0.9)", textShadow: "0 0 12px rgba(70,229,255,0.8)" }}
        >
          RYDETECH GLOBAL // CORE
        </div>
      </Html>
    </group>
  );
}
