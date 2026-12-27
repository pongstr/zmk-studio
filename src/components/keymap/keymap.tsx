import {
  PhysicalLayout,
  Keymap as KeymapMsg,
} from '@zmkfirmware/zmk-studio-ts-client/keymap'
import type { GetBehaviorDetailsResponse } from '@zmkfirmware/zmk-studio-ts-client/behaviors'

import {
  LayoutZoom,
  PhysicalLayout as PhysicalLayoutComp,
} from '@/components/physical-layout/physical-layout'
import { HidUsageLabel } from '@/components/hid/hid-usage-label'
import {
  buildKeymapPositions,
  type KeymapKeyPosition,
} from '@/utils/keymap-positions'
import type { KeycapTheme } from '@/utils/keycap-themes'
import type { KeyTestState } from '@/utils/key-tester'

type BehaviorMap = Record<number, GetBehaviorDetailsResponse>

export interface KeymapProps {
  layout: PhysicalLayout
  keymap: KeymapMsg
  behaviors: BehaviorMap
  scale: LayoutZoom
  selectedLayerIndex: number
  selectedKeyPosition: number | undefined
  onKeyPositionClicked: (keyPosition: number) => void
  onBackgroundClicked?: () => void
  theme?: KeycapTheme | string
  tiltPitch?: number
  tiltYaw?: number
  onTiltChange?: (pitch: number, yaw: number) => void
  onResetTilt?: () => void
  getKeyTestState?: (position: KeymapKeyPosition) => KeyTestState
}

export const Keymap = ({
  layout,
  keymap,
  behaviors,
  scale,
  selectedLayerIndex,
  selectedKeyPosition,
  onKeyPositionClicked,
  theme,
  getKeyTestState,
}: KeymapProps) => {
  if (!keymap.layers[selectedLayerIndex]) {
    return <></>
  }

  const positions = buildKeymapPositions(
    layout,
    keymap,
    behaviors,
    selectedLayerIndex,
  ).map((position) => ({
    ...position,
    testState: getKeyTestState?.(position),
    children:
      typeof position.hidUsage === 'number' ? (
        <HidUsageLabel hid_usage={position.hidUsage} />
      ) : (
        <span></span>
      ),
  }))

  return (
    <PhysicalLayoutComp
      positions={positions}
      oneU={48}
      hoverZoom={!getKeyTestState}
      zoom={scale}
      selectedPosition={selectedKeyPosition}
      onPositionClicked={onKeyPositionClicked}
      theme={theme}
    />
  )
}
