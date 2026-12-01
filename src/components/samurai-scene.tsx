"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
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
  bowStartRef: MutableRefObject<number | null>;
  curtainTrackRef: MutableRefObject<{ active: boolean; phase: string }>;
  invalidateRef: MutableRefObject<(() => void) | null>;
  reducedMotion: boolean;
  onStateSample?: (state: {
    headYaw: number;
    bodyPitch: number;
    drawn: boolean;
    slashing: boolean;
    bowing: boolean;
    curtainTracking: boolean;
  }) => void;
}

function createToonGradientMap() {
  const colors = new Uint8Array([92, 92, 92, 255, 192, 192, 192, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function SamuraiRig({
  scrollRef,
  pointerRef,
  slashStartRef,
  bowStartRef,
  curtainTrackRef,
  invalidateRef,
  reducedMotion,
  onStateSample,
}: SamuraiRigProps) {
  const invalidate = useThree((s) => s.invalidate);
  const bodyGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const katanaArmGroup = useRef<THREE.Group>(null);
  const slashAngleRef = useRef(0);
  const slashTargetRef = useRef(0);
  const gradientMap = useMemo(() => createToonGradientMap(), []);

  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
      gradientMap.dispose();
    };
  }, [gradientMap, invalidate, invalidateRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const body = bodyGroup.current;
    const head = headGroup.current;
    const arm = katanaArmGroup.current;
    if (!body || !head || !arm) return;

    // 3b. Subtle breathing during active kinematics, grounded -0.35 at rest
    if (!reducedMotion) {
      body.position.y = -0.35 + Math.sin(state.clock.elapsedTime * 2) * 0.03;
    } else {
      body.position.y = -0.35;
    }

    // Command Palette bow animation (body leans forward ~0.36 rad over ~1.8s)
    let bowing = false;
    let targetBodyPitch = 0;
    let bowHeadPitch = 0;
    if (bowStartRef.current !== null && !reducedMotion) {
      const bowElapsed = performance.now() - bowStartRef.current;
      if (bowElapsed <= 1800) {
        bowing = true;
        targetBodyPitch = bowElapsed < 1100 ? 0.36 : 0;
        bowHeadPitch = bowElapsed < 1100 ? 0.16 : 0;
      } else {
        bowStartRef.current = null;
      }
    }
    easing.dampE(body.rotation, [targetBodyPitch, 0, 0], 0.09, dt);

    // 3a/3c. Head tracks Route Curtain during transitions, otherwise tracks cursor
    const curtain = curtainTrackRef.current;
    const curtainTracking = Boolean(curtain.active && !reducedMotion);
    let targetYaw: number;
    let targetPitch: number;
    if (curtainTracking) {
      const sweeping = curtain.phase === "slash" || curtain.phase === "split";
      targetYaw = sweeping ? Math.PI / 6 : -Math.PI / 6;
      targetPitch = (sweeping ? -0.1 : 0.08) + bowHeadPitch;
    } else {
      const px = Math.max(-1, Math.min(1, pointerRef.current.x));
      const py = Math.max(-1, Math.min(1, pointerRef.current.y));
      targetYaw = px * (Math.PI / 8);
      targetPitch = -py * (Math.PI / 14) + bowHeadPitch;
    }
    easing.dampE(head.rotation, [targetPitch, targetYaw, 0], curtainTracking ? 0.08 : 0.14, dt);

    // Scroll to draw katana (sheathed at hip -> combat stance for scrollProgress > 0.2)
    const drawn = scrollRef.current > 0.2;
    const baseRotX = drawn ? -1.05 : 0.42;
    const baseRotY = drawn ? 0.28 : -0.18;
    const baseRotZ = drawn ? 0.22 : -0.34;

    // 0.2s spring swing on 'ja-slash-trigger' using maath damping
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
        bodyPitch: Number(body.rotation.x.toFixed(3)),
        drawn,
        slashing,
        bowing,
        curtainTracking,
      });
    }

    // Request next frame only while actively animating/damping (0 idle WebGL draw cost)
    const eps = 0.002;
    const needsNextFrame =
      slashing ||
      bowing ||
      curtainTracking ||
      Math.abs(body.rotation.x - targetBodyPitch) > eps ||
      Math.abs(head.rotation.y - targetYaw) > eps ||
      Math.abs(head.rotation.x - targetPitch) > eps ||
      Math.abs(arm.rotation.x - (baseRotX + slashAngleRef.current)) > eps ||
      Math.abs(slashAngleRef.current - slashTargetRef.current) > eps;
    if (needsNextFrame) {
      state.invalidate();
    }
  });

  return (
    <group>

      <group ref={bodyGroup} position={[0, -0.35, 0]}>
        {/* Lower haori / kimono skirt (dark silhouette; outline skipped to minimize draw calls) */}
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.38, 0.48, 0.72, 10]} />
          <meshToonMaterial color={HAIR_COLOR} gradientMap={gradientMap} />
        </mesh>

        {/* Torso (charcoal shirt/kimono referencing /joel-photo.jpg) */}
        <mesh position={[0, 0.14, 0]}>
          <capsuleGeometry args={[0.36, 0.62, 6, 12]} />
          <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Kimono stripe / collar trim */}
        <mesh position={[0, 0.12, 0.34]}>
          <boxGeometry args={[0.34, 0.08, 0.08]} />
          <meshToonMaterial color={KIMONO_ACCENT} gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0, -0.22, 0.01]}>
          <cylinderGeometry args={[0.38, 0.39, 0.16, 12]} />
          <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Left Arm + Black Watch Silhouette */}
        <group position={[-0.48, 0.34, 0]} rotation={[0.18, 0, 0.24]}>
          <mesh position={[0, -0.28, 0]}>
            <capsuleGeometry args={[0.11, 0.46, 4, 8]} />
            <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.48, 0.03]}>
            <boxGeometry args={[0.18, 0.08, 0.18]} />
            <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Right Katana Arm Group (animates on scroll + ja-slash-trigger) */}
        <group ref={katanaArmGroup} position={[0.48, 0.38, 0.06]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={KIMONO_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Katana Attached to Right Hand Group */}
          <group position={[0.04, -0.52, 0.12]} rotation={[Math.PI / 2.7, 0, -0.24]}>
            {/* Tsuka Hilt */}
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.04, 0.045, 0.34, 8]} />
              <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
            </mesh>
            {/* Tsuba Guard */}
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.035, 12]} />
              <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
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
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.64, 0.7, 0.62]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Hair Cap */}
          <mesh position={[0, 0.29, -0.02]}>
            <boxGeometry args={[0.68, 0.2, 0.66]} />
            <meshToonMaterial color={HAIR_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Mustache & Full Chin Beard referencing /joel-photo.jpg */}
          <mesh position={[0, -0.11, 0.32]}>
            <boxGeometry args={[0.28, 0.07, 0.05]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.26, 0.28]}>
            <boxGeometry args={[0.48, 0.22, 0.16]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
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
            <mesh>
              <coneGeometry args={[1.22, 0.24, 24]} />
              <meshToonMaterial color={KASA_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={4} color="#0A0A0A" />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.42, 0.44, 0.08, 16]} />
              <meshToonMaterial color={BELT_COLOR} gradientMap={gradientMap} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Hard Comic-Book Drop Shadow (zero offscreen render-target cost) */}
      <group position={[0, -1.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <circleGeometry args={[0.92, 24]} />
          <meshBasicMaterial color="#0A0A0A" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0.005]}>
          <circleGeometry args={[0.58, 20]} />
          <meshBasicMaterial color="#0A0A0A" transparent opacity={0.32} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function SamuraiScene({
  scrollProgress,
  onSamuraiClick,
}: {
  scrollProgress?: number;
  onSamuraiClick?: () => void;
}) {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const slashStartRef = useRef<number | null>(null);
  const bowStartRef = useRef<number | null>(null);
  const curtainTrackRef = useRef<{ active: boolean; phase: string }>({
    active: false,
    phase: "charge",
  });
  const invalidateRef = useRef<(() => void) | null>(null);
  const [slashFlash, setSlashFlash] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const debugNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof scrollProgress === "number") {
      scrollRef.current = scrollProgress;
      invalidateRef.current?.();
    }
  }, [scrollProgress]);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      invalidateRef.current?.();
    };

    const onScroll = () => {
      if (typeof scrollProgress === "number") return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      invalidateRef.current?.();
    };

    let flashTimer: number | null = null;
    const onSlashTrigger = () => {
      slashStartRef.current = performance.now();
      invalidateRef.current?.();
      setSlashFlash(true);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => {
        flashTimer = null;
        setSlashFlash(false);
      }, 520);
    };

    const onBowTrigger = () => {
      bowStartRef.current = performance.now();
      if (debugNodeRef.current) {
        debugNodeRef.current.dataset.samuraiBowing = "true";
      }
      invalidateRef.current?.();
    };

    const onCurtainTrack = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean; phase?: string }>).detail;
      curtainTrackRef.current = {
        active: Boolean(detail?.active),
        phase: detail?.phase || "charge",
      };
      invalidateRef.current?.();
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ja-slash-trigger", onSlashTrigger);
    window.addEventListener("ja-samurai-bow", onBowTrigger);
    window.addEventListener("ja-curtain-track", onCurtainTrack);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ja-slash-trigger", onSlashTrigger);
      window.removeEventListener("ja-samurai-bow", onBowTrigger);
      window.removeEventListener("ja-curtain-track", onCurtainTrack);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
    };
  }, [scrollProgress]);

  return (
    <div
      ref={debugNodeRef}
      data-samurai-scene="mounted"
      data-samurai-slashing={slashFlash ? "true" : "false"}
      aria-hidden="true"
      onClick={onSamuraiClick}
      className="pointer-events-auto cursor-pointer absolute inset-0 w-full h-full"
    >
      <Canvas
        aria-hidden="true"
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, stencil: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.14, 4.95], fov: 40 }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <SamuraiRig
          scrollRef={scrollRef}
          pointerRef={pointerRef}
          slashStartRef={slashStartRef}
          bowStartRef={bowStartRef}
          curtainTrackRef={curtainTrackRef}
          invalidateRef={invalidateRef}
          reducedMotion={reducedMotion}
          onStateSample={(s) => {
            const node = debugNodeRef.current;
            if (!node) return;
            const yaw = String(s.headYaw);
            const pitch = String(s.bodyPitch);
            const drawn = s.drawn ? "true" : "false";
            const bowing = s.bowing ? "true" : "false";
            const curtain = s.curtainTracking ? "true" : "false";
            if (node.dataset.samuraiYaw !== yaw) node.dataset.samuraiYaw = yaw;
            if (node.dataset.samuraiPitch !== pitch) node.dataset.samuraiPitch = pitch;
            if (node.dataset.samuraiDrawn !== drawn) node.dataset.samuraiDrawn = drawn;
            if (node.dataset.samuraiBowing !== bowing) node.dataset.samuraiBowing = bowing;
            if (node.dataset.samuraiCurtain !== curtain) node.dataset.samuraiCurtain = curtain;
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
