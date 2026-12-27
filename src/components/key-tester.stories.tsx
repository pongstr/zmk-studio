import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { PhysicalLayout, type KeyPosition } from '@/components/physical-layout/physical-layout'
import { Keyboard3D, type Keyboard3DKey } from '@/components/keyboard-3d/keyboard-3d'
import { HidUsageLabel } from '@/components/hid/hid-usage-label'
import { hidUsageLabelText } from '@/utils/key-labels'
import { hid_usage_from_page_and_id } from '@/utils/hid-usages'
import {
  DEFAULT_KEYCAP_THEME,
  KEYCAP_THEME_NAMES,
  formatKeycapThemeName,
} from '@/utils/keycap-themes'
import { DEFAULT_TILT_PITCH, DEFAULT_TILT_YAW } from '@/utils/keyboard-3d-tilt'
import { useKeyTester } from '@/utils/use-key-tester'

const meta = {
  title: 'Keyboard/KeyTester',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta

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

function hidUsage(usageId: number) {
  return hid_usage_from_page_and_id(7, usageId)
}

function hidPosition(
  usageId: number,
  x: number,
  y: number,
  width = 1,
  height = 1,
): Omit<KeyPosition, 'id'> {
  const usage = hidUsage(usageId)
  return {
    width,
    height,
    x,
    y,
    header: 'Key Press',
    hidUsage: usage,
    children: <HidUsageLabel hid_usage={usage} />,
  }
}

function hidKey(
  usageId: number,
  x: number,
  y: number,
  width = 1,
  height = 1,
): Omit<Keyboard3DKey, 'id'> {
  const usage = hidUsage(usageId)
  return {
    x,
    y,
    width,
    height,
    header: 'Key Press',
    hidUsage: usage,
    label: hidUsageLabelText(usage, width),
  }
}

const MINIVAN_2D: KeyPosition[] = [
  ...TOP.map((k, i) => ({ ...hidPosition(k, i, 0), id: `top-${i}` })),
  { ...hidPosition(42, TOP.length, 0, 1.75), id: 'bksp' },
  { ...hidPosition(43, 0, 1, 1.25), id: 'tab' },
  ...MIDDLE.map((k, i) => ({ ...hidPosition(k, i + 1.25, 1), id: `mid-${i}` })),
  { ...hidPosition(40, MIDDLE.length + 1.25, 1, 1.5), id: 'enter' },
  { ...hidPosition(225, 0, 2, 1.75), id: 'lshift' },
  ...LOWER.map((k, i) => ({ ...hidPosition(k, i + 1.75, 2), id: `low-${i}` })),
  { ...hidPosition(224, 0, 3, 1.25), id: 'lctrl' },
  { ...hidPosition(227, 1.25, 3, 1.5), id: 'lgui' },
  { ...hidPosition(226, 2.75, 3, 1.25), id: 'lalt' },
  { ...hidPosition(44, 4, 3, 2.25), id: 'space-a', children: <span></span> },
  { ...hidPosition(44, 6.25, 3, 2), id: 'space-b', children: <span></span> },
  { ...hidPosition(230, 8.25, 3, 1.5), id: 'ralt' },
  { ...hidPosition(80, 9.75, 3), id: 'left' },
  { ...hidPosition(81, 10.75, 3), id: 'down' },
  { ...hidPosition(79, 11.75, 3), id: 'right' },
]

const MINIVAN_3D: Keyboard3DKey[] = [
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

function TesterChrome({
  theme,
  onThemeChange,
  lastKeyLabel,
  testedCount,
  onReset,
}: {
  theme: string
  onThemeChange: (theme: string) => void
  lastKeyLabel: string
  testedCount: number
  onReset: () => void
}) {
  return (
    <>
      <div className="absolute top-2 right-2 flex gap-2">
        <select
          className="h-8 rounded-sm px-2"
          value={theme}
          onChange={(event) => onThemeChange(event.target.value)}
        >
          {KEYCAP_THEME_NAMES.map((name) => (
            <option key={name} value={name}>
              {formatKeycapThemeName(name)}
            </option>
          ))}
        </select>
        <button className="h-8 rounded-sm px-2" onClick={onReset}>
          Reset
        </button>
      </div>
      <div className="absolute bottom-2 left-2">
        <p>Press keys on your keyboard. Tested keys stay highlighted.</p>
        <p>
          Last key: {lastKeyLabel || '—'} · Tested: {testedCount}
        </p>
      </div>
    </>
  )
}

function KeyTester2D() {
  const [theme, setTheme] = useState(DEFAULT_KEYCAP_THEME)
  const tester = useKeyTester(true)
  const positions = MINIVAN_2D.map((position) => ({
    ...position,
    testState: tester.stateForPosition(position),
  }))

  return (
    <div className="relative grid min-h-screen items-center justify-center bg-base-300">
      <PhysicalLayout positions={positions} hoverZoom={false} theme={theme} />
      <TesterChrome
        theme={theme}
        onThemeChange={setTheme}
        lastKeyLabel={tester.lastKeyLabel}
        testedCount={tester.testedCount}
        onReset={tester.reset}
      />
    </div>
  )
}

function KeyTester3D() {
  const [theme, setTheme] = useState(DEFAULT_KEYCAP_THEME)
  const [tiltPitch, setTiltPitch] = useState(DEFAULT_TILT_PITCH)
  const [tiltYaw, setTiltYaw] = useState(DEFAULT_TILT_YAW)
  const tester = useKeyTester(true)
  const positions = MINIVAN_3D.map((position) => ({
    ...position,
    testState: tester.stateForPosition(position),
  }))

  return (
    <div className="relative size-full min-h-screen bg-base-300">
      <Keyboard3D
        positions={positions}
        zoom={0.75}
        theme={theme}
        tiltPitch={tiltPitch}
        tiltYaw={tiltYaw}
        onTiltChange={(pitch, yaw) => {
          setTiltPitch(pitch)
          setTiltYaw(yaw)
        }}
        onResetTilt={() => {
          setTiltPitch(DEFAULT_TILT_PITCH)
          setTiltYaw(DEFAULT_TILT_YAW)
        }}
      />
      <TesterChrome
        theme={theme}
        onThemeChange={setTheme}
        lastKeyLabel={tester.lastKeyLabel}
        testedCount={tester.testedCount}
        onReset={tester.reset}
      />
    </div>
  )
}

export const TwoD: Story = {
  render: () => <KeyTester2D />,
}

export const ThreeD: Story = {
  render: () => <KeyTester3D />,
}
