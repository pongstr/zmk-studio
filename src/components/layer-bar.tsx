import { Minus, Pencil, Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { GenericModal } from '@/components/generic-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Layer {
  id: number
  name?: string
}

export interface LayerBarProps {
  layers: Array<Layer>
  selectedLayerIndex: number
  canAdd?: boolean
  canRemove?: boolean
  onLayerClicked?: (index: number) => void
  onLayerMoved?: (index: number, destination: number) => void
  onAddClicked?: () => void | Promise<void>
  onRemoveClicked?: () => void | Promise<void>
  onLayerNameChanged?: (
    id: number,
    oldName: string,
    newName: string,
  ) => void | Promise<void>
}

export const LayerBar = ({
  layers,
  selectedLayerIndex,
  canAdd,
  canRemove,
  onLayerClicked,
  onLayerMoved,
  onAddClicked,
  onRemoveClicked,
  onLayerNameChanged,
}: LayerBarProps) => {
  const [editLayer, setEditLayer] = useState<Layer | null>(null)
  const [draftName, setDraftName] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const openRename = useCallback((layer: Layer, fallback: string) => {
    setEditLayer(layer)
    setDraftName(layer.name || fallback)
  }, [])

  const saveRename = useCallback(() => {
    if (!editLayer) {
      return
    }

    onLayerNameChanged?.(editLayer.id, editLayer.name || '', draftName)
    setEditLayer(null)
  }, [draftName, editLayer, onLayerNameChanged])

  return (
    <div className="flex flex-wrap items-center gap-2 px-2 py-1">
      <span className="text-xs font-semibold tracking-wide">LAYER</span>
      <div className="flex flex-wrap items-center gap-1">
        {layers.map((layer, index) => {
          const label = layer.name || index.toLocaleString()
          const selected = index === selectedLayerIndex
          return (
            <Button
              key={layer.id}
              type="button"
              variant={selected ? 'default' : 'ghost'}
              size="sm"
              draggable={!!onLayerMoved}
              className="group min-w-7"
              onClick={() => onLayerClicked?.(index)}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => {
                if (onLayerMoved) {
                  event.preventDefault()
                }
              }}
              onDrop={(event) => {
                event.preventDefault()
                if (dragIndex !== null && dragIndex !== index) {
                  onLayerMoved?.(dragIndex, index)
                }
                setDragIndex(null)
              }}
            >
              <span>{label}</span>
              {onLayerNameChanged && (
                <Pencil
                  className="size-3 opacity-0 group-hover:opacity-100"
                  onClick={(event) => {
                    event.stopPropagation()
                    openRename(layer, index.toLocaleString())
                  }}
                />
              )}
            </Button>
          )
        })}
      </div>
      {onRemoveClicked && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!canRemove}
          onClick={onRemoveClicked}
          aria-label="Remove layer"
        >
          <Minus className="size-4" />
        </Button>
      )}
      {onAddClicked && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!canAdd}
          onClick={onAddClicked}
          aria-label="Add layer"
        >
          <Plus className="size-4" />
        </Button>
      )}
      <GenericModal
        open={editLayer !== null}
        onClose={() => setEditLayer(null)}
        className="flex w-[30vw] min-w-min flex-col"
      >
        <DialogHeader>
          <DialogTitle>New Layer Name</DialogTitle>
        </DialogHeader>
        <Input
          value={draftName}
          autoFocus
          onChange={(event) => setDraftName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              saveRename()
            }
          }}
        />
        <DialogFooter>
          <Button
            variant="outline"
            type="button"
            onClick={() => setEditLayer(null)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={saveRename}>
            Save
          </Button>
        </DialogFooter>
      </GenericModal>
    </div>
  )
}
