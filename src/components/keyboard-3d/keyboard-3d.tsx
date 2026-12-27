import {
  useEffect,
  useMemo,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LayoutZoom } from '@/components/physical-layout/physical-layout'
import { layoutBounds, type LayoutKeyGeometry } from '@/utils/layout-bounds'
import {
  CASE_CORNER_RADIUS,
  CASE_HEIGHT,
  CASE_KEY_BASE_Y,
  CASE_LIP,
  CASE_MARGIN,
  CASE_PLATE_HEIGHT,
  buildKeyboardCases,
  createCaseGeometry,
} from '@/utils/keyboard-case'
import { Key3D } from '@/components/keyboard-3d/key-3d'
import {
  DEFAULT_KEYCAP_THEME,
  getKeycapTheme,
  sceneThemeFromKeycapTheme,
  type KeyboardSceneTheme,
  type KeycapTheme,
} from '@/utils/keycap-themes'
import {
  DEFAULT_TILT_PITCH,
  DEFAULT_TILT_YAW,
  TILT_DRAG_CLICK_THRESHOLD,
  TILT_DRAG_SENSITIVITY,
  clampTiltPitch,
  clampTiltYaw,
} from '@/utils/keyboard-3d-tilt'
import { KeyPointerContext } from '@/context/keyboard-3d-interaction'
import type { KeyTestState } from '@/utils/key-tester'

export interface Keyboard3DKey extends LayoutKeyGeometry {
  id: string
  header?: string
  label?: string
  hidUsage?: number
  behaviorName?: string
  testState?: KeyTestState
}

export interface Keyboard3DProps {
  positions: Keyboard3DKey[]
  selectedPosition?: number
  zoom?: LayoutZoom
  theme?: KeycapTheme | string
  tiltPitch?: number
  tiltYaw?: number
  onPositionClicked?: (position: number) => void
  onBackgroundClicked?: () => void
  onTiltChange?: (pitch: number, yaw: number) => void
  onResetTilt?: () => void
}

const CAMERA_FOV = 32

function FitCamera({
  boundsWidth,
  boundsHeight,
  zoom,
  tiltPitch,
  tiltYaw,
}: {
  boundsWidth: number
  boundsHeight: number
  zoom: LayoutZoom
  tiltPitch: number
  tiltYaw: number
}) {
  const { camera, size } = useThree()

  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera
    const aspect = size.width / Math.max(size.height, 1)
    const padding = zoom === 'auto' ? 1.22 : 1.08
    const zoomFactor = zoom === 'auto' ? 1 : zoom
    const fov = THREE.MathUtils.degToRad(CAMERA_FOV)
    const tiltPad =
      1 +
      Math.abs(tiltYaw) * 0.25 +
      Math.max(0, tiltPitch - DEFAULT_TILT_PITCH) * 0.2
    const fitHeight = boundsHeight * padding * tiltPad
    const fitWidth = (boundsWidth * padding * tiltPad) / Math.max(aspect, 0.01)
    const fitSize = Math.max(fitHeight, fitWidth, 1)
    const distance = fitSize / (2 * Math.tan(fov / 2)) / zoomFactor
    const horizontal = distance * Math.sin(tiltPitch)

    perspective.fov = CAMERA_FOV
    perspective.near = 0.1
    perspective.far = Math.max(distance * 8, 50)
    perspective.position.set(
      horizontal * Math.sin(tiltYaw),
      distance * Math.cos(tiltPitch),
      horizontal * Math.cos(tiltYaw),
    )
    perspective.lookAt(0, 0.15, 0)
    perspective.updateProjectionMatrix()
  }, [camera, size, boundsWidth, boundsHeight, zoom, tiltPitch, tiltYaw])

  return null
}

