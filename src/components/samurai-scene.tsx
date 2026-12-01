"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import { easing } from "maath";
import {
  playBackflipWhoosh,
  playCelebrateChime,
  playKatanaWhoosh,
  playOverdrivePowerup,
  playParryClang,
  playSmokePoof,
} from "@/lib/ninja-sfx";

// Lighter warm skin tone, bald scalp (zero hair), zero glasses
const SKIN_COLOR = "#B88462";
const SKIN_HIGHLIGHT = "#D6A382";
const BEARD_COLOR = "#1A1A1A";
const EYE_COLOR = "#0A0A0A";
const BLADE_COLOR = "#EFECE6";
const OVERDRIVE_BLADE_COLOR = "#FF6B52";
const STEEL_TRIM = "#D4D1C9";
const SCABBARD_DARK = "#0A0A0A";

export type AttireTone = "white" | "black";
export type SamuraiPose = "ready" | "meditate" | "architect" | "guard";
export type IdleAction = "none" | "sharpen" | "curious" | "wave";
export type TimeOfDay = "morning" | "day" | "night";

interface NinjaRigProps {
  attireTone: AttireTone;
  pose: SamuraiPose;
  overdrive: boolean;
  timeOfDay: TimeOfDay;
  dragging: boolean;
  scrollRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  dashDirRef: MutableRefObject<number>;
  runUntilRef: MutableRefObject<number>;
  machUntilRef: MutableRefObject<number>;
  slashStartRef: MutableRefObject<number | null>;
  flipStartRef: MutableRefObject<number | null>;
  bowStartRef: MutableRefObject<number | null>;
  parryStartRef: MutableRefObject<number | null>;
  squashStartRef: MutableRefObject<number | null>;
  celebrateUntilRef: MutableRefObject<number>;
  hoverLookUntilRef: MutableRefObject<number>;
  blinkUntilRef: MutableRefObject<number>;
  idleStateRef: MutableRefObject<{ mode: IdleAction; until: number }>;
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
    machDashing: boolean;
    parrying: boolean;
    dragging: boolean;
    bowing: boolean;
    curtainTracking: boolean;
    idleAction: IdleAction;
    mood: string;
    pose: SamuraiPose;
    overdrive: boolean;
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

function ShurikenOrbiter({
  position,
  accentColor,
}: {
  position: [number, number, number];
  accentColor: string;
}) {
  return (
    <group position={position} rotation={[0.4, 0, 0.25]}>
      <mesh>
        <boxGeometry args={[0.26, 0.045, 0.03]} />
        <meshBasicMaterial color="#0A0A0A" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.26, 0.045, 0.03]} />
        <meshBasicMaterial color="#0A0A0A" />
      </mesh>
      <mesh>
        <boxGeometry args={[0.09, 0.09, 0.045]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
    </group>
  );
}

