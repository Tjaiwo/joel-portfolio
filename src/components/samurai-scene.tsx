"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import { easing } from "maath";

// Shinobi-samurai palette anchored to Joel's traits + manga crimson (#9A3221)
const SKIN_COLOR = "#6E4733";
const COWL_COLOR = "#222630";
const TUNIC_COLOR = "#2C3240";
const ARMOR_TRIM = "#565C68";
const BEARD_COLOR = "#111111";
const GLASSES_COLOR = "#0A0A0A";
const SCARF_COLOR = "#9A3221";
const BLADE_COLOR = "#EFECE6";
const STEEL_TRIM = "#C9C6BF";

interface NinjaRigProps {
  scrollRef: MutableRefObject<number>;
  dashDirRef: MutableRefObject<number>;
  slashStartRef: MutableRefObject<number | null>;
  flipStartRef: MutableRefObject<number | null>;
  bowStartRef: MutableRefObject<number | null>;
  curtainTrackRef: MutableRefObject<{ active: boolean; phase: string }>;
  invalidateRef: MutableRefObject<(() => void) | null>;
  reducedMotion: boolean;
  onStateSample?: (state: {
    headYaw: number;
    bodyPitch: number;
    flipRot: number;
    drawn: boolean;
    slashing: boolean;
    backflipping: boolean;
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

function NinjaRig({
  scrollRef,
  dashDirRef,
  slashStartRef,
  flipStartRef,
  bowStartRef,
  curtainTrackRef,
  invalidateRef,
  reducedMotion,
  onStateSample,
}: NinjaRigProps) {
  const invalidate = useThree((s) => s.invalidate);
  const bodyGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const katanaArmGroup = useRef<THREE.Group>(null);
  const legsGroup = useRef<THREE.Group>(null);
  const scarfTailRef = useRef<THREE.Mesh>(null);
  const slashAngleRef = useRef(0);
  const slashTargetRef = useRef(0);
  const wasFlippingRef = useRef(false);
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
    const legs = legsGroup.current;
    const scarfTail = scarfTailRef.current;
    if (!body || !head || !arm || !legs) return;

    // Dash momentum decays smoothly toward forward pose
    dashDirRef.current *= Math.pow(0.08, dt);
    if (Math.abs(dashDirRef.current) < 0.01) dashDirRef.current = 0;

    // 360-degree aerial backflip triggered when crossing sections or clicked
    let backflipping = false;
    let flipRot = 0;
    let jumpY = 0;
    let legTuck = 0;
    if (flipStartRef.current !== null && !reducedMotion) {
      const flipElapsed = performance.now() - flipStartRef.current;
      const FLIP_DURATION = 680;
      if (flipElapsed <= FLIP_DURATION) {
        backflipping = true;
        const t = flipElapsed / FLIP_DURATION;
        // Smooth ease-in-out full backward somersault (-2*PI around X)
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        flipRot = -Math.PI * 2 * eased;
        jumpY = Math.sin(t * Math.PI) * 0.48;
        legTuck = Math.sin(t * Math.PI) * 0.95;
      } else {
        flipStartRef.current = null;
      }
    }

    // Subtle agile hover height during active motion + jump arc during backflip
    body.position.y = -0.18 + jumpY;

    // Command Palette bow animation (+0.40 rad forward lean)
    let bowing = false;
    let bowBodyPitch = 0;
    let bowHeadPitch = 0;
    if (bowStartRef.current !== null && !reducedMotion) {
      const bowElapsed = performance.now() - bowStartRef.current;
      if (bowElapsed <= 1800) {
        bowing = true;
        bowBodyPitch = bowElapsed < 1100 ? 0.4 : 0;
        bowHeadPitch = bowElapsed < 1100 ? 0.16 : 0;
      } else {
        bowStartRef.current = null;
      }
    }

    const dashYaw = dashDirRef.current * 0.46;
    const dashRoll = -dashDirRef.current * 0.14;
    if (backflipping) {
      // Directly drive 360deg somersault cleanly without wrapping through Euler shortest path
      body.rotation.x = flipRot;
      body.rotation.y = dashYaw;
      body.rotation.z = dashRoll;
      wasFlippingRef.current = true;
    } else {
      if (wasFlippingRef.current) {
        // Normalize full -2*PI somersault back to 0 so subsequent dampE doesn't unwind 360deg
        body.rotation.x = 0;
        wasFlippingRef.current = false;
      }
      const targetPitch = bowBodyPitch + Math.abs(dashDirRef.current) * 0.16;
      easing.dampE(body.rotation, [targetPitch, dashYaw, dashRoll], 0.1, dt);
    }

    // Tuck legs forward during backflip
    easing.dampE(legs.rotation, [legTuck, 0, 0], 0.08, dt);

    // Whip crimson ninja scarf tail dynamically when leaping/slashing/bowing
    if (scarfTail) {
      const targetScarfRot =
        0.55 + Math.abs(dashDirRef.current) * 0.45 + (backflipping ? 0.55 : 0);
      scarfTail.rotation.x = targetScarfRot;
    }

    // Head tracks Route Curtain during transitions, otherwise aligns with ninja dash & combat stance
    const curtain = curtainTrackRef.current;
    const curtainTracking = Boolean(curtain.active && !reducedMotion);
    let targetHeadYaw: number;
    let targetHeadPitch: number;
    if (curtainTracking) {
      const sweeping = curtain.phase === "slash" || curtain.phase === "split";
      targetHeadYaw = sweeping ? Math.PI / 6 : -Math.PI / 6;
      targetHeadPitch = (sweeping ? -0.1 : 0.08) + bowHeadPitch;
    } else {
      targetHeadYaw = dashDirRef.current * 0.28;
      targetHeadPitch = bowHeadPitch - (backflipping ? 0.18 : 0);
    }
    easing.dampE(head.rotation, [targetHeadPitch, targetHeadYaw, 0], curtainTracking ? 0.08 : 0.12, dt);

    // Katana combat stance (ready stance once scrolled > 0.12)
    const drawn = scrollRef.current > 0.12;
    const baseRotX = drawn ? -1.02 : 0.36;
    const baseRotY = drawn ? 0.28 : -0.16;
    const baseRotZ = drawn ? 0.2 : -0.3;

    // 0.22s agile ninja sword slash
    let slashing = false;
    if (slashStartRef.current !== null && !reducedMotion) {
      const elapsed = performance.now() - slashStartRef.current;
      if (elapsed <= 240) {
        slashing = true;
        slashTargetRef.current = elapsed < 110 ? -1.95 : 0;
      } else {
        slashStartRef.current = null;
        slashTargetRef.current = 0;
      }
    } else {
      slashTargetRef.current = 0;
    }

    const slashWrapper = { v: slashAngleRef.current };
    easing.damp(slashWrapper, "v", slashTargetRef.current, 0.032, dt);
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
        flipRot: Number(flipRot.toFixed(3)),
        drawn,
        slashing,
        backflipping,
        bowing,
        curtainTracking,
      });
    }

