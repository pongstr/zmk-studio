import { KeymapProps } from '@/components/keymap/keymap'
import { Keyboard3D } from '@/components/keyboard-3d/keyboard-3d'
import { buildKeymapPositions } from '@/utils/keymap-positions'

export const Keymap3D = ({
  layout,
  keymap,
  behaviors,
  scale,
  selectedLayerIndex,
  selectedKeyPosition,
  onKeyPositionClicked,
  onBackgroundClicked,
  theme,
  tiltPitch,
  tiltYaw,
  onTiltChange,
  onResetTilt,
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
  }))

  return (
    <Keyboard3D
      positions={positions}
      zoom={scale}
      selectedPosition={selectedKeyPosition}
      onPositionClicked={onKeyPositionClicked}
      onBackgroundClicked={onBackgroundClicked}
      theme={theme}
      tiltPitch={tiltPitch}
      tiltYaw={tiltYaw}
      onTiltChange={onTiltChange}
      onResetTilt={onResetTilt}
    />
  )
}
