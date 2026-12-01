"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import { easing } from "maath";

// Lighter warm skin tone, bald scalp (zero hair), zero glasses
const SKIN_COLOR = "#B88462";
const BEARD_COLOR = "#1A1A1A";
const EYE_COLOR = "#0A0A0A";
const BLADE_COLOR = "#EFECE6";
const STEEL_TRIM = "#D4D1C9";
const SCABBARD_DARK = "#0A0A0A";

export type AttireTone = "white" | "black";

interface NinjaRigProps {
  attireTone: AttireTone;
  scrollRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  dashDirRef: MutableRefObject<number>;
  runUntilRef: MutableRefObject<number>;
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
    legAngle: number;
    drawn: boolean;
    slashing: boolean;
    backflipping: boolean;
    running: boolean;
    bowing: boolean;
    curtainTracking: boolean;
  }) => void;
}

function createToonGradientMap() {
  const colors = new Uint8Array([102, 102, 102, 255, 198, 198, 198, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function NinjaRig({
  attireTone,
  scrollRef,
  pointerRef,
  dashDirRef,
  runUntilRef,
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
  const leftArmGroup = useRef<THREE.Group>(null);
  const katanaArmGroup = useRef<THREE.Group>(null);
  const legsGroup = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const scarfTailRef = useRef<THREE.Mesh>(null);
  const runPhaseRef = useRef(0);
  const slashAngleRef = useRef(0);
  const slashTargetRef = useRef(0);
  const wasFlippingRef = useRef(false);
  const gradientMap = useMemo(() => createToonGradientMap(), []);

  // White attire over dark mode/dark sections; black attire over light mode/light sections
  const isWhiteAttire = attireTone === "white";
  const suitColor = isWhiteAttire ? "#F4F2EC" : "#14161A";
  const pantsColor = isWhiteAttire ? "#E6E3DA" : "#101216";
  const harnessColor = isWhiteAttire ? "#BDB9AE" : "#444A56";
  const scarfColor = isWhiteAttire ? "#E06B56" : "#9A3221";

  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
      gradientMap.dispose();
    };
  }, [gradientMap, invalidate, invalidateRef]);

  // Repaint immediately when adaptive attire flips between white and black
  useEffect(() => {
    invalidate();
  }, [attireTone, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const body = bodyGroup.current;
    const head = headGroup.current;
    const leftArm = leftArmGroup.current;
    const arm = katanaArmGroup.current;
    const legs = legsGroup.current;
    const leftLeg = leftLegRef.current;
    const rightLeg = rightLegRef.current;
    const scarfTail = scarfTailRef.current;
    if (!body || !head || !leftArm || !arm || !legs || !leftLeg || !rightLeg) return;

    const now = performance.now();
    const running = !reducedMotion && now < runUntilRef.current;
    if (running) {
      runPhaseRef.current += dt * 22;
    }

    dashDirRef.current *= Math.pow(0.08, dt);
    if (Math.abs(dashDirRef.current) < 0.01 && !running) {
      dashDirRef.current = 0;
    }

    // 360-degree aerial backflip
    let backflipping = false;
    let flipRot = 0;
    let jumpY = 0;
    let legTuck = 0;
    if (flipStartRef.current !== null && !reducedMotion) {
      const flipElapsed = now - flipStartRef.current;
      const FLIP_DURATION = 680;
      if (flipElapsed <= FLIP_DURATION) {
        backflipping = true;
        const t = flipElapsed / FLIP_DURATION;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        flipRot = -Math.PI * 2 * eased;
        jumpY = Math.sin(t * Math.PI) * 0.48;
        legTuck = Math.sin(t * Math.PI) * 0.95;
      } else {
        flipStartRef.current = null;
      }
    }

    // Sprint bounce while running across sections
    const strideSin = running ? Math.sin(runPhaseRef.current) : 0;
    const sprintBounce = running && !backflipping ? Math.abs(strideSin) * 0.14 : 0;
    body.position.y = -0.18 + jumpY + sprintBounce;

    // Command Palette bow (+0.40 rad forward lean)
    let bowing = false;
    let bowBodyPitch = 0;
    let bowHeadPitch = 0;
    if (bowStartRef.current !== null && !reducedMotion) {
      const bowElapsed = now - bowStartRef.current;
      if (bowElapsed <= 1800) {
        bowing = true;
        bowBodyPitch = bowElapsed < 1100 ? 0.4 : 0;
        bowHeadPitch = bowElapsed < 1100 ? 0.16 : 0;
      } else {
        bowStartRef.current = null;
      }
    }

    // Orient toward dash direction when running, plus subtle cursor lean at rest
    const px = Math.max(-1, Math.min(1, pointerRef.current.x));
    const py = Math.max(-1, Math.min(1, pointerRef.current.y));
    const dashYaw = running ? dashDirRef.current * 0.62 : px * 0.14;
    const dashRoll = running ? -dashDirRef.current * 0.16 : -px * 0.04;
    const sprintLean = running ? 0.36 : 0;

    if (backflipping) {
      body.rotation.x = flipRot;
      body.rotation.y = dashYaw;
      body.rotation.z = dashRoll;
      wasFlippingRef.current = true;
    } else {
      if (wasFlippingRef.current) {
        body.rotation.x = 0;
        wasFlippingRef.current = false;
      }
      const targetPitch = bowBodyPitch + sprintLean;
      easing.dampE(body.rotation, [targetPitch, dashYaw, dashRoll], 0.1, dt);
    }

    // Scissor running legs vs tucked backflip vs calm standing stance
    const targetLeftLegX = backflipping ? 0.1 : running ? strideSin * 0.95 : 0.06;
    const targetRightLegX = backflipping ? -0.1 : running ? -strideSin * 0.95 : -0.06;
    easing.damp(leftLeg.rotation, "x", targetLeftLegX, 0.06, dt);
    easing.damp(rightLeg.rotation, "x", targetRightLegX, 0.06, dt);
    easing.dampE(legs.rotation, [legTuck, 0, 0], 0.08, dt);

    // Pumping left arm during sprint, resting slightly angled otherwise
    const targetLeftArmX = running ? -strideSin * 0.78 + 0.32 : 0.22;
    easing.damp(leftArm.rotation, "x", targetLeftArmX, 0.07, dt);

    // Whip crimson ninja scarf tail during sprinting & backflips
    if (scarfTail) {
      scarfTail.rotation.x =
        0.52 + (running ? 0.58 + Math.abs(strideSin) * 0.22 : 0) + (backflipping ? 0.45 : 0);
    }

    // Head tracks Route Curtain, otherwise follows cursor pointer + slight sprint counterbalance
    const curtain = curtainTrackRef.current;
    const curtainTracking = Boolean(curtain.active && !reducedMotion);
    let targetHeadYaw: number;
    let targetHeadPitch: number;
    if (curtainTracking) {
      const sweeping = curtain.phase === "slash" || curtain.phase === "split";
      targetHeadYaw = sweeping ? Math.PI / 6 : -Math.PI / 6;
      targetHeadPitch = (sweeping ? -0.1 : 0.08) + bowHeadPitch;
    } else {
      targetHeadYaw = px * (Math.PI / 6) + (running ? dashDirRef.current * 0.18 : 0);
      targetHeadPitch =
        -py * (Math.PI / 12) + bowHeadPitch - (running ? 0.2 : 0) - (backflipping ? 0.16 : 0);
    }
    easing.dampE(head.rotation, [targetHeadPitch, targetHeadYaw, 0], curtainTracking ? 0.08 : 0.12, dt);

    // Katana combat stance: pulled sleekly behind torso when sprinting, ready stance when scrolled
    const drawn = scrollRef.current > 0.12;
    const baseRotX = running ? 0.72 : drawn ? -1.02 : 0.36;
    const baseRotY = running ? -0.35 : drawn ? 0.28 : -0.16;
    const baseRotZ = running ? -0.38 : drawn ? 0.2 : -0.3;

    let slashing = false;
    if (slashStartRef.current !== null && !reducedMotion) {
      const elapsed = now - slashStartRef.current;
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
        legAngle: Number(leftLeg.rotation.x.toFixed(3)),
        drawn,
        slashing,
        backflipping,
        running,
        bowing,
        curtainTracking,
      });
    }

    const eps = 0.002;
    const restingPitch = bowBodyPitch + sprintLean;
    const needsNextFrame =
      running ||
      backflipping ||
      slashing ||
      bowing ||
      curtainTracking ||
      Math.abs(body.rotation.x - restingPitch) > eps ||
      Math.abs(body.rotation.y - dashYaw) > eps ||
      Math.abs(head.rotation.y - targetHeadYaw) > eps ||
      Math.abs(head.rotation.x - targetHeadPitch) > eps ||
      Math.abs(arm.rotation.x - (baseRotX + slashAngleRef.current)) > eps ||
      Math.abs(leftLeg.rotation.x - targetLeftLegX) > eps ||
      Math.abs(legs.rotation.x - legTuck) > eps ||
      Math.abs(leftArm.rotation.x - targetLeftArmX) > eps ||
      Math.abs(slashAngleRef.current - slashTargetRef.current) > eps;

    if (needsNextFrame) {
      state.invalidate();
    }
  });

  return (
    <group>
      <group ref={bodyGroup} position={[0, -0.18, 0]}>
        {/* Articulated Running / Backflip Legs */}
        <group ref={legsGroup} position={[0, -0.34, 0]}>
          <mesh ref={leftLegRef} position={[-0.17, -0.34, 0.02]} rotation={[0.06, 0, 0.05]}>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={pantsColor} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh ref={rightLegRef} position={[0.17, -0.34, -0.02]} rotation={[-0.06, 0, -0.05]}>
            <capsuleGeometry args={[0.11, 0.44, 4, 8]} />
            <meshToonMaterial color={pantsColor} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
        </group>

        {/* Torso (High-Contrast White on Dark, Black on Light) */}
        <mesh position={[0, 0.1, 0]}>
          <capsuleGeometry args={[0.34, 0.56, 5, 10]} />
          <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Shinobi Chest Harness + Shuriken Emblem */}
        <mesh position={[0, 0.14, 0.29]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.09, 0.62, 0.08]} />
          <meshToonMaterial color={harnessColor} gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0.02, 0.22, 0.34]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.11, 0.11, 0.04]} />
          <meshToonMaterial color={STEEL_TRIM} gradientMap={gradientMap} />
        </mesh>

        {/* Crimson Waist Sash */}
        <mesh position={[0, -0.22, 0.01]}>
          <cylinderGeometry args={[0.35, 0.36, 0.15, 12]} />
          <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          <Outlines thickness={4} color="#0A0A0A" />
        </mesh>

        {/* Crimson Shinobi Neck Scarf + Trailing Cloth */}
        <mesh position={[0, 0.46, 0.02]}>
          <cylinderGeometry args={[0.29, 0.33, 0.14, 12]} />
          <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          <Outlines thickness={3} color="#0A0A0A" />
        </mesh>
        <mesh
          ref={scarfTailRef}
          position={[-0.14, 0.36, -0.36]}
          rotation={[0.52, -0.18, -0.22]}
        >
          <boxGeometry args={[0.14, 0.58, 0.05]} />
          <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          <Outlines thickness={3} color="#0A0A0A" />
        </mesh>

        {/* Twin Crossed Back Katana Scabbards */}
        <group position={[0, 0.2, -0.34]}>
          <mesh position={[-0.12, 0.1, 0]} rotation={[0.08, 0, 0.52]}>
            <cylinderGeometry args={[0.036, 0.036, 1.05, 8]} />
            <meshToonMaterial color={SCABBARD_DARK} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[-0.36, 0.52, -0.02]} rotation={[0.08, 0, 0.52]}>
            <cylinderGeometry args={[0.048, 0.048, 0.24, 8]} />
            <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.12, 0.1, 0]} rotation={[0.08, 0, -0.52]}>
            <cylinderGeometry args={[0.036, 0.036, 1.05, 8]} />
            <meshToonMaterial color={SCABBARD_DARK} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.36, 0.52, -0.02]} rotation={[0.08, 0, -0.52]}>
            <cylinderGeometry args={[0.048, 0.048, 0.24, 8]} />
            <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Left Pumping Running Arm */}
        <group ref={leftArmGroup} position={[-0.45, 0.3, 0]} rotation={[0.22, 0, 0.24]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>
        </group>

        {/* Right Katana Arm */}
        <group ref={katanaArmGroup} position={[0.45, 0.34, 0.06]}>
          <mesh position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>

          <group position={[0.04, -0.48, 0.12]} rotation={[Math.PI / 2.7, 0, -0.24]}>
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.04, 0.045, 0.34, 8]} />
              <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.16]} />
              <meshToonMaterial color={SCABBARD_DARK} gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <boxGeometry args={[0.03, 1.24, 0.08]} />
              <meshToonMaterial color={BLADE_COLOR} gradientMap={gradientMap} />
              <Outlines thickness={3} color="#0A0A0A" />
            </mesh>
          </group>
        </group>

        {/* Smooth Bald Head (Zero Hair, Lighter Warm Skin, Zero Glasses) */}
        <group ref={headGroup} position={[0, 0.84, 0]}>
          {/* Face Block */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.58, 0.62, 0.56]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={4} color="#0A0A0A" />
          </mesh>

          {/* Rounded Bare Bald Cranium Dome (Zero Hair / Zero Hood) */}
          <mesh position={[0, 0.27, 0]} scale={[1.0, 0.42, 0.96]}>
            <sphereGeometry args={[0.31, 14, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={3} color="#0A0A0A" />
          </mesh>

          {/* Mustache + Clean Beard Silhouette (Zero Glasses) */}
          <mesh position={[0, -0.1, 0.29]}>
            <boxGeometry args={[0.25, 0.055, 0.04]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.22, 0.25]}>
            <boxGeometry args={[0.44, 0.18, 0.13]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Clean Expressive Eyes & Eyebrows (No Glasses) */}
          <mesh position={[-0.13, 0.04, 0.29]}>
            <boxGeometry args={[0.08, 0.065, 0.03]} />
            <meshBasicMaterial color={EYE_COLOR} />
          </mesh>
          <mesh position={[0.13, 0.04, 0.29]}>
            <boxGeometry args={[0.08, 0.065, 0.03]} />
            <meshBasicMaterial color={EYE_COLOR} />
          </mesh>
          <mesh position={[-0.13, 0.125, 0.295]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.12, 0.028, 0.025]} />
            <meshBasicMaterial color={BEARD_COLOR} />
          </mesh>
          <mesh position={[0.13, 0.125, 0.295]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.12, 0.028, 0.025]} />
            <meshBasicMaterial color={BEARD_COLOR} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function SamuraiScene({
  scrollProgress,
  attireTone = "black",
  onSamuraiClick,
}: {
  scrollProgress?: number;
  attireTone?: AttireTone;
  onSamuraiClick?: () => void;
}) {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dashDirRef = useRef(0);
  const runUntilRef = useRef(0);
  const slashStartRef = useRef<number | null>(null);
  const flipStartRef = useRef<number | null>(null);
  const bowStartRef = useRef<number | null>(null);
  const curtainTrackRef = useRef<{ active: boolean; phase: string }>({
    active: false,
    phase: "charge",
  });
  const invalidateRef = useRef<(() => void) | null>(null);
  const [slashFlash, setSlashFlash] = useState(false);
  const [runningStreak, setRunningStreak] = useState(false);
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

    let streakTimer: number | null = null;
    const onDash = (e: Event) => {
      const dir = (e as CustomEvent<{ dir?: number }>).detail?.dir || 0;
      if (dir !== 0) {
        dashDirRef.current = Math.max(-1, Math.min(1, dir));
        runUntilRef.current = performance.now() + 620;
        if (debugNodeRef.current) {
          debugNodeRef.current.dataset.samuraiRunning = "true";
        }
        setRunningStreak(true);
        if (streakTimer !== null) window.clearTimeout(streakTimer);
        streakTimer = window.setTimeout(() => {
          streakTimer = null;
          setRunningStreak(false);
        }, 420);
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
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ja-ninja-dash", onDash);
    window.addEventListener("ja-slash-trigger", onSlashTrigger);
    window.addEventListener("ja-ninja-flip", onFlipTrigger);
    window.addEventListener("ja-samurai-bow", onBowTrigger);
    window.addEventListener("ja-curtain-track", onCurtainTrack);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ja-ninja-dash", onDash);
      window.removeEventListener("ja-slash-trigger", onSlashTrigger);
      window.removeEventListener("ja-ninja-flip", onFlipTrigger);
      window.removeEventListener("ja-samurai-bow", onBowTrigger);
      window.removeEventListener("ja-curtain-track", onCurtainTrack);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      if (streakTimer !== null) window.clearTimeout(streakTimer);
    };
  }, [scrollProgress]);

  return (
    <div
      ref={debugNodeRef}
      data-samurai-scene="mounted"
      data-samurai-attire={attireTone}
      data-samurai-slashing={slashFlash ? "true" : "false"}
      aria-hidden="true"
      onClick={onSamuraiClick}
      className="pointer-events-auto cursor-pointer absolute inset-0 w-full h-full bg-transparent"
    >
      {/* Translucent anime sprint speed streaks while running across sections */}
      {runningStreak && !reducedMotion && (
        <svg
          aria-hidden="true"
          data-samurai-speed-lines="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 w-full h-full overflow-visible opacity-75"
        >
          <line x1="6" y1="28" x2="36" y2="28" stroke="#9A3221" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="2" y1="48" x2="28" y2="48" stroke={attireTone === "white" ? "#FAFAF8" : "#0A0A0A"} strokeWidth="2" strokeLinecap="round" />
          <line x1="10" y1="68" x2="38" y2="68" stroke="#9A3221" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      <Canvas
        aria-hidden="true"
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, stencil: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.22, 4.95], fov: 42 }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "transparent" }}
      >
        <ambientLight intensity={0.72} />
        <directionalLight position={[5, 5, 5]} intensity={1.55} />
        <NinjaRig
          attireTone={attireTone}
          scrollRef={scrollRef}
          pointerRef={pointerRef}
          dashDirRef={dashDirRef}
          runUntilRef={runUntilRef}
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
            const legAngle = String(s.legAngle);
            const drawn = s.drawn ? "true" : "false";
            const bowing = s.bowing ? "true" : "false";
            const flipping = s.backflipping ? "true" : "false";
            const running = s.running ? "true" : "false";
            const curtain = s.curtainTracking ? "true" : "false";
            if (node.dataset.samuraiYaw !== yaw) node.dataset.samuraiYaw = yaw;
            if (node.dataset.samuraiPitch !== pitch) node.dataset.samuraiPitch = pitch;
            if (node.dataset.samuraiFlipRot !== flipRot) node.dataset.samuraiFlipRot = flipRot;
            if (node.dataset.samuraiLegAngle !== legAngle) node.dataset.samuraiLegAngle = legAngle;
            if (node.dataset.samuraiDrawn !== drawn) node.dataset.samuraiDrawn = drawn;
            if (node.dataset.samuraiBowing !== bowing) node.dataset.samuraiBowing = bowing;
            if (node.dataset.samuraiBackflipping !== flipping) node.dataset.samuraiBackflipping = flipping;
            if (node.dataset.samuraiRunning !== running) node.dataset.samuraiRunning = running;
            if (node.dataset.samuraiCurtain !== curtain) node.dataset.samuraiCurtain = curtain;
          }}
        />
      </Canvas>

      {/* Diagonal translucent crimson sword crescent streak */}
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