    const eps = 0.002;
    const needsNextFrame =
      backflipping ||
      slashing ||
      bowing ||
      curtainTracking ||
      Math.abs(dashDirRef.current) > 0.015 ||
      Math.abs(body.rotation.x - bowBodyPitch) > eps ||
      Math.abs(body.rotation.y - dashYaw) > eps ||
      Math.abs(head.rotation.y - targetHeadYaw) > eps ||
      Math.abs(head.rotation.x - targetHeadPitch) > eps ||
      Math.abs(arm.rotation.x - (baseRotX + slashAngleRef.current)) > eps ||
      Math.abs(legs.rotation.x - legTuck) > eps ||
      Math.abs(slashAngleRef.current - slashTargetRef.current) > eps;

    if (needsNextFrame) {
      state.invalidate();
    }
  });

  return (
    <group>
      <group ref={bodyGroup} position={[0, -0.18, 0]}>
        {/* Articulated Shinobi Legs (tuck cleanly on backflip) */}
        <group ref={legsGroup} position={[0, -0.34, 0]}>
          <mesh position={[-0.17, -0.34, 0.02]} rotation={[0.1, 0, 0.06]}>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={COWL_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0.17, -0.34, -0.02]} rotation={[-0.1, 0, -0.06]}>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={COWL_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
        </group>

        {/* Torso (Sleek Dark Shinobi Tunic) */}
        <mesh position={[0, 0.1, 0]}>
          <capsuleGeometry args={[0.34, 0.56, 5, 10]} />
          <meshToonMaterial color={TUNIC_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Crossed Shinobi Chest Harness + Shuriken Plate */}
        <mesh position={[0, 0.14, 0.29]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.09, 0.62, 0.08]} />
          <meshToonMaterial color={ARMOR_TRIM} gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0.02, 0.22, 0.34]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.11, 0.11, 0.04]} />
          <meshToonMaterial color={STEEL_TRIM} gradientMap={gradientMap} />
        </mesh>

        {/* Crimson Ninja Waist Sash */}
        <mesh position={[0, -0.22, 0.01]}>
          <cylinderGeometry args={[0.35, 0.36, 0.15, 12]} />
          <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Crimson Shinobi Neck Scarf + Trailing Cloth */}
        <mesh position={[0, 0.46, 0.02]}>
          <cylinderGeometry args={[0.29, 0.33, 0.14, 12]} />
          <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={3} color="#0A0A0A" />
        </mesh>
        <mesh
          ref={scarfTailRef}
          position={[-0.14, 0.36, -0.36]}
          rotation={[0.55, -0.18, -0.22]}
        >
          <boxGeometry args={[0.14, 0.58, 0.05]} />
          <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          <Outlines thickness={3} color="#0A0A0A" />
        </mesh>

        {/* Twin Crossed Back Katana Scabbards (Ninja Attribute) */}
        <group position={[0, 0.2, -0.34]}>
          <mesh position={[-0.12, 0.1, 0]} rotation={[0.08, 0, 0.52]}>
            <cylinderGeometry args={[0.036, 0.036, 1.05, 8]} />
            <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[-0.36, 0.52, -0.02]} rotation={[0.08, 0, 0.52]}>
            <cylinderGeometry args={[0.048, 0.048, 0.24, 8]} />
            <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.12, 0.1, 0]} rotation={[0.08, 0, -0.52]}>
            <cylinderGeometry args={[0.036, 0.036, 1.05, 8]} />
            <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.36, 0.52, -0.02]} rotation={[0.08, 0, -0.52]}>
            <cylinderGeometry args={[0.048, 0.048, 0.24, 8]} />
            <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Left Agile Arm */}
        <group position={[-0.45, 0.3, 0]} rotation={[0.25, 0, 0.24]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={TUNIC_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Right Katana Arm Group (slashes & draws on scroll/events) */}
        <group ref={katanaArmGroup} position={[0.45, 0.34, 0.06]}>
          <mesh position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={TUNIC_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Ninjato Blade */}
          <group position={[0.04, -0.48, 0.12]} rotation={[Math.PI / 2.7, 0, -0.24]}>
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.04, 0.045, 0.34, 8]} />
              <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.16]} />
              <meshToonMaterial color={GLASSES_COLOR} gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <boxGeometry args={[0.03, 1.24, 0.08]} />
              <meshToonMaterial color={BLADE_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
          </group>
        </group>

        {/* Head Group: Recognizable Dev Likeness + Shinobi Cowl + Crimson Headband */}
        <group ref={headGroup} position={[0, 0.84, 0]}>
          {/* Face */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.6, 0.64, 0.58]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Shinobi Cowl Top & Back */}
          <mesh position={[0, 0.28, -0.02]}>
            <boxGeometry args={[0.66, 0.2, 0.64]} />
            <meshToonMaterial color={COWL_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Crimson Ninja Headband (Hachimaki) + Trailing Tails */}
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[0.65, 0.11, 0.62]} />
            <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.24, 0.24, -0.44]} rotation={[0.45, 0.25, -0.35]}>
            <boxGeometry args={[0.08, 0.05, 0.42]} />
            <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.14, 0.14, -0.42]} rotation={[-0.25, 0.18, -0.25]}>
            <boxGeometry args={[0.07, 0.05, 0.36]} />
            <meshToonMaterial color={SCARF_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Beard / Mustache + Signature Black Frame Glasses */}
          <mesh position={[0, -0.1, 0.3]}>
            <boxGeometry args={[0.26, 0.06, 0.04]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.23, 0.26]}>
            <boxGeometry args={[0.46, 0.2, 0.14]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[-0.14, 0.05, 0.29]}>
            <boxGeometry args={[0.07, 0.055, 0.03]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>
          <mesh position={[0.14, 0.05, 0.29]}>
            <boxGeometry args={[0.07, 0.055, 0.03]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>
          <mesh position={[-0.14, 0.05, 0.32]}>
            <boxGeometry args={[0.19, 0.12, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} wireframe />
          </mesh>
          <mesh position={[0.14, 0.05, 0.32]}>
            <boxGeometry args={[0.19, 0.12, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} wireframe />
          </mesh>
          <mesh position={[0, 0.07, 0.32]}>
            <boxGeometry args={[0.09, 0.025, 0.02]} />
            <meshBasicMaterial color={GLASSES_COLOR} />
          </mesh>
        </group>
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
  const dashDirRef = useRef(0);
  const slashStartRef = useRef<number | null>(null);
  const flipStartRef = useRef<number | null>(null);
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

    const onScroll = () => {
      if (typeof scrollProgress === "number") return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      invalidateRef.current?.();
    };

    const onDash = (e: Event) => {
      const dir = (e as CustomEvent<{ dir?: number }>).detail?.dir || 0;
      if (dir !== 0) {
        dashDirRef.current = Math.max(-1, Math.min(1, dir));
        invalidateRef.current?.();
      }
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

    const onFlipTrigger = () => {
      flipStartRef.current = performance.now();
      if (debugNodeRef.current) {
        debugNodeRef.current.dataset.samuraiBackflipping = "true";
      }
      invalidateRef.current?.();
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
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ja-ninja-dash", onDash);
    window.addEventListener("ja-slash-trigger", onSlashTrigger);
    window.addEventListener("ja-ninja-flip", onFlipTrigger);
    window.addEventListener("ja-samurai-bow", onBowTrigger);
    window.addEventListener("ja-curtain-track", onCurtainTrack);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ja-ninja-dash", onDash);
      window.removeEventListener("ja-slash-trigger", onSlashTrigger);
      window.removeEventListener("ja-ninja-flip", onFlipTrigger);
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
      className="pointer-events-auto cursor-pointer absolute inset-0 w-full h-full bg-transparent"
    >
      <Canvas
        aria-hidden="true"
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, stencil: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.22, 4.95], fov: 42 }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "transparent" }}
      >
        <ambientLight intensity={0.68} />
        <directionalLight position={[5, 5, 5]} intensity={1.55} />
        <NinjaRig
          scrollRef={scrollRef}
          dashDirRef={dashDirRef}
          slashStartRef={slashStartRef}
          flipStartRef={flipStartRef}
          bowStartRef={bowStartRef}
          curtainTrackRef={curtainTrackRef}
          invalidateRef={invalidateRef}
          reducedMotion={reducedMotion}
          onStateSample={(s) => {
            const node = debugNodeRef.current;
            if (!node) return;
            const yaw = String(s.headYaw);
            const pitch = String(s.bodyPitch);
            const flipRot = String(s.flipRot);
            const drawn = s.drawn ? "true" : "false";
            const bowing = s.bowing ? "true" : "false";
            const flipping = s.backflipping ? "true" : "false";
            const curtain = s.curtainTracking ? "true" : "false";
            if (node.dataset.samuraiYaw !== yaw) node.dataset.samuraiYaw = yaw;
            if (node.dataset.samuraiPitch !== pitch) node.dataset.samuraiPitch = pitch;
            if (node.dataset.samuraiFlipRot !== flipRot) node.dataset.samuraiFlipRot = flipRot;
            if (node.dataset.samuraiDrawn !== drawn) node.dataset.samuraiDrawn = drawn;
            if (node.dataset.samuraiBowing !== bowing) node.dataset.samuraiBowing = bowing;
            if (node.dataset.samuraiBackflipping !== flipping) node.dataset.samuraiBackflipping = flipping;
            if (node.dataset.samuraiCurtain !== curtain) node.dataset.samuraiCurtain = curtain;
          }}
        />
      </Canvas>

      {/* Diagonal translucent crimson sword crescent streak (zero rectangular background) */}
      {slashFlash && (
        <svg
          aria-hidden="true"
          data-samurai-slash-flash="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 w-full h-full overflow-visible"
        >
          <path
            d="M 96 4 Q 44 42 4 96 Q 50 56 96 4 Z"
            fill="#9A3221"
            fillOpacity="0.92"
          />
          <path
            d="M 92 8 Q 48 44 10 92"
            stroke="#FAFAF8"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </div>
  );
}
