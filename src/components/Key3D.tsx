import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { hidUsageLabelText, shortenHeader } from "../utils/keyLabels";
import {
  classifyKeyRole,
  lightenHex,
  roleColors,
  selectedKeyColors,
  type KeycapRole,
} from "../utils/keycapThemes";
import type { Keyboard3DTheme } from "../utils/keyboard3dTheme";
import { useMarkKeyPointer } from "../context/keyboard3dInteraction";
import { testColorsForState, type KeyTestState } from "../utils/keyTester";

const KEY_GAP = 0.08;
const CAP_HEIGHT = 0.28;
const PRESS_DEPTH = 0.12;
const HOVER_LIFT = 0.03;

export interface Key3DProps {
  width: number;
  height: number;
  header?: string;
  label?: string;
  hidUsage?: number;
  behaviorName?: string;
  selected?: boolean;
  testState?: KeyTestState;
  theme: Keyboard3DTheme;
  onPressStart?: () => void;
  onPressEnd?: (clicked: boolean) => void;
}

function createKeycapTexture({
  header,
  label,
  width,
  height,
  legend,
  headerColor,
}: {
  header: string;
  label: string;
  width: number;
  height: number;
  legend: string;
  headerColor: string;
}) {
  const canvas = document.createElement("canvas");
  const pxPerU = 256;
  canvas.width = Math.max(64, Math.round(width * pxPerU));
  canvas.height = Math.max(64, Math.round(height * pxPerU));

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (header) {
    ctx.fillStyle = headerColor;
    ctx.font = `300 ${Math.round(canvas.height * 0.14)}px Inter, system-ui, sans-serif`;
    ctx.fillText(header, canvas.width / 2, canvas.height * 0.22, canvas.width * 0.9);
  }

  if (label) {
    ctx.fillStyle = legend;
    ctx.font = `500 ${Math.round(canvas.height * 0.28)}px Inter, system-ui, sans-serif`;
    ctx.fillText(label, canvas.width / 2, canvas.height * 0.58, canvas.width * 0.88);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export const Key3D = ({
  width,
  height,
  header,
  label,
  hidUsage,
  behaviorName,
  selected = false,
  testState,
  theme,
  onPressStart,
  onPressEnd,
}: Key3DProps) => {
  const capRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const pressedRef = useRef(false);
  const markKeyPointer = useMarkKeyPointer();

  const capWidth = Math.max(width - KEY_GAP, 0.2);
  const capDepth = Math.max(height - KEY_GAP, 0.2);
  const role: KeycapRole = classifyKeyRole(hidUsage, behaviorName || header);
  const testColors = testColorsForState(testState);
  const colors = testColors
    ? testColors
    : selected
      ? selectedKeyColors(theme.theme, role)
      : roleColors(theme.theme, role);
  const held = testState === "held";
  const highlighted = selected || testState === "held" || testState === "tested";
  const resolvedLabel =
    label ??
    (typeof hidUsage === "number" ? hidUsageLabelText(hidUsage, width) : "");
  const resolvedHeader = shortenHeader(header);

  const texture = useMemo(
    () =>
      createKeycapTexture({
        header: resolvedHeader || "",
        label: resolvedLabel,
        width: capWidth,
        height: capDepth,
        legend: colors.t,
        headerColor: colors.t,
      }),
    [resolvedHeader, resolvedLabel, capWidth, capDepth, colors.t],
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!capRef.current) {
      return;
    }

    const targetY = pressed || held ? -PRESS_DEPTH : hovered ? HOVER_LIFT : 0;
    capRef.current.position.y = THREE.MathUtils.damp(
      capRef.current.position.y,
      targetY,
      18,
      delta,
    );
  });

  const capColor = hovered ? lightenHex(colors.c, 0.1) : colors.c;

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    markKeyPointer?.();
    pressedRef.current = true;
    setPressed(true);
    onPressStart?.();
  };

  const finishPress = (clicked: boolean) => {
    if (!pressedRef.current) {
      return;
    }
    pressedRef.current = false;
    setPressed(false);
    onPressEnd?.(clicked);
  };

  return (
    <group>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[capWidth * 0.42, 0.12, capDepth * 0.42]} />
        <meshStandardMaterial
          color={theme.switchHousing}
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>
      <group ref={capRef}>
        <RoundedBox
          args={[capWidth, CAP_HEIGHT, capDepth]}
          radius={0.06}
          smoothness={4}
          position={[0, CAP_HEIGHT / 2 + 0.08, 0]}
          castShadow
          receiveShadow
          onPointerDown={handlePointerDown}
          onPointerUp={(event) => {
            event.stopPropagation();
            finishPress(true);
          }}
          onPointerCancel={() => finishPress(false)}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
            if (pressedRef.current) {
              finishPress(false);
            }
          }}
        >
          <meshStandardMaterial
            color={capColor}
            roughness={highlighted ? 0.32 : 0.45}
            metalness={0.08}
            emissive={highlighted ? colors.c : "#000000"}
            emissiveIntensity={highlighted ? 0.22 : 0}
          />
        </RoundedBox>
        <mesh
          position={[0, CAP_HEIGHT + 0.081, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => undefined}
        >
          <planeGeometry args={[capWidth * 0.86, capDepth * 0.86]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};
