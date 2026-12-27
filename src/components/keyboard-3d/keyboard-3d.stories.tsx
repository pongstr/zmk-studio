import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { useState } from 'react'
import { Keyboard3D, type Keyboard3DKey } from '@/components/keyboard-3d/keyboard-3d'
import { DEFAULT_TILT_PITCH, DEFAULT_TILT_YAW } from '@/utils/keyboard-3d-tilt'
import { hidUsageLabelText } from '@/utils/key-labels'
import { hid_usage_from_page_and_id } from '@/utils/hid-usages'
import {
  DEFAULT_KEYCAP_THEME,
  KEYCAP_THEME_NAMES,
  formatKeycapThemeName,
} from '@/utils/keycap-themes'

const meta = {
  title: 'keyboard/Keyboard3D',
  component: Keyboard3D,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    onPositionClicked: fn(),
    zoom: 'auto',
  },
  decorators: [
    (Story) => (
      <div className="h-screen w-screen bg-base-300">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Keyboard3D>

export default meta
type Story = StoryObj<typeof meta>

const TOP = [41, ...[...'QWERTYUIOP'].map((c) => c.charCodeAt(0) - 61)]
const MIDDLE = [...[...'ASDFGHJKL'].map((c) => c.charCodeAt(0) - 61), 51]
const LOWER = [
  ...[...'ZXCVBNM'].map((c) => c.charCodeAt(0) - 61),
  54,
  55,
  82,
  229,
]

function hidKey(
  usageId: number,
  x: number,
  y: number,
  width = 1,
  height = 1,
): Omit<Keyboard3DKey, 'id'> {
  const hidUsage = hid_usage_from_page_and_id(7, usageId)
  return {
    x,
    y,
    width,
    height,
    header: 'Key Press',
    hidUsage,
    label: hidUsageLabelText(hidUsage, width),
  }
}

const MINIVAN_POSITIONS: Keyboard3DKey[] = [
  ...TOP.map((k, i) => ({ ...hidKey(k, i, 0), id: `top-${i}` })),
  { ...hidKey(42, TOP.length, 0, 1.75), id: 'bksp' },
  { ...hidKey(43, 0, 1, 1.25), id: 'tab' },
  ...MIDDLE.map((k, i) => ({ ...hidKey(k, i + 1.25, 1), id: `mid-${i}` })),
  { ...hidKey(40, MIDDLE.length + 1.25, 1, 1.5), id: 'enter' },
  { ...hidKey(225, 0, 2, 1.75), id: 'lshift' },
  ...LOWER.map((k, i) => ({ ...hidKey(k, i + 1.75, 2), id: `low-${i}` })),
  { ...hidKey(224, 0, 3, 1.25), id: 'lctrl' },
  { ...hidKey(227, 1.25, 3, 1.5), id: 'lgui' },
  { ...hidKey(226, 2.75, 3, 1.25), id: 'lalt' },
  { ...hidKey(44, 4, 3, 2.25), id: 'space-a', label: '' },
  { ...hidKey(44, 6.25, 3, 2), id: 'space-b', label: '' },
  { ...hidKey(230, 8.25, 3, 1.5), id: 'ralt' },
  { ...hidKey(80, 9.75, 3), id: 'left' },
  { ...hidKey(81, 10.75, 3), id: 'down' },
  { ...hidKey(79, 11.75, 3), id: 'right' },
]

const COMPACT_POSITIONS: Keyboard3DKey[] = [
  { ...hidKey(4, 0, 0), id: 'a' },
  { ...hidKey(5, 1, 0), id: 'b' },
  { ...hidKey(6, 2, 0), id: 'c' },
  { ...hidKey(7, 0, 1), id: 'd' },
  { ...hidKey(8, 1, 1), id: 'e' },
  { ...hidKey(9, 2, 1), id: 'f' },
]

const ROTATED_POSITIONS: Keyboard3DKey[] = [
  ...COMPACT_POSITIONS,
  {
    ...hidKey(44, 4.2, 0.4, 1.25),
    id: 'thumb',
    r: 15,
    rx: 4.2,
    ry: 1.4,
  },
]

function splitHalf(originX: number, idPrefix: string): Keyboard3DKey[] {
  const keys: Keyboard3DKey[] = []
  const rows = [
    [20, 26, 8, 21, 23, 28],
    [4, 22, 7, 9, 10, 11],
    [29, 27, 6, 25, 5, 17],
  ]

  rows.forEach((row, rowIndex) => {
    row.forEach((usageId, colIndex) => {
      const stagger = colIndex >= 3 ? 0.25 : 0
      keys.push({
        ...hidKey(usageId, originX + colIndex, rowIndex + stagger),
        id: `${idPrefix}-${rowIndex}-${colIndex}`,
      })
    })
  })

  keys.push(
    {
      ...hidKey(44, originX + 3.15, 3.2, 1.25),
      id: `${idPrefix}-thumb-0`,
      r: originX < 6 ? 12 : -12,
      rx: originX + 3.15,
      ry: 3.2,
    },
    {
      ...hidKey(42, originX + 4.45, 3.35),
      id: `${idPrefix}-thumb-1`,
      r: originX < 6 ? 12 : -12,
      rx: originX + 3.15,
      ry: 3.2,
    },
    {
      ...hidKey(40, originX + 5.5, 3.55),
      id: `${idPrefix}-thumb-2`,
      r: originX < 6 ? 12 : -12,
      rx: originX + 3.15,
      ry: 3.2,
    },
  )

  return keys
}

const SPLIT_POSITIONS: Keyboard3DKey[] = [
  ...splitHalf(0, 'left'),
  ...splitHalf(9.25, 'right'),
]

function InteractiveKeyboard({
  positions,
  initialTheme = DEFAULT_KEYCAP_THEME,
}: {
  positions: Keyboard3DKey[]
  initialTheme?: string
}) {
  const [selectedPosition, setSelectedPosition] = useState<number | undefined>(
    undefined,
  )
  const [theme, setTheme] = useState(initialTheme)
  const [tiltPitch, setTiltPitch] = useState(DEFAULT_TILT_PITCH)
  const [tiltYaw, setTiltYaw] = useState(DEFAULT_TILT_YAW)

  return (
    <div className="relative size-full">
      <Keyboard3D
        positions={positions}
        zoom={0.75}
        theme={theme}
        tiltPitch={tiltPitch}
        tiltYaw={tiltYaw}
        selectedPosition={selectedPosition}
        onPositionClicked={(position) => {
          setSelectedPosition((current) =>
            current === position ? undefined : position,
          )
        }}
        onBackgroundClicked={() => setSelectedPosition(undefined)}
        onTiltChange={(pitch, yaw) => {
          setTiltPitch(pitch)
          setTiltYaw(yaw)
        }}
        onResetTilt={() => {
          setTiltPitch(DEFAULT_TILT_PITCH)
          setTiltYaw(DEFAULT_TILT_YAW)
        }}
      />
      <div className="absolute top-2 right-2 flex gap-2">
        <select
          className="h-8 rounded-sm px-2"
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
        >
          {KEYCAP_THEME_NAMES.map((name) => (
            <option key={name} value={name}>
              {formatKeycapThemeName(name)}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export const Minivan: Story = {
  args: {
    positions: MINIVAN_POSITIONS,
    theme: DEFAULT_KEYCAP_THEME,
  },
  render: () => <InteractiveKeyboard positions={MINIVAN_POSITIONS} />,
}

export const NavyBlueA: Story = {
  args: {
    positions: MINIVAN_POSITIONS,
    theme: 'NAVY_BLUE_A',
  },
  render: () => (
    <InteractiveKeyboard
      positions={MINIVAN_POSITIONS}
      initialTheme="NAVY_BLUE_A"
    />
  ),
}

export const Compact: Story = {
  args: {
    positions: COMPACT_POSITIONS,
  },
  render: () => <InteractiveKeyboard positions={COMPACT_POSITIONS} />,
}

export const RotatedThumb: Story = {
  args: {
    positions: ROTATED_POSITIONS,
  },
  render: () => <InteractiveKeyboard positions={ROTATED_POSITIONS} />,
}

export const Split: Story = {
  args: {
    positions: SPLIT_POSITIONS,
  },
  render: () => <InteractiveKeyboard positions={SPLIT_POSITIONS} />,
}
