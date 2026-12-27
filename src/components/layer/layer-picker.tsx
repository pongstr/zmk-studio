import { Pencil, Minus, Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { GenericModal } from '@/components/generic-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Layer {
  id: number
  name?: string
}

export type LayerClickCallback = (index: number) => void
export type LayerMovedCallback = (index: number, destination: number) => void

interface LayerPickerProps {
  layers: Array<Layer>
  selectedLayerIndex: number
  canAdd?: boolean
  canRemove?: boolean

  onLayerClicked?: LayerClickCallback
  onLayerMoved?: LayerMovedCallback
  onAddClicked?: () => void | Promise<void>
  onRemoveClicked?: () => void | Promise<void>
  onLayerNameChanged?: (
    id: number,
    oldName: string,
    newName: string,
  ) => void | Promise<void>
}

interface EditLabelData {
  id: number
  name: string
}

const EditLabelModal = ({
  open,
  onClose,
  editLabelData,
  handleSaveNewLabel,
}: {
  open: boolean
  onClose: () => void
  editLabelData: EditLabelData
  handleSaveNewLabel: (
    id: number,
    oldName: string,
    newName: string | null,
  ) => void
}) => {
  const [newLabelName, setNewLabelName] = useState(editLabelData.name)

  const handleSave = () => {
    handleSaveNewLabel(editLabelData.id, editLabelData.name, newLabelName)
    onClose()
  }

  return (
    <GenericModal
      open={open}
      onClose={onClose}
      className="flex w-[30vw] min-w-min flex-col"
    >
      <DialogHeader>
        <DialogTitle>New Layer Name</DialogTitle>
      </DialogHeader>
      <Input
        type="text"
        defaultValue={editLabelData.name}
        autoFocus
        onChange={(e) => setNewLabelName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            handleSave()
          }
        }}
      />
      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" onClick={handleSave}>
          Save
        </Button>
      </DialogFooter>
    </GenericModal>
  )
}

export const LayerPicker = ({
  layers,
  selectedLayerIndex,
  canAdd,
  canRemove,
  onLayerClicked,
  onLayerMoved,
  onAddClicked,
  onRemoveClicked,
  onLayerNameChanged,
}: LayerPickerProps) => {
  const [editLabelData, setEditLabelData] = useState<EditLabelData | null>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const layer_items = useMemo(() => {
    return layers.map((l, i) => ({
      name: l.name || i.toLocaleString(),
      id: l.id,
      index: i,
      selected: i === selectedLayerIndex,
    }))
  }, [layers, selectedLayerIndex])

  const handleSaveNewLabel = useCallback(
    (id: number, oldName: string, newName: string | null) => {
      if (newName !== null) {
        onLayerNameChanged?.(id, oldName, newName)
      }
    },
    [onLayerNameChanged],
  )

  return (
    <div className="flex min-w-40 flex-col">
      <div className="grid grid-cols-[1fr_auto_auto] items-center">
        <Label className="text-sm after:content-[':']">Layers</Label>
        {onRemoveClicked && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={!canRemove}
            onClick={onRemoveClicked}
          >
            <Minus className="size-4" />
          </Button>
        )}
        {onAddClicked && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={!canAdd}
            className="ml-1"
            onClick={onAddClicked}
          >
            <Plus className="size-4" />
          </Button>
        )}
      </div>
      {editLabelData !== null && (
        <EditLabelModal
          open={editLabelData !== null}
          onClose={() => setEditLabelData(null)}
          editLabelData={editLabelData}
          handleSaveNewLabel={handleSaveNewLabel}
        />
      )}
      <div
        aria-label="Keymap Layer"
        className="ml-2 cursor-pointer items-center justify-center"
      >
        {layer_items.map((layer_item) => (
          <button
            key={layer_item.id}
            type="button"
            draggable={!!onLayerMoved}
            className={`group my-1 grid w-full grid-cols-[1fr_auto] items-center rounded-sm border border-solid border-transparent p-1 hover:bg-base-300 ${
              layer_item.selected ? 'bg-primary text-primary-content' : ''
            }`}
            onClick={() => onLayerClicked?.(layer_item.index)}
            onDragStart={() => setDragIndex(layer_item.index)}
            onDragOver={(event) => {
              if (onLayerMoved) {
                event.preventDefault()
              }
            }}
            onDrop={(event) => {
              event.preventDefault()
              if (dragIndex !== null && dragIndex !== layer_item.index) {
                onLayerMoved?.(dragIndex, layer_item.index)
              }
              setDragIndex(null)
            }}
          >
            <span>{layer_item.name}</span>
            <Pencil
              className="invisible mx-1 size-4 group-hover:visible"
              onClick={(event) => {
                event.stopPropagation()
                setEditLabelData({ id: layer_item.id, name: layer_item.name })
              }}
            />
          </button>
        ))}
      </div>
    </div>
  )
}
