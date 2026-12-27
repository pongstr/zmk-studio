import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { useState } from 'react'
import { PhysicalLayout } from '@/components/physical-layout/physical-layout'
import { HidUsageLabel } from '@/components/hid/hid-usage-label'
import { hid_usage_from_page_and_id } from '@/utils/hid-usages'
import {
  DEFAULT_KEYCAP_THEME,
  KEYCAP_THEME_NAMES,
  formatKeycapThemeName,
} from '@/utils/keycap-themes'

// More on how to set up stories at: https://storybook.js.org/docs/writing-stories#default-export
const meta = {
  title: 'Keyboard/PhysicalLayout',
  component: PhysicalLayout,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/configure/story-layout
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/api/argtypes
  argTypes: {},
  args: {
    onPositionClicked: fn(),
  },
} satisfies Meta<typeof PhysicalLayout>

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

function hidPosition(
  usageId: number,
  x: number,
  y: number,
  width = 1,
  height = 1,
) {
  const hidUsage = hid_usage_from_page_and_id(7, usageId)
  return {
    width,
    height,
    x,
    y,
    header: 'Key Press',
    hidUsage,
    children: <HidUsageLabel hid_usage={hidUsage} />,
  }
}

const MINIVAN_POSITIONS = [
  ...TOP.map((k, i) => hidPosition(k, i, 0)),
  hidPosition(42, TOP.length, 0, 1.75),
  hidPosition(43, 0, 1, 1.25),
  ...MIDDLE.map((k, i) => hidPosition(k, i + 1.25, 1)),
  hidPosition(40, MIDDLE.length + 1.25, 1, 1.5),
  hidPosition(225, 0, 2, 1.75),
  ...LOWER.map((k, i) => hidPosition(k, i + 1.75, 2)),
  hidPosition(224, 0, 3, 1.25),
  hidPosition(227, 1.25, 3, 1.5),
  hidPosition(226, 2.75, 3, 1.25),
  {
    ...hidPosition(44, 4, 3, 2.25),
    children: <span></span>,
  },
  {
    ...hidPosition(44, 6.25, 3, 2),
    children: <span></span>,
  },
  hidPosition(230, 8.25, 3, 1.5),
  hidPosition(80, 9.75, 3),
  hidPosition(81, 10.75, 3),
  hidPosition(79, 11.75, 3),
]
const POSITIONS = MINIVAN_POSITIONS.map((k, i) => ({ ...k, id: `base-${i}` }))

function InteractivePhysicalLayout({
  initialTheme = DEFAULT_KEYCAP_THEME,
}: {
  initialTheme?: string
}) {
  const [selectedPosition, setSelectedPosition] = useState<number | undefined>(
    undefined,
  )
  const [theme, setTheme] = useState(initialTheme)

  return (
    <div
      className="relative grid min-h-screen items-center justify-center"
      onClick={() => setSelectedPosition(undefined)}
    >
      <div
        className="absolute top-2 right-2"
        onClick={(event) => event.stopPropagation()}
      >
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
      <PhysicalLayout
        positions={POSITIONS}
        hoverZoom={true}
        theme={theme}
        selectedPosition={selectedPosition}
        onPositionClicked={(position) => {
          setSelectedPosition((current) =>
            current === position ? undefined : position,
          )
        }}
      />
    </div>
  )
}

export const Minivan: Story = {
  args: {
    positions: POSITIONS,
    hoverZoom: true,
    theme: DEFAULT_KEYCAP_THEME,
  },
}

export const Interactive: Story = {
  args: {
    positions: POSITIONS,
    hoverZoom: true,
    theme: DEFAULT_KEYCAP_THEME,
  },
  render: () => <InteractivePhysicalLayout />,
}

export const MiniMinivan: Story = {
  args: {
    positions: POSITIONS.map(({ id, x, y, width, height }) => ({
      id,
      x,
      y,
      width,
      height,
    })),
    oneU: 15,
    hoverZoom: false,
  },
}