function NinjaRig({
  attireTone,
  pose,
  overdrive,
  timeOfDay,
  dragging,
  scrollRef,
  pointerRef,
  dashDirRef,
  runUntilRef,
  machUntilRef,
  slashStartRef,
  flipStartRef,
  bowStartRef,
  parryStartRef,
  squashStartRef,
  celebrateUntilRef,
  hoverLookUntilRef,
  blinkUntilRef,
  idleStateRef,
  curtainTrackRef,
  invalidateRef,
  reducedMotion,
  onStateSample,
}: NinjaRigProps) {
  const invalidate = useThree((s) => s.invalidate);
  const bodyGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const leftArmGroup = useRef<THREE.Group>(null);
  const katanaArmGroup = useRef<THREE.Group>(null);
  const smearRef = useRef<THREE.Mesh>(null);
  const shadowDiscRef = useRef<THREE.Mesh>(null);
  const legsGroup = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const scarfTailRef = useRef<THREE.Group>(null);
  const scarfTipRef = useRef<THREE.Mesh>(null);
  const archCubeRef = useRef<THREE.Group>(null);
  const shurikenOrbitRef = useRef<THREE.Group>(null);
  const runPhaseRef = useRef(0);
  const slashAngleRef = useRef(0);
  const slashTargetRef = useRef(0);
  const wasFlippingRef = useRef(false);
  const wasMovingRef = useRef(false);
  const gradientMap = useMemo(() => createToonGradientMap(), []);

  // White attire over dark mode/dark sections; black attire over light mode/light sections
  const isWhiteAttire = attireTone === "white";
  const suitColor = isWhiteAttire ? "#F4F2EC" : "#14161A";
  const pantsColor = isWhiteAttire ? "#E6E3DA" : "#101216";
  const harnessColor = isWhiteAttire ? "#BDB9AE" : "#444A56";
  const bracerColor = isWhiteAttire ? "#D4CFC4" : "#282C34";
  const scarfColor = overdrive ? "#FF4B33" : isWhiteAttire ? "#E06B56" : "#9A3221";
  const outlineColor = overdrive ? "#E06B56" : "#0A0A0A";
  const outlineThickness = overdrive ? 5.5 : 4;
  const bladeColor = overdrive ? OVERDRIVE_BLADE_COLOR : BLADE_COLOR;

  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
      gradientMap.dispose();
    };
  }, [gradientMap, invalidate, invalidateRef]);

  useEffect(() => {
    invalidate();
  }, [attireTone, pose, overdrive, timeOfDay, dragging, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const body = bodyGroup.current;
    const head = headGroup.current;
    const leftEye = leftEyeRef.current;
    const rightEye = rightEyeRef.current;
    const leftBrow = leftBrowRef.current;
    const rightBrow = rightBrowRef.current;
    const leftArm = leftArmGroup.current;
    const arm = katanaArmGroup.current;
    const smear = smearRef.current;
    const shadowDisc = shadowDiscRef.current;
    const legs = legsGroup.current;
    const leftLeg = leftLegRef.current;
    const rightLeg = rightLegRef.current;
    const scarfTail = scarfTailRef.current;
    const scarfTip = scarfTipRef.current;
    const archCube = archCubeRef.current;
    const shurikenOrbit = shurikenOrbitRef.current;
    if (!body || !head || !leftArm || !arm || !legs || !leftLeg || !rightLeg) return;

    const now = performance.now();
    const machDashing = !reducedMotion && now < machUntilRef.current;
    const running = (!reducedMotion && now < runUntilRef.current) || machDashing;
    if (running) {
      runPhaseRef.current += dt * (machDashing ? 28 : 22);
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

    // Parry / Deflect state (420ms)
    let parrying = false;
    if (parryStartRef.current !== null && !reducedMotion) {
      if (now - parryStartRef.current <= 420) {
        parrying = true;
      } else {
        parryStartRef.current = null;
      }
    }

    // Trigger landing squash & stretch when sprint or backflip finishes
    const currentlyMovingAirOrDash = running || backflipping;
    if (wasMovingRef.current && !currentlyMovingAirOrDash && !dragging && !reducedMotion) {
      squashStartRef.current = now;
    }
    wasMovingRef.current = currentlyMovingAirOrDash;

    let scaleX = 1;
    let scaleY = 1;
    let scaleZ = 1;
    let squashing = false;
    if (squashStartRef.current !== null && !reducedMotion) {
      const sqElapsed = now - squashStartRef.current;
      const SQUASH_MS = 220;
      if (sqElapsed <= SQUASH_MS) {
        squashing = true;
        const s = Math.sin((sqElapsed / SQUASH_MS) * Math.PI);
        scaleY = 1 - s * 0.16;
        scaleX = 1 + s * 0.12;
        scaleZ = 1 + s * 0.12;
      } else {
        squashStartRef.current = null;
      }
    }
    body.scale.set(scaleX, scaleY, scaleZ);

    // Idle micro-behavior state
    const activeIdle =
      !reducedMotion &&
      !running &&
      !backflipping &&
      !dragging &&
      !parrying &&
      now < idleStateRef.current.until
        ? idleStateRef.current.mode
        : "none";
    if (activeIdle === "none" && idleStateRef.current.mode !== "none" && now >= idleStateRef.current.until) {
      idleStateRef.current.mode = "none";
    }

    const meditatePose = pose === "meditate" && !running && !backflipping && !dragging;
    const architectPose = pose === "architect" && !running && !backflipping && !dragging;
    const guardPose = pose === "guard" && !running && !backflipping && !dragging;

    // Sprint bounce + meditate offset + Overdrive hover aura + drag kick bob
    const strideSin = running ? Math.sin(runPhaseRef.current) : 0;
    const sprintBounce = running && !backflipping ? Math.abs(strideSin) * 0.14 : 0;
    const overdriveHover = overdrive && !reducedMotion ? Math.sin(now * 0.004) * 0.055 : 0;
    const dragDangleY = dragging && !reducedMotion ? Math.sin(now * 0.014) * 0.06 : 0;
    const meditateOffset = meditatePose ? -0.1 : 0;
    body.position.y = -0.18 + jumpY + sprintBounce + overdriveHover + dragDangleY + meditateOffset;

    // Grounded contact shadow disc scales inversely with height
    if (shadowDisc) {
      const shadowShrink = Math.max(0.45, 1 - jumpY * 0.7 - (dragging ? 0.35 : 0));
      shadowDisc.scale.set(shadowShrink, shadowShrink, 1);
    }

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

    // Cursor tracking + pose torso orientation
    const px = Math.max(-1, Math.min(1, pointerRef.current.x));
    const py = Math.max(-1, Math.min(1, pointerRef.current.y));
    const guardTurn = guardPose ? -0.18 : 0;
    const curiousTurn = activeIdle === "curious" ? Math.sin(now * 0.0035) * 0.12 : 0;
    const dashYaw = running ? dashDirRef.current * 0.62 : px * 0.14 + guardTurn + curiousTurn;
    const dashRoll = dragging
      ? Math.sin(now * 0.012) * 0.18
      : running
        ? -dashDirRef.current * 0.16
        : -px * 0.04;
    const sprintLean = machDashing ? 0.58 : running ? 0.36 : 0;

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
      const targetPitch = bowBodyPitch + sprintLean + (guardPose ? 0.08 : 0) + (parrying ? -0.1 : 0);
      easing.dampE(body.rotation, [targetPitch, dashYaw, dashRoll], 0.1, dt);
    }

    // Leg articulation: Scissor Sprint vs Drag Kicking vs Lotus Meditation vs Tucked Backflip
    const targetLegsX = backflipping ? legTuck : meditatePose ? -1.18 : 0;
    const dragKickSin = dragging ? Math.sin(now * 0.022) : 0;
    const targetLeftLegX = backflipping
      ? 0.1
      : dragging
        ? dragKickSin * 0.72
        : running
          ? strideSin * 0.95
          : meditatePose
            ? 0.18
            : guardPose
              ? 0.24
              : 0.06;
    const targetRightLegX = backflipping
      ? -0.1
      : dragging
        ? -dragKickSin * 0.72
        : running
          ? -strideSin * 0.95
          : meditatePose
            ? 0.18
            : guardPose
              ? -0.22
              : -0.06;
    const targetLeftLegZ = meditatePose ? -0.42 : 0.05;
    const targetRightLegZ = meditatePose ? 0.42 : -0.05;

    easing.damp(leftLeg.rotation, "x", targetLeftLegX, 0.06, dt);
    easing.damp(leftLeg.rotation, "z", targetLeftLegZ, 0.08, dt);
    easing.damp(rightLeg.rotation, "x", targetRightLegX, 0.06, dt);
    easing.damp(rightLeg.rotation, "z", targetRightLegZ, 0.08, dt);
    easing.dampE(legs.rotation, [targetLegsX, 0, 0], 0.08, dt);

    // Left arm: Mach-Dash sweep vs Drag dangle vs Architect cube vs Wave vs Sprint pump
    let targetLeftArmX = 0.22;
    let targetLeftArmZ = 0.24;
    if (machDashing) {
      targetLeftArmX = 1.18;
      targetLeftArmZ = 0.28;
    } else if (dragging) {
      targetLeftArmX = -2.45;
      targetLeftArmZ = 0.45;
    } else if (running) {
      targetLeftArmX = -strideSin * 0.78 + 0.32;
    } else if (activeIdle === "wave") {
      targetLeftArmX = -2.35;
      targetLeftArmZ = 0.55 + Math.sin(now * 0.015) * 0.34;
    } else if (overdrive) {
      targetLeftArmX = -0.74;
      targetLeftArmZ = -0.22;
    } else if (architectPose) {
      targetLeftArmX = -0.88;
      targetLeftArmZ = 0.12;
    } else if (meditatePose) {
      targetLeftArmX = -0.52;
      targetLeftArmZ = -0.18;
    } else if (guardPose) {
      targetLeftArmX = -0.44;
      targetLeftArmZ = -0.12;
    }
    easing.damp(leftArm.rotation, "x", targetLeftArmX, 0.07, dt);
    easing.damp(leftArm.rotation, "z", targetLeftArmZ, 0.07, dt);

    // Spin floating Engineering Cube in Architect pose
    if (archCube && architectPose && !reducedMotion) {
      archCube.rotation.y += dt * 1.4;
      archCube.rotation.x += dt * 0.85;
    }

    // Spin Boss Mode Shuriken Orbiters
    if (shurikenOrbit && overdrive && !reducedMotion) {
      shurikenOrbit.rotation.y += dt * 3.4;
      shurikenOrbit.rotation.z = Math.sin(now * 0.003) * 0.16;
    }

    // Segmented two-piece crimson scarf S-curve cloth lag
    if (scarfTail) {
      const targetScarfTop =
        0.46 +
        (machDashing ? 0.92 : running ? 0.55 + Math.abs(strideSin) * 0.22 : 0) +
        (backflipping ? 0.48 : 0) +
        (overdrive ? 0.28 : 0) +
        (dragging ? -0.35 : 0);
      easing.damp(scarfTail.rotation, "x", targetScarfTop, 0.08, dt);
    }
    if (scarfTip) {
      const waveTip = running || overdrive ? Math.sin(now * 0.018) * 0.28 : 0.12;
      easing.damp(scarfTip.rotation, "x", waveTip + (machDashing ? 0.45 : 0.18), 0.1, dt);
    }

    // Head tracking
    const curtain = curtainTrackRef.current;
    const curtainTracking = Boolean(curtain.active && !reducedMotion);
    const hoverAiming = now < hoverLookUntilRef.current && !reducedMotion;
    let targetHeadYaw: number;
    let targetHeadPitch: number;
    if (curtainTracking) {
      const sweeping = curtain.phase === "slash" || curtain.phase === "split";
      targetHeadYaw = sweeping ? Math.PI / 6 : -Math.PI / 6;
      targetHeadPitch = (sweeping ? -0.1 : 0.08) + bowHeadPitch;
    } else if (hoverAiming) {
      targetHeadYaw = -0.26;
      targetHeadPitch = -0.05;
    } else if (activeIdle === "curious") {
      targetHeadYaw = Math.sin(now * 0.0042) * 0.38;
      targetHeadPitch = Math.cos(now * 0.003) * 0.08;
    } else if (activeIdle === "sharpen") {
      targetHeadYaw = 0.12;
      targetHeadPitch = 0.24 + Math.sin(now * 0.01) * 0.04;
    } else {
      targetHeadYaw = px * (Math.PI / 6) + (running ? dashDirRef.current * 0.18 : 0);
      targetHeadPitch =
        -py * (Math.PI / 12) +
        bowHeadPitch -
        (machDashing ? 0.28 : running ? 0.2 : 0) -
        (backflipping ? 0.16 : 0) +
        (meditatePose ? 0.14 : 0);
    }
    easing.dampE(head.rotation, [targetHeadPitch, targetHeadYaw, 0], curtainTracking ? 0.06 : 0.075, dt);

    // Katana combat / parry / Mach-dash / idle stance
    const drawn = scrollRef.current > 0.12 || guardPose || parrying;
    let baseRotX = machDashing ? 1.18 : running ? 0.72 : drawn ? -1.02 : 0.36;
    let baseRotY = machDashing ? -0.15 : running ? -0.35 : drawn ? 0.28 : -0.16;
    let baseRotZ = machDashing ? -0.26 : running ? -0.38 : drawn ? 0.2 : -0.3;

    if (parrying) {
      baseRotX = -1.25;
      baseRotY = 0.9;
      baseRotZ = 0.95;
    } else if (dragging) {
      baseRotX = -2.15;
      baseRotY = -0.2;
      baseRotZ = -0.35;
    } else if (meditatePose) {
      baseRotX = -0.48;
      baseRotY = 0.92;
      baseRotZ = 0.32;
    } else if (guardPose) {
      baseRotX = -0.82;
      baseRotY = 0.56;
      baseRotZ = 0.34;
    } else if (activeIdle === "sharpen") {
      baseRotX = -0.78 + Math.sin(now * 0.014) * 0.22;
      baseRotY = 0.72;
      baseRotZ = 0.26;
    }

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

    if (smear) {
      smear.visible = slashing && !reducedMotion;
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

    // Expressive Manga Eyes + Natural Blink
    const celebrating = now < celebrateUntilRef.current;
    const blinking = now < blinkUntilRef.current && !reducedMotion;
    const mood =
      slashing || overdrive || parrying || machDashing
        ? "intense"
        : celebrating || activeIdle === "wave"
          ? "happy"
          : pose === "meditate" || timeOfDay === "night"
            ? "sleepy"
            : "normal";

    if (leftEye && rightEye && leftBrow && rightBrow) {
      const eyeYScale = blinking
        ? 0.14
        : mood === "happy"
          ? 0.42
          : mood === "sleepy"
            ? 0.35
            : mood === "intense"
              ? 0.65
              : 1;
      leftEye.scale.y = eyeYScale;
      rightEye.scale.y = eyeYScale;

      const browTilt = mood === "intense" ? 0.28 : mood === "happy" ? -0.12 : 0.1;
      leftBrow.rotation.z = -browTilt;
      rightBrow.rotation.z = browTilt;
    }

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
        machDashing,
        parrying,
        dragging,
        bowing,
        curtainTracking,
        idleAction: activeIdle,
        mood,
        pose,
        overdrive,
      });
    }

    const eps = 0.002;
    const restingPitch = bowBodyPitch + sprintLean + (guardPose ? 0.08 : 0) + (parrying ? -0.1 : 0);
    const needsNextFrame =
      running ||
      backflipping ||
      slashing ||
      parrying ||
      squashing ||
      dragging ||
      bowing ||
      curtainTracking ||
      hoverAiming ||
      blinking ||
      overdrive ||
      activeIdle !== "none" ||
      Math.abs(body.rotation.x - restingPitch) > eps ||
      Math.abs(body.rotation.y - dashYaw) > eps ||
      Math.abs(head.rotation.y - targetHeadYaw) > eps ||
      Math.abs(head.rotation.x - targetHeadPitch) > eps ||
      Math.abs(arm.rotation.x - (baseRotX + slashAngleRef.current)) > eps ||
      Math.abs(arm.rotation.y - (baseRotY - slashAngleRef.current * 0.45)) > eps ||
      Math.abs(leftLeg.rotation.x - targetLeftLegX) > eps ||
      Math.abs(leftLeg.rotation.z - targetLeftLegZ) > eps ||
      Math.abs(legs.rotation.x - targetLegsX) > eps ||
      Math.abs(leftArm.rotation.x - targetLeftArmX) > eps ||
      Math.abs(leftArm.rotation.z - targetLeftArmZ) > eps ||
      Math.abs(slashAngleRef.current - slashTargetRef.current) > eps;

    if (needsNextFrame) {
      state.invalidate();
    }
  });

  const showMorningMug = timeOfDay === "morning" && !overdrive && pose === "ready";
  const showNightLantern = timeOfDay === "night" && !overdrive && pose !== "guard";

  return (
    <group>
      {/* Grounded contact shadow disc beneath feet */}
      <mesh ref={shadowDiscRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.98, 0]}>
        <circleGeometry args={[0.52, 16]} />
        <meshBasicMaterial color="#0A0A0A" transparent opacity={attireTone === "white" ? 0.25 : 0.16} />
      </mesh>

      <group ref={bodyGroup} position={[0, -0.18, 0]}>
        {/* Boss Mode / Overdrive Shuriken Orbiters */}
        <group ref={shurikenOrbitRef} position={[0, 0.22, 0]} visible={overdrive}>
          <ShurikenOrbiter position={[0.92, 0.14, 0]} accentColor="#E06B56" />
          <ShurikenOrbiter position={[-0.48, 0.28, 0.78]} accentColor="#FAFAF8" />
          <ShurikenOrbiter position={[-0.46, -0.12, -0.8]} accentColor="#9A3221" />
        </group>

        {/* Articulated Running / Backflip / Meditation Legs + Tabi Boots */}
        <group ref={legsGroup} position={[0, -0.34, 0]}>
          <group ref={leftLegRef as unknown as MutableRefObject<THREE.Group>} position={[-0.17, -0.34, 0.02]} rotation={[0.06, 0, 0.05]}>
            <mesh>
              <capsuleGeometry args={[0.11, 0.38, 4, 8]} />
              <meshToonMaterial color={pantsColor} gradientMap={gradientMap} />
              <Outlines thickness={outlineThickness} color={outlineColor} />
            </mesh>
            {/* Left Tabi Shinobi Boot */}
            <mesh position={[0, -0.26, 0.06]}>
              <boxGeometry args={[0.17, 0.12, 0.28]} />
              <meshToonMaterial color={SCABBARD_DARK} gradientMap={gradientMap} />
              <Outlines thickness={3} color={outlineColor} />
            </mesh>
          </group>

          <group ref={rightLegRef as unknown as MutableRefObject<THREE.Group>} position={[0.17, -0.34, -0.02]} rotation={[-0.06, 0, -0.05]}>
            <mesh>
              <capsuleGeometry args={[0.11, 0.38, 4, 8]} />
              <meshToonMaterial color={pantsColor} gradientMap={gradientMap} />
              <Outlines thickness={outlineThickness} color={outlineColor} />
            </mesh>
            {/* Right Tabi Shinobi Boot */}
            <mesh position={[0, -0.26, 0.06]}>
              <boxGeometry args={[0.17, 0.12, 0.28]} />
              <meshToonMaterial color={SCABBARD_DARK} gradientMap={gradientMap} />
              <Outlines thickness={3} color={outlineColor} />
            </mesh>
          </group>
        </group>

        {/* Torso + Shoulder Pauldrons */}
        <mesh position={[0, 0.1, 0]}>
          <capsuleGeometry args={[0.33, 0.56, 5, 10]} />
          <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
          <Outlines thickness={outlineThickness} color={outlineColor} />
        </mesh>
        <mesh position={[-0.41, 0.36, 0.02]} rotation={[0, 0, 0.32]}>
          <boxGeometry args={[0.22, 0.1, 0.26]} />
          <meshToonMaterial color={harnessColor} gradientMap={gradientMap} />
          <Outlines thickness={3} color={outlineColor} />
        </mesh>
        <mesh position={[0.41, 0.36, 0.02]} rotation={[0, 0, -0.32]}>
          <boxGeometry args={[0.22, 0.1, 0.26]} />
          <meshToonMaterial color={harnessColor} gradientMap={gradientMap} />
          <Outlines thickness={3} color={outlineColor} />
        </mesh>

        {/* Shinobi Chest Harness + Shuriken Emblem */}
        <mesh position={[0, 0.14, 0.29]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.09, 0.62, 0.08]} />
          <meshToonMaterial color={harnessColor} gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0.02, 0.22, 0.34]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.11, 0.11, 0.04]} />
          {overdrive ? (
            <meshBasicMaterial color="#E06B56" />
          ) : (
            <meshToonMaterial color={STEEL_TRIM} gradientMap={gradientMap} />
          )}
        </mesh>

        {/* Crimson Waist Sash */}
        <mesh position={[0, -0.22, 0.01]}>
          <cylinderGeometry args={[0.35, 0.36, 0.15, 12]} />
          <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          <Outlines thickness={outlineThickness} color={outlineColor} />
        </mesh>

        {/* Crimson Shinobi Neck Scarf + Two-Piece Trailing Cloth */}
        <mesh position={[0, 0.46, 0.02]}>
          <cylinderGeometry args={[0.29, 0.33, 0.14, 12]} />
          <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
          <Outlines thickness={3} color={outlineColor} />
        </mesh>
        <group
          ref={scarfTailRef}
          position={[-0.14, 0.42, -0.34]}
          rotation={[0.46, -0.16, -0.2]}
        >
          <mesh position={[0, -0.16, 0]}>
            <boxGeometry args={[0.14, 0.34, 0.05]} />
            <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
            <Outlines thickness={3} color={outlineColor} />
          </mesh>
          <mesh ref={scarfTipRef} position={[0, -0.42, 0]}>
            <boxGeometry args={[0.12, 0.3, 0.045]} />
            <meshToonMaterial color={scarfColor} gradientMap={gradientMap} />
            <Outlines thickness={3} color={outlineColor} />
          </mesh>
        </group>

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

        {/* Left Arm + Bracer Wrap + Optional Cube / Off-Hand Katana / Time Prop */}
        <group ref={leftArmGroup} position={[-0.45, 0.3, 0]} rotation={[0.22, 0, 0.24]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
            <Outlines thickness={outlineThickness} color={outlineColor} />
          </mesh>
          {/* Left Kote Forearm Wrap */}
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.114, 0.114, 0.16, 8]} />
            <meshToonMaterial color={bracerColor} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Off-Hand Second Katana in Overdrive / Boss Mode */}
          <group position={[-0.03, -0.5, 0.12]} rotation={[Math.PI / 2.6, 0, 0.2]} visible={overdrive}>
            <mesh position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.036, 0.04, 0.3, 8]} />
              <meshToonMaterial color="#0A0A0A" gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <boxGeometry args={[0.03, 1.12, 0.075]} />
              <meshToonMaterial color="#FAFAF8" gradientMap={gradientMap} />
              <Outlines thickness={3} color="#9A3221" />
            </mesh>
          </group>

          {/* Architect Wireframe Cube */}
          <group ref={archCubeRef} position={[0, -0.74, 0.14]} visible={pose === "architect" && !overdrive}>
            <mesh>
              <boxGeometry args={[0.26, 0.26, 0.26]} />
              <meshBasicMaterial color="#9A3221" wireframe />
            </mesh>
            <mesh>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshBasicMaterial color="#E06B56" />
            </mesh>
          </group>

          {/* Morning WAT Coffee Cup Prop */}
          <group position={[0, -0.62, 0.14]} visible={showMorningMug}>
            <mesh>
              <cylinderGeometry args={[0.085, 0.075, 0.14, 10]} />
              <meshToonMaterial color="#9A3221" gradientMap={gradientMap} />
              <Outlines thickness={2.5} color={outlineColor} />
            </mesh>
          </group>

          {/* Night WAT Paper Lantern Prop */}
          <group position={[0, -0.72, 0.16]} visible={showNightLantern}>
            <mesh>
              <capsuleGeometry args={[0.09, 0.12, 4, 8]} />
              <meshBasicMaterial color="#FFD27D" />
              <Outlines thickness={2.5} color={outlineColor} />
            </mesh>
          </group>
        </group>

        {/* Right Katana Arm + Bracer Wrap + Blade + 3D Smear Frame */}
        <group ref={katanaArmGroup} position={[0.45, 0.34, 0.06]}>
          <mesh position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
            <meshToonMaterial color={suitColor} gradientMap={gradientMap} />
            <Outlines thickness={outlineThickness} color={outlineColor} />
          </mesh>
          {/* Right Kote Forearm Wrap */}
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.114, 0.114, 0.16, 8]} />
            <meshToonMaterial color={bracerColor} gradientMap={gradientMap} />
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
              <meshToonMaterial color={bladeColor} gradientMap={gradientMap} />
              <Outlines thickness={3} color={outlineColor} />
            </mesh>
            {/* 3D Katana Smear Crescent attached along blade sweep */}
            <mesh ref={smearRef} position={[0.14, 0.72, -0.16]} rotation={[0, 0.35, -0.25]} visible={false}>
              <boxGeometry args={[0.02, 1.32, 0.44]} />
              <meshBasicMaterial color="#9A3221" transparent opacity={0.82} />
            </mesh>
          </group>
        </group>

        {/* Smooth Bald Head (Zero Hair, Lighter Warm Skin, Ears, Cel Rim Highlight, Zero Glasses) */}
        <group ref={headGroup} position={[0, 0.84, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.58, 0.62, 0.56]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={outlineThickness} color={outlineColor} />
          </mesh>

          {/* Rounded Bare Bald Cranium Dome + Cel Highlight */}
          <mesh position={[0, 0.27, 0]} scale={[1.0, 0.42, 0.96]}>
            <sphereGeometry args={[0.31, 14, 10]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={3} color={outlineColor} />
          </mesh>
          <mesh position={[0.09, 0.35, 0.12]} rotation={[0.2, 0, -0.3]}>
            <boxGeometry args={[0.14, 0.04, 0.12]} />
            <meshBasicMaterial color={SKIN_HIGHLIGHT} />
          </mesh>

          {/* Left & Right Stylized Ears */}
          <mesh position={[-0.31, -0.02, 0]}>
            <boxGeometry args={[0.06, 0.14, 0.1]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={2} color={outlineColor} />
          </mesh>
          <mesh position={[0.31, -0.02, 0]}>
            <boxGeometry args={[0.06, 0.14, 0.1]} />
            <meshToonMaterial color={SKIN_COLOR} gradientMap={gradientMap} />
            <Outlines thickness={2} color={outlineColor} />
          </mesh>

          {/* Mustache + Clean Beard Silhouette */}
          <mesh position={[0, -0.1, 0.29]}>
            <boxGeometry args={[0.25, 0.055, 0.04]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, -0.22, 0.25]}>
            <boxGeometry args={[0.44, 0.18, 0.13]} />
            <meshToonMaterial color={BEARD_COLOR} gradientMap={gradientMap} />
          </mesh>

          {/* Clean Expressive Eyes & Eyebrows (No Glasses) */}
          <mesh ref={leftEyeRef} position={[-0.13, 0.04, 0.29]}>
            <boxGeometry args={[0.08, 0.065, 0.03]} />
            <meshBasicMaterial color={overdrive ? "#E06B56" : EYE_COLOR} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.13, 0.04, 0.29]}>
            <boxGeometry args={[0.08, 0.065, 0.03]} />
            <meshBasicMaterial color={overdrive ? "#E06B56" : EYE_COLOR} />
          </mesh>
          <mesh ref={leftBrowRef} position={[-0.13, 0.125, 0.295]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.12, 0.028, 0.025]} />
            <meshBasicMaterial color={BEARD_COLOR} />
          </mesh>
          <mesh ref={rightBrowRef} position={[0.13, 0.125, 0.295]} rotation={[0, 0, 0.1]}>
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
  pose = "ready",
  overdrive = false,
  timeOfDay = "day",
  dragging = false,
  onSamuraiClick,
  onDragStart,
}: {
  scrollProgress?: number;
  attireTone?: AttireTone;
  pose?: SamuraiPose;
  overdrive?: boolean;
  timeOfDay?: TimeOfDay;
  dragging?: boolean;
  onSamuraiClick?: () => void;
  onDragStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
}) {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const lastPointerTrackRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastParryAtRef = useRef(0);
  const dashDirRef = useRef(0);
  const runUntilRef = useRef(0);
  const machUntilRef = useRef(0);
  const slashStartRef = useRef<number | null>(null);
  const flipStartRef = useRef<number | null>(null);
  const bowStartRef = useRef<number | null>(null);
  const parryStartRef = useRef<number | null>(null);
  const squashStartRef = useRef<number | null>(null);
  const celebrateUntilRef = useRef(0);
  const hoverLookUntilRef = useRef(0);
  const blinkUntilRef = useRef(0);
  const lastActivityRef = useRef(0);
  const idleCycleRef = useRef(0);
  const lastWaveAtRef = useRef(0);
  const idleStateRef = useRef<{ mode: IdleAction; until: number }>({
    mode: "none",
    until: 0,
  });
  const curtainTrackRef = useRef<{ active: boolean; phase: string }>({
    active: false,
    phase: "charge",
  });
  const invalidateRef = useRef<(() => void) | null>(null);
  const [slashFlash, setSlashFlash] = useState(false);
  const [hoverArcFlash, setHoverArcFlash] = useState(false);
  const [runningStreak, setRunningStreak] = useState(false);
  const [machStreak, setMachStreak] = useState(false);
  const [parryFlash, setParryFlash] = useState(false);
  const [smokeFlash, setSmokeFlash] = useState(false);
  const [confettiFlash, setConfettiFlash] = useState(false);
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
    lastActivityRef.current = performance.now();

    const bumpActivity = () => {
      lastActivityRef.current = performance.now();
    };

    let parryTimer: number | null = null;
    const triggerParry = () => {
      const now = performance.now();
      lastParryAtRef.current = now;
      parryStartRef.current = now;
      playParryClang();
      setParryFlash(true);
      if (parryTimer !== null) window.clearTimeout(parryTimer);
      parryTimer = window.setTimeout(() => {
        parryTimer = null;
        setParryFlash(false);
      }, 420);
      invalidateRef.current?.();
      window.dispatchEvent(new CustomEvent("ja-ninja-parried"));
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);

      const node = debugNodeRef.current;
      const now = performance.now();
      if (node) {
        const rect = node.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

        // Cursor sword parry when swiping rapidly across the ninja hitbox
        const prev = lastPointerTrackRef.current;
        if (prev && now - lastParryAtRef.current > 3200 && dist < 76) {
          const dtMs = Math.max(1, now - prev.t);
          const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / dtMs;
          if (speed > 1.75) {
            triggerParry();
          }
        }
        lastPointerTrackRef.current = { x: e.clientX, y: e.clientY, t: now };

        // Friendly proximity wave after brief rest
        if (now - lastWaveAtRef.current > 9000 && dist < 190 && now - lastActivityRef.current > 1800) {
          lastWaveAtRef.current = now;
          idleStateRef.current = { mode: "wave", until: now + 1350 };
        }
      }

      bumpActivity();
      invalidateRef.current?.();
    };

    const onScroll = () => {
      if (typeof scrollProgress === "number") return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bumpActivity();
      invalidateRef.current?.();
    };

    let streakTimer: number | null = null;
    const onDash = (e: Event) => {
      const detail = (e as CustomEvent<{ dir?: number; mach?: boolean }>).detail;
      const dir = detail?.dir || 0;
      const mach = Boolean(detail?.mach);
      if (dir !== 0) {
        bumpActivity();
        idleStateRef.current = { mode: "none", until: 0 };
        dashDirRef.current = Math.max(-1, Math.min(1, dir));
        const now = performance.now();
        runUntilRef.current = now + (mach ? 720 : 620);
        if (mach) machUntilRef.current = now + 720;
        if (debugNodeRef.current) {
          debugNodeRef.current.dataset.samuraiRunning = "true";
        }
        setRunningStreak(true);
        setMachStreak(mach);
        if (streakTimer !== null) window.clearTimeout(streakTimer);
        streakTimer = window.setTimeout(() => {
          streakTimer = null;
          setRunningStreak(false);
          setMachStreak(false);
        }, mach ? 520 : 420);
        invalidateRef.current?.();
      }
    };

    let flashTimer: number | null = null;
    const triggerSlash = (withHoverArc = false) => {
      bumpActivity();
      slashStartRef.current = performance.now();
      playKatanaWhoosh();
      invalidateRef.current?.();
      setSlashFlash(true);
      if (withHoverArc) {
        hoverLookUntilRef.current = performance.now() + 520;
        setHoverArcFlash(true);
      }
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => {
        flashTimer = null;
        setSlashFlash(false);
        setHoverArcFlash(false);
      }, 520);
    };

    const onSlashTrigger = () => triggerSlash(false);
    const onHoverSlash = () => triggerSlash(true);

    const onFlipTrigger = () => {
      bumpActivity();
      flipStartRef.current = performance.now();
      playBackflipWhoosh();
      if (debugNodeRef.current) {
        debugNodeRef.current.dataset.samuraiBackflipping = "true";
      }
      invalidateRef.current?.();
    };

    const onBowTrigger = () => {
      bumpActivity();
      bowStartRef.current = performance.now();
      if (debugNodeRef.current) {
        debugNodeRef.current.dataset.samuraiBowing = "true";
      }
      invalidateRef.current?.();
    };

    const onCurtainTrack = (e: Event) => {
      bumpActivity();
      const detail = (e as CustomEvent<{ active?: boolean; phase?: string }>).detail;
      curtainTrackRef.current = {
        active: Boolean(detail?.active),
        phase: detail?.phase || "charge",
      };
      invalidateRef.current?.();
    };

    let smokeTimer: number | null = null;
    const triggerSmoke = () => {
      playSmokePoof();
      setSmokeFlash(true);
      if (smokeTimer !== null) window.clearTimeout(smokeTimer);
      smokeTimer = window.setTimeout(() => {
        smokeTimer = null;
        setSmokeFlash(false);
      }, 360);
      invalidateRef.current?.();
    };

    let celebrateTimer: number | null = null;
    const triggerCelebrate = () => {
      const now = performance.now();
      celebrateUntilRef.current = now + 2200;
      flipStartRef.current = now;
      playCelebrateChime();
      setConfettiFlash(true);
      if (celebrateTimer !== null) window.clearTimeout(celebrateTimer);
      celebrateTimer = window.setTimeout(() => {
        celebrateTimer = null;
        setConfettiFlash(false);
      }, 1500);
      invalidateRef.current?.();
    };

    const onContactFocus = () => {
      bumpActivity();
      hoverLookUntilRef.current = performance.now() + 700;
      invalidateRef.current?.();
    };

    const onIdleTrigger = (e: Event) => {
      const mode = (e as CustomEvent<{ mode?: IdleAction }>).detail?.mode || "sharpen";
      const now = performance.now();
      idleStateRef.current = { mode, until: now + 2400 };
      if (debugNodeRef.current) {
        debugNodeRef.current.dataset.samuraiIdle = mode;
      }
      invalidateRef.current?.();
    };

    const onOverdriveEvent = (e: Event) => {
      const active = (e as CustomEvent<{ active?: boolean }>).detail?.active;
      if (active) {
        playOverdrivePowerup();
        triggerSlash(true);
      }
      invalidateRef.current?.();
    };

    const onEffectTrigger = (e: Event) => {
      const effect = (e as CustomEvent<{ effect?: string }>).detail?.effect;
      if (effect === "parry") triggerParry();
      if (effect === "smoke") triggerSmoke();
      if (effect === "celebrate") triggerCelebrate();
      if (effect === "mach") {
        window.dispatchEvent(new CustomEvent("ja-ninja-dash", { detail: { dir: 1, mach: true } }));
      }
      if (effect === "squash") {
        squashStartRef.current = performance.now();
        invalidateRef.current?.();
      }
    };

    const idleInterval = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const now = performance.now();
      // Natural periodic blink
      if (now - lastActivityRef.current < 8500) {
        if (Math.random() < 0.35) {
          blinkUntilRef.current = now + 140;
          invalidateRef.current?.();
        }
        return;
      }
      if (now < idleStateRef.current.until) return;

      const modes: IdleAction[] = ["sharpen", "curious", "wave"];
      const nextMode = modes[idleCycleRef.current % modes.length];
      idleCycleRef.current += 1;
      idleStateRef.current = { mode: nextMode, until: now + 2400 };
      lastActivityRef.current = now - 3500;
      invalidateRef.current?.();
    }, 1500);

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", bumpActivity, { passive: true });
    window.addEventListener("ja-ninja-dash", onDash);
    window.addEventListener("ja-slash-trigger", onSlashTrigger);
    window.addEventListener("ja-hover-slash", onHoverSlash);
    window.addEventListener("ja-ninja-flip", onFlipTrigger);
    window.addEventListener("ja-samurai-bow", onBowTrigger);
    window.addEventListener("ja-curtain-track", onCurtainTrack);
    window.addEventListener("ja-ninja-smoke", triggerSmoke);
    window.addEventListener("ja-contact-focus", onContactFocus);
    window.addEventListener("ja-contact-celebrate", triggerCelebrate);
    window.addEventListener("ja-ninja-idle-trigger", onIdleTrigger);
    window.addEventListener("ja-ninja-overdrive", onOverdriveEvent);
    window.addEventListener("ja-ninja-effect", onEffectTrigger);

    return () => {
      window.clearInterval(idleInterval);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", bumpActivity);
      window.removeEventListener("ja-ninja-dash", onDash);
      window.removeEventListener("ja-slash-trigger", onSlashTrigger);
      window.removeEventListener("ja-hover-slash", onHoverSlash);
      window.removeEventListener("ja-ninja-flip", onFlipTrigger);
      window.removeEventListener("ja-samurai-bow", onBowTrigger);
      window.removeEventListener("ja-curtain-track", onCurtainTrack);
      window.removeEventListener("ja-ninja-smoke", triggerSmoke);
      window.removeEventListener("ja-contact-focus", onContactFocus);
      window.removeEventListener("ja-contact-celebrate", triggerCelebrate);
      window.removeEventListener("ja-ninja-idle-trigger", onIdleTrigger);
      window.removeEventListener("ja-ninja-overdrive", onOverdriveEvent);
      window.removeEventListener("ja-ninja-effect", onEffectTrigger);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      if (streakTimer !== null) window.clearTimeout(streakTimer);
      if (parryTimer !== null) window.clearTimeout(parryTimer);
      if (smokeTimer !== null) window.clearTimeout(smokeTimer);
      if (celebrateTimer !== null) window.clearTimeout(celebrateTimer);
    };
  }, [scrollProgress]);

  return (
    <div
      ref={debugNodeRef}
      data-samurai-scene="mounted"
      data-samurai-attire={attireTone}
      data-samurai-pose={pose}
      data-samurai-overdrive={overdrive ? "true" : "false"}
      data-samurai-idle="none"
      data-samurai-mood="normal"
      data-samurai-dragging={dragging ? "true" : "false"}
      data-samurai-slashing={slashFlash ? "true" : "false"}
      aria-hidden="true"
      onPointerDown={onDragStart}
      onClick={onSamuraiClick}
      className={`pointer-events-auto absolute inset-0 w-full h-full bg-transparent select-none ${
        dragging ? "cursor-grabbing" : "cursor-pointer"
      }`}
    >
      {/* Translucent anime sprint / Mach-dash speed streaks */}
      {runningStreak && !reducedMotion && (
        <svg
          aria-hidden="true"
          data-samurai-speed-lines="true"
          data-samurai-mach={machStreak ? "true" : "false"}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 w-full h-full overflow-visible opacity-80"
        >
          <line x1="6" y1="24" x2="38" y2="24" stroke="#9A3221" strokeWidth={machStreak ? "3" : "2.5"} strokeLinecap="round" />
          <line x1="2" y1="42" x2="32" y2="42" stroke={attireTone === "white" ? "#FAFAF8" : "#0A0A0A"} strokeWidth="2" strokeLinecap="round" />
          <line x1="8" y1="60" x2="40" y2="60" stroke="#9A3221" strokeWidth="2.5" strokeLinecap="round" />
          {machStreak && (
            <>
              <line x1="0" y1="76" x2="42" y2="76" stroke="#E06B56" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="10" y1="14" x2="44" y2="14" stroke={attireTone === "white" ? "#FAFAF8" : "#0A0A0A"} strokeWidth="2" strokeLinecap="round" />
            </>
          )}
        </svg>
      )}

      {/* Kemuridama Smoke Bomb Cloud Puff */}
      {smokeFlash && !reducedMotion && (
        <svg
          aria-hidden="true"
          data-samurai-smoke="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 z-20 w-full h-full overflow-visible"
        >
          <circle cx="34" cy="64" r="18" fill="#FAFAF8" stroke="#0A0A0A" strokeWidth="3" />
          <circle cx="54" cy="54" r="22" fill="#FAFAF8" stroke="#0A0A0A" strokeWidth="3" />
          <circle cx="70" cy="68" r="16" fill="#FAFAF8" stroke="#0A0A0A" strokeWidth="3" />
          <circle cx="48" cy="72" r="15" fill="#EFECE6" />
        </svg>
      )}

      {/* Celebratory Shuriken Confetti on /contact submission */}
      {confettiFlash && !reducedMotion && (
        <svg
          aria-hidden="true"
          data-samurai-confetti="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 z-20 w-full h-full overflow-visible"
        >
          <polygon points="18,12 24,20 12,20" fill="#9A3221" />
          <polygon points="82,10 88,18 76,18" fill="#E06B56" />
          <rect x="26" y="4" width="7" height="7" transform="rotate(45 29 7)" fill="#FAFAF8" stroke="#0A0A0A" strokeWidth="1.5" />
          <rect x="70" y="22" width="7" height="7" transform="rotate(20 73 25)" fill="#9A3221" />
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
          pose={pose}
          overdrive={overdrive}
          timeOfDay={timeOfDay}
          dragging={dragging}
          scrollRef={scrollRef}
          pointerRef={pointerRef}
          dashDirRef={dashDirRef}
          runUntilRef={runUntilRef}
          machUntilRef={machUntilRef}
          slashStartRef={slashStartRef}
          flipStartRef={flipStartRef}
          bowStartRef={bowStartRef}
          parryStartRef={parryStartRef}
          squashStartRef={squashStartRef}
          celebrateUntilRef={celebrateUntilRef}
          hoverLookUntilRef={hoverLookUntilRef}
          blinkUntilRef={blinkUntilRef}
          idleStateRef={idleStateRef}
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
            const parrying = s.parrying ? "true" : "false";
            if (node.dataset.samuraiYaw !== yaw) node.dataset.samuraiYaw = yaw;
            if (node.dataset.samuraiPitch !== pitch) node.dataset.samuraiPitch = pitch;
            if (node.dataset.samuraiFlipRot !== flipRot) node.dataset.samuraiFlipRot = flipRot;
            if (node.dataset.samuraiLegAngle !== legAngle) node.dataset.samuraiLegAngle = legAngle;
            if (node.dataset.samuraiDrawn !== drawn) node.dataset.samuraiDrawn = drawn;
            if (node.dataset.samuraiBowing !== bowing) node.dataset.samuraiBowing = bowing;
            if (node.dataset.samuraiBackflipping !== flipping) node.dataset.samuraiBackflipping = flipping;
            if (node.dataset.samuraiRunning !== running) node.dataset.samuraiRunning = running;
            if (node.dataset.samuraiCurtain !== curtain) node.dataset.samuraiCurtain = curtain;
            if (node.dataset.samuraiIdle !== s.idleAction) node.dataset.samuraiIdle = s.idleAction;
            if (node.dataset.samuraiMood !== s.mood) node.dataset.samuraiMood = s.mood;
            if (node.dataset.samuraiParrying !== parrying) node.dataset.samuraiParrying = parrying;
          }}
        />
      </Canvas>

      {/* Sword Parry Starburst Spark */}
      {parryFlash && !reducedMotion && (
        <svg
          aria-hidden="true"
          data-samurai-parry-spark="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 z-20 w-full h-full overflow-visible"
        >
          <polygon
            points="58,28 63,40 76,36 66,46 78,54 64,53 60,66 56,53 43,56 53,46 42,37 55,40"
            fill="#FFD27D"
            stroke="#0A0A0A"
            strokeWidth="2.5"
          />
        </svg>
      )}

      {/* Diagonal translucent crimson sword crescent streak */}
      {slashFlash && (
        <svg
          aria-hidden="true"
          data-samurai-slash-flash="true"
          data-samurai-hover-arc={hoverArcFlash ? "true" : "false"}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 w-full h-full overflow-visible"
        >
          <path
            d={hoverArcFlash ? "M 98 -6 Q 34 32 -12 104 Q 44 48 98 -6 Z" : "M 96 4 Q 44 42 4 96 Q 50 56 96 4 Z"}
            fill={overdrive ? "#FF4B33" : "#9A3221"}
            fillOpacity="0.92"
          />
          <path
            d={hoverArcFlash ? "M 94 -2 Q 38 36 -6 98" : "M 92 8 Q 48 44 10 92"}
            stroke="#FAFAF8"
            strokeWidth={hoverArcFlash ? "3" : "2.5"}
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </div>
  );
}
