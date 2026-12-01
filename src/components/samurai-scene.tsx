"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Outlines } from "@react-three/drei";
import { easing } from "maath";

// Reference palette sampled from /joel-photo.jpg
const SKIN_COLOR = "#6E4733";
const HAIR_COLOR = "#141414";
const BEARD_COLOR = "#111111";
const GLASSES_COLOR = "#0A0A0A";
const KIMONO_COLOR = "#2B2E33";
const KIMONO_ACCENT = "#4E5259";
const BELT_COLOR = "#9A3221";
const KASA_COLOR = "#CFA96E";
const BLADE_COLOR = "#EFECE6";

interface SamuraiRigProps {
  scrollRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  slashStartRef: MutableRefObject<number | null>;
  reducedMotion: boolean;
  onStateSample?: (state: { headYaw: number; drawn: boolean; slashing: boolean }) => void;
}

function createToonGradientMap() {
  const colors = new Uint8Array([92, 92, 92, 255, 192, 192, 192, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createKanjiTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#C93B26";
    ctx.font = '900 320px "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("侍", 256, 268);
    tex.needsUpdate = true;
  };
  draw();
  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(draw).catch(() => {});
  }
  return tex;
}

function SamuraiRig({
  scrollRef,
  pointerRef,
  slashStartRef,
  reducedMotion,
  onStateSample,
}: SamuraiRigProps) {
  const bodyGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const katanaArmGroup = useRef<THREE.Group>(null);
  const slashAngleRef = useRef(0);
  const slashTargetRef = useRef(0);
  const gradientMap = useMemo(() => createToonGradientMap(), []);
  const kanjiTex = useMemo(() => createKanjiTexture(), []);

  useEffect(() => {
    return () => {
      gradientMap.dispose();
      kanjiTex.dispose();
    };
  }, [gradientMap, kanjiTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const body = bodyGroup.current;
    const head = headGroup.current;
    const arm = katanaArmGroup.current;
    if (!body || !head || !arm) return;

    // 3b. Idle breathing sine wave
    if (!reducedMotion) {
      body.position.y = -0.35 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    } else {
      body.position.y = -0.35;
    }

    // 3a. Mouse cursor head tracking (up to +/- Math.PI / 8 yaw)
    const px = Math.max(-1, Math.min(1, state.pointer.x || pointerRef.current.x));
    const py = Math.max(-1, Math.min(1, state.pointer.y || pointerRef.current.y));
    const targetYaw = px * (Math.PI / 8);
    const targetPitch = -py * (Math.PI / 14);
    easing.dampE(head.rotation, [targetPitch, targetYaw, 0], 0.14, dt);

    // 3c. Scroll to draw katana (sheathed at hip -> combat stance for scrollProgress > 0.2)
    const drawn = scrollRef.current > 0.2;
    const baseRotX = drawn ? -1.05 : 0.42;
    const baseRotY = drawn ? 0.28 : -0.18;
    const baseRotZ = drawn ? 0.22 : -0.34;

    // 3d. 0.2s spring swing on 'ja-slash-trigger' using maath damping
    let slashing = false;
    if (slashStartRef.current !== null && !reducedMotion) {
      const elapsed = performance.now() - slashStartRef.current;
      if (elapsed <= 220) {
        slashing = true;
        slashTargetRef.current = elapsed < 100 ? -1.85 : 0;
      } else {
        slashStartRef.current = null;
        slashTargetRef.current = 0;
      }
    } else {
      slashTargetRef.current = 0;
    }

    const slashWrapper = { v: slashAngleRef.current };
    easing.damp(slashWrapper, "v", slashTargetRef.current, 0.035, dt);
    slashAngleRef.current = slashWrapper.v;

    easing.dampE(
      arm.rotation,
      [baseRotX + slashAngleRef.current, baseRotY - slashAngleRef.current * 0.45, baseRotZ],
      0.1,
      dt
    );

    if (onStateSample) {
      onStateSample({
        headYaw: Number(head.rotation.y.toFixed(3)),
        drawn,
        slashing,
      });
    }
  });

  return (
    <group>
      {/* Floating Japanese Kanji 侍 behind the character */}
      <mesh position={[0, 0.95, -1.65]}>
        <planeGeometry args={[2.25, 2.25]} />
        <meshBasicMaterial map={kanjiTex} transparent opacity={0.92} depthWrite={false} />
      </mesh>

      <group ref={bodyGroup} position={[0, -0.35, 0]}>
        {/* Lower haori / kimono skirt */}
        <mesh position={[0, -0.58, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.48, 0.72, 10]} />
          <meshToonMaterial color={HAIR_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Torso (charcoal shirt/kimono referencing /joel-photo.jpg) */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.62, 6, 12]} />
          <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Kimono stripe / collar trim */}
        <mesh position={[0, 0.12, 0.34]}>
          <boxGeometry args={[0.34, 0.08, 0.08]} />
          <meshToonMaterial color={KIMONO_ACCENT} gradientMap={gradientMap} />
          <Outlines thickness={3} color="#0A0A0A" />
        </mesh>
        <mesh position={[0, -0.22, 0.01]}>
          <cylinderGeometry args={[0.38, 0.39, 0.16, 12]} />
          <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Left Arm + Black Watch Silhouette */}
        <group position={[-0.48, 0.34, 0]} rotation={[0.18, 0, 0.24]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.46, 4, 8]} />
            <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={3} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.48, 0.03]}>
            <boxGeometry args={[0.18, 0.08, 0.18]} />
            <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Right Katana Arm Group (animates on scroll + ja-slash-trigger) */}
        <group ref={katanaArmGroup} position={[0.48, 0.38, 0.06]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={3} color="#0A0A0A" />
          </mesh>

          {/* Katana Attached to Right Hand Group */}
          <group position={[0.04, -0.52, 0.12]} rotation={[Math.PI / 2.7, 0, -0.24]}>
            {/* Tsuka Hilt */}
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.04, 0.045, 0.34, 8]} />
              <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
            {/* Tsuba Guard */}
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.035, 12]} />
              <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
            {/* Katana Blade */}
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[0.03, 1.32, 0.08]} />
              <meshToonMaterial color={BLADE_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
          </group>
        </group>

        {/* Head Group (Mouse-tracked) */}
        <group ref={headGroup} position={[0, 0.9, 0]}>
          {/* Face / Skull */}
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.64, 0.7, 0.62]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Hair Cap */}
          <mesh position={[0, 0.29, -0.02]}>
            <boxGeometry args={[0.68, 0.2, 0.66]} />
            <meshToonMaterial color={HAIR_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Mustache & Full Chin Beard referencing /joel-photo.jpg */}
          <mesh position={[0, -0.11, 0.32]}>
            <boxGeometry args={[0.28, 0.07, 0.05]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.26, 0.28]}>
            <boxGeometry args={[0.48, 0.22, 0.16]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={3} color="#0A0A0A" />
          </mesh>

          {/* Eyes + Black Frame Glasses */}
          <mesh position={[-0.14, 0.06, 0.31]}>
            <boxGeometry args={[0.07, 0.06, 0.03]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>
          <mesh position={[0.14, 0.06, 0.31]}>
            <boxGeometry args={[0.07, 0.06, 0.03]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>
          {/* Thin Black Glasses Rim & Bridge */}
          <mesh position={[-0.15, 0.06, 0.34]}>
            <boxGeometry args={[0.2, 0.13, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} wireframe />
          </mesh>
          <mesh position={[0.15, 0.06, 0.34]}>
            <boxGeometry args={[0.2, 0.13, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} wireframe />
          </mesh>
          <mesh position={[0, 0.08, 0.34]}>
            <boxGeometry args={[0.1, 0.025, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>

          {/* Wide Flat Kasa Samurai Hat (coneGeometry radius ~1.22, height ~0.24) */}
          <group position={[0, 0.42, 0]} rotation={[0.08, 0, -0.04]}>
            <mesh castShadow>
              <coneGeometry args={[1.22, 0.24, 24]} />
              <meshToonMaterial color={KASA_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={4} color="#0A0A0A" />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.42, 0.44, 0.08, 16]} />
              <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Hard Comic-Book Drop Shadow */}
      <ContactShadows
        position={[0, -1.42, 0]}
        opacity={0.9}
        scale={5.2}
        blur={0.35}
        far={3}
        color="#0A0A0A"
      />
    </group>
  );
}

export default function SamuraiScene({
  scrollProgress,
}: {
  scrollProgress?: number;
}) {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const slashStartRef = useRef<number | null>(null);
  const [slashFlash, setSlashFlash] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const debugNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof scrollProgress === "number") {
      scrollRef.current = scrollProgress;
    }
  }, [scrollProgress]);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      if (typeof scrollProgress === "number") return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    let flashTimer: number | null = null;
    const onSlashTrigger = () => {
      slashStartRef.current = performance.now();
      setSlashFlash(true);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => {
        flashTimer = null;
        setSlashFlash(false);
      }, 520);
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ja-slash-trigger", onSlashTrigger);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ja-slash-trigger", onSlashTrigger);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
    };
  }, [scrollProgress]);

  return (
    <div
      ref={debugNodeRef}
      data-samurai-scene="mounted"
      data-samurai-slashing={slashFlash ? "true" : "false"}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full"
    >
      <Canvas
        aria-hidden="true"
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.14, 5.15], fov: 40 }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <SamuraiRig
          scrollRef={scrollRef}
          pointerRef={pointerRef}
          slashStartRef={slashStartRef}
          reducedMotion={reducedMotion}
          onStateSample={(s) => {
            const node = debugNodeRef.current;
            if (!node) return;
            node.dataset.samuraiYaw = String(s.headYaw);
            node.dataset.samuraiDrawn = s.drawn ? "true" : "false";
          }}
        />
      </Canvas>

      {/* Red clip-path slash flash across canvas at strike peak */}
      {slashFlash && (
        <div
          aria-hidden="true"
          data-samurai-slash-flash="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[#9A3221]/90"
          style={{
            clipPath: "polygon(92% 0%, 100% 0%, 8% 100%, 0% 100%)",
          }}
        />
      )}
    </div>
  );
}
