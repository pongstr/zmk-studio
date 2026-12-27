import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { useState } from 'react'
import { LayerBar } from '@/components/layer/layer-bar'
import { STORY_LAYERS } from '@/utils/palette-story-fixtures'

const meta = {
  title: 'keyboard/LayerBar',
  component: LayerBar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    onLayerClicked: fn(),
    onLayerMoved: fn(),
    onAddClicked: fn(),
    onRemoveClicked: fn(),
    onLayerNameChanged: fn(),
    canAdd: true,
    canRemove: true,
  },
} satisfies Meta<typeof LayerBar>

export default meta
type Story = StoryObj<typeof meta>

export const Named: Story = {
  args: {
    layers: STORY_LAYERS,
    selectedLayerIndex: 1,
  },
}

export const Numeric: Story = {
  args: {
    layers: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }],
    selectedLayerIndex: 0,
  },
}

function InteractiveLayerBar() {
  const [layers, setLayers] = useState(STORY_LAYERS)
  const [selected, setSelected] = useState(0)

  return (
    <LayerBar
      layers={layers}
      selectedLayerIndex={selected}
      canAdd
      canRemove={layers.length > 1}
      onLayerClicked={setSelected}
      onAddClicked={() => {
        setLayers((current) => [
          ...current,
          { id: current.length, name: `Layer ${current.length}` },
        ])
        setSelected(layers.length)
      }}
      onRemoveClicked={() => {
        setLayers((current) => current.filter((_, index) => index !== selected))
        setSelected((current) => Math.max(0, current - 1))
      }}
      onLayerNameChanged={(id, _oldName, newName) => {
        setLayers((current) =>
          current.map((layer) =>
            layer.id === id ? { ...layer, name: newName } : layer,
          ),
        )
      }}
    />
  )
}

export const Interactive: Story = {
  args: {
    layers: STORY_LAYERS,
    selectedLayerIndex: 0,
  },
  render: () => <InteractiveLayerBar />,
}