function KeyboardCaseMesh({
  hull,
  plateHull,
  centerX,
  centerY,
  theme,
}: {
  hull: Array<{ x: number; y: number }>
  plateHull: Array<{ x: number; y: number }>
  centerX: number
  centerY: number
  theme: KeyboardSceneTheme
}) {
  const caseGeometry = useMemo(
    () =>
      createCaseGeometry(
        hull,
        CASE_HEIGHT,
        CASE_CORNER_RADIUS,
        centerX,
        centerY,
      ),
    [hull, centerX, centerY],
  )
  const plateGeometry = useMemo(
    () =>
      createCaseGeometry(
        plateHull,
        CASE_PLATE_HEIGHT,
        CASE_CORNER_RADIUS * 0.7,
        centerX,
        centerY,
      ),
    [plateHull, centerX, centerY],
  )

  useEffect(() => {
    return () => {
      caseGeometry.dispose()
      plateGeometry.dispose()
    }
  }, [caseGeometry, plateGeometry])

  return (
    <group>
      <mesh
        geometry={caseGeometry}
        position={[0, CASE_LIP, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={theme.case}
          roughness={0.55}
          metalness={0.18}
        />
      </mesh>
      <mesh
        geometry={plateGeometry}
        position={[0, CASE_PLATE_HEIGHT, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={theme.plate} roughness={0.78} />
      </mesh>
    </group>
  )
}

function KeyboardScene({
  positions,
  selectedPosition,
  zoom = 'auto',
  theme = DEFAULT_KEYCAP_THEME,
  tiltPitch = DEFAULT_TILT_PITCH,
  tiltYaw = DEFAULT_TILT_YAW,
  onPositionClicked,
}: Keyboard3DProps) {
  const sceneTheme = useMemo(
    () =>
      sceneThemeFromKeycapTheme(
        typeof theme === 'string' ? getKeycapTheme(theme) : theme,
      ),
    [theme],
  )
  const bounds = useMemo(() => layoutBounds(positions), [positions])
  const cases = useMemo(() => buildKeyboardCases(positions), [positions])
  const pitch = clampTiltPitch(tiltPitch)
  const yaw = clampTiltYaw(tiltYaw)

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-4, 6, -3]} intensity={0.35} />
      <FitCamera
        boundsWidth={bounds.width + CASE_MARGIN * 2}
        boundsHeight={bounds.height + CASE_MARGIN * 2}
        zoom={zoom}
        tiltPitch={pitch}
        tiltYaw={yaw}
      />
      {cases.map((keyboardCase, caseIndex) => (
        <KeyboardCaseMesh
          key={`case-${caseIndex}`}
          hull={keyboardCase.hull}
          plateHull={keyboardCase.plateHull}
          centerX={bounds.centerX}
          centerY={bounds.centerY}
          theme={sceneTheme}
        />
      ))}
      {positions.map((position, index) => {
        const pivotX = position.rx ?? position.x
        const pivotY = position.ry ?? position.y
        const rotation = THREE.MathUtils.degToRad(-(position.r || 0))

        return (
          <group
            key={position.id}
            position={[
              pivotX - bounds.centerX,
              CASE_KEY_BASE_Y,
              pivotY - bounds.centerY,
            ]}
            rotation={[0, rotation, 0]}
          >
            <group
              position={[
                position.x + position.width / 2 - pivotX,
                0,
                position.y + position.height / 2 - pivotY,
              ]}
            >
              <Key3D
                width={position.width}
                height={position.height}
                header={position.header}
                label={position.label}
                hidUsage={position.hidUsage}
                behaviorName={position.behaviorName}
                selected={index === selectedPosition}
                testState={position.testState}
                theme={sceneTheme}
                onPressEnd={(clicked) => {
                  if (clicked) {
                    onPositionClicked?.(index)
                  }
                }}
              />
            </group>
          </group>
        )
      })}
    </>
  )
}

export const Keyboard3D = ({
  tiltPitch = DEFAULT_TILT_PITCH,
  tiltYaw = DEFAULT_TILT_YAW,
  onBackgroundClicked,
  onTiltChange,
  onResetTilt,
  ...props
}: Keyboard3DProps) => {
  const keyPointerRef = useRef(false)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    startPitch: number
    startYaw: number
    moved: boolean
  } | null>(null)

  const markKeyPointer = () => {
    keyPointerRef.current = true
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return
    }

    if (keyPointerRef.current) {
      keyPointerRef.current = false
      return
    }

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPitch: clampTiltPitch(tiltPitch),
      startYaw: clampTiltYaw(tiltYaw),
      moved: false,
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Synthetic or already-released pointers cannot be captured.
    }
    event.currentTarget.style.cursor = 'grabbing'
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) < TILT_DRAG_CLICK_THRESHOLD) {
      return
    }

    drag.moved = true
    onTiltChange?.(
      clampTiltPitch(drag.startPitch + dy * TILT_DRAG_SENSITIVITY),
      clampTiltYaw(drag.startYaw + dx * TILT_DRAG_SENSITIVITY),
    )
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }

    dragRef.current = null
    keyPointerRef.current = false
    event.currentTarget.style.cursor = 'grab'
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore capture cleanup failures from synthetic pointer events.
    }

    if (!drag.moved) {
      onBackgroundClicked?.()
    }
  }

  return (
    <KeyPointerContext.Provider value={markKeyPointer}>
      <div
        className="size-full min-h-64 min-w-0 cursor-grab"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onDoubleClick={() => {
          onResetTilt?.()
        }}
      >
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: CAMERA_FOV, position: [0, 10, 6] }}
        >
          <KeyboardScene {...props} tiltPitch={tiltPitch} tiltYaw={tiltYaw} />
        </Canvas>
      </div>
    </KeyPointerContext.Provider>
  )
}
