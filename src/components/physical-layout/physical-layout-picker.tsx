import { PhysicalLayout, type KeyPosition } from '@/components/physical-layout/physical-layout'
import { useCallback } from 'react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface PhysicalLayoutItem {
  name: string
  keys: Array<Omit<KeyPosition, 'id'>>
}

export type PhysicalLayoutClickCallback = (index: number) => void

export interface PhysicalLayoutPickerProps {
  layouts: Array<PhysicalLayoutItem>

  selectedPhysicalLayoutIndex: number

  onPhysicalLayoutClicked?: PhysicalLayoutClickCallback
}

export const PhysicalLayoutPicker = ({
  layouts,
  selectedPhysicalLayoutIndex,
  onPhysicalLayoutClicked,
}: PhysicalLayoutPickerProps) => {
  const selectionChanged = useCallback(
    (name: string | null) => {
      if (name == null) {
        return
      }
      onPhysicalLayoutClicked?.(layouts.findIndex((l) => l.name === name))
    },
    [layouts, onPhysicalLayoutClicked],
  )

  const selectedLayout = layouts[selectedPhysicalLayoutIndex]

  return (
    <div className="flex flex-col">
      <Label className="text-sm after:content-[':']">Layout</Label>
      <Select
        value={selectedLayout?.name ?? null}
        onValueChange={selectionChanged}
      >
        <SelectTrigger className="ml-2 min-w-24">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="min-w-48">
          {layouts.map((layout) => (
            <SelectItem
              key={layout.name}
              value={layout.name}
              className="items-start"
            >
              <div className="flex flex-col gap-1">
                <span>{layout.name}</span>
                <div className="flex justify-center p-1">
                  <PhysicalLayout
                    oneU={15}
                    hoverZoom={false}
                    positions={layout.keys.map(
                      ({ x, y, width, height, r, rx, ry }, i) => ({
                        id: `${selectedLayout?.name}-${i}`,
                        x: x / 100.0,
                        y: y / 100.0,
                        width: width / 100.0,
                        height: height / 100.0,
                        r: (r || 0) / 100.0,
                        rx: (rx || 0) / 100.0,
                        ry: (ry || 0) / 100.0,
                      }),
                    )}
                  />
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
