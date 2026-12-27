import { Minus, Pencil, Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { GenericModal } from "./GenericModal";
import { useModalRef } from "../utils/useModalRef";

interface Layer {
  id: number;
  name?: string;
}

export interface LayerBarProps {
  layers: Array<Layer>;
  selectedLayerIndex: number;
  canAdd?: boolean;
  canRemove?: boolean;
  onLayerClicked?: (index: number) => void;
  onLayerMoved?: (index: number, destination: number) => void;
  onAddClicked?: () => void | Promise<void>;
  onRemoveClicked?: () => void | Promise<void>;
  onLayerNameChanged?: (
    id: number,
    oldName: string,
    newName: string,
  ) => void | Promise<void>;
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
  const [editLayer, setEditLayer] = useState<Layer | null>(null);
  const [draftName, setDraftName] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const modalRef = useModalRef(editLayer !== null);

  const openRename = useCallback((layer: Layer, fallback: string) => {
    setEditLayer(layer);
    setDraftName(layer.name || fallback);
  }, []);

  const saveRename = useCallback(() => {
    if (!editLayer) {
      return;
    }

    onLayerNameChanged?.(
      editLayer.id,
      editLayer.name || "",
      draftName,
    );
    setEditLayer(null);
  }, [draftName, editLayer, onLayerNameChanged]);

  return (
    <div className="flex flex-wrap items-center gap-2 px-2 py-1">
      <span className="text-xs font-semibold tracking-wide">LAYER</span>
      <div className="flex flex-wrap items-center gap-1">
        {layers.map((layer, index) => {
          const label = layer.name || index.toLocaleString();
          const selected = index === selectedLayerIndex;
          return (
            <button
              key={layer.id}
              type="button"
              draggable={!!onLayerMoved}
              className={`text-sm group flex h-7 min-w-7 items-center gap-1 rounded px-2 ${
                selected
                  ? "bg-primary text-primary-content"
                  : "hover:bg-base-300"
              }`}
              onClick={() => onLayerClicked?.(index)}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => {
                if (onLayerMoved) {
                  event.preventDefault();
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragIndex !== null && dragIndex !== index) {
                  onLayerMoved?.(dragIndex, index);
                }
                setDragIndex(null);
              }}
            >
              <span>{label}</span>
              {onLayerNameChanged && (
                <Pencil
                  className="size-3 opacity-0 group-hover:opacity-100"
                  onClick={(event) => {
                    event.stopPropagation();
                    openRename(layer, index.toLocaleString());
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
      {onRemoveClicked && (
        <button
          type="button"
          className="rounded p-1 hover:bg-primary hover:text-primary-content disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canRemove}
          onClick={onRemoveClicked}
          aria-label="Remove layer"
        >
          <Minus className="size-4" />
        </button>
      )}
      {onAddClicked && (
        <button
          type="button"
          className="rounded p-1 hover:bg-primary hover:text-primary-content disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canAdd}
          onClick={onAddClicked}
          aria-label="Add layer"
        >
          <Plus className="size-4" />
        </button>
      )}
      {editLayer && (
        <GenericModal
          ref={modalRef}
          onClose={() => setEditLayer(null)}
          className="flex w-[30vw] min-w-min flex-col"
        >
          <span className="text-lg mb-3">New Layer Name</span>
          <input
            className="rounded border border-solid border-base-content p-1"
            value={draftName}
            autoFocus
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                saveRename();
              }
            }}
          />
          <div className="mt-4 flex justify-end">
            <button
              className="px-2 py-1.5"
              type="button"
              onClick={() => setEditLayer(null)}
            >
              Cancel
            </button>
            <button
              className="ml-4 rounded-md bg-gray-100 px-2 py-1.5 text-black hover:bg-gray-300"
              type="button"
              onClick={saveRename}
            >
              Save
            </button>
          </div>
        </GenericModal>
      )}
    </div>
  );
};
