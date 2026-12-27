import { useConnectedDeviceData } from '@/utils/use-connected-device-data'
import { useSub } from '@/utils/use-pub-sub'
import { useContext, useEffect, useState } from 'react'
import { LockStateContext } from '@/context/lock-state-context'
import { LockState } from '@zmkfirmware/zmk-studio-ts-client/core'
import { ConnectionContext } from '@/context/connection-context'
import { ChevronDown, Undo2, Redo2, Save, Trash2 } from 'lucide-react'
import { Tooltip } from '@/components/tooltip'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export interface AppHeaderProps {
  connectedDeviceLabel?: string
  onSave?: () => void | Promise<void>
  onDiscard?: () => void | Promise<void>
  onUndo?: () => Promise<void>
  onRedo?: () => Promise<void>
  onResetSettings?: () => void | Promise<void>
  onDisconnect?: () => void | Promise<void>
  canUndo?: boolean
  canRedo?: boolean
}

export const AppHeader = ({
  connectedDeviceLabel,
  canRedo,
  canUndo,
  onRedo,
  onUndo,
  onSave,
  onDiscard,
  onDisconnect,
  onResetSettings,
}: AppHeaderProps) => {
  const [showSettingsReset, setShowSettingsReset] = useState(false)

  const lockState = useContext(LockStateContext)
  const connectionState = useContext(ConnectionContext)

  useEffect(() => {
    if (
      (!connectionState.conn ||
        lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED) &&
      showSettingsReset
    ) {
      setShowSettingsReset(false)
    }
  }, [connectionState.conn, lockState, showSettingsReset])

  const [unsaved, setUnsaved] = useConnectedDeviceData<boolean>(
    { keymap: { checkUnsavedChanges: true } },
    (r) => r.keymap?.checkUnsavedChanges,
  )

  useSub<boolean>(
    'rpc_notification.keymap.unsavedChangesStatusChanged',
    (unsaved) => setUnsaved(unsaved),
  )

  return (
    <header className="inset-x-0 top-0 grid h-10 max-w-full grid-cols-[1fr_auto_1fr] items-center justify-between">
      <div className="flex items-center gap-1 px-3">
        <img src="/zmk.svg" alt="ZMK Logo" className="h-8 rounded-sm" />
        <p>Studio</p>
      </div>
      <AlertDialog open={showSettingsReset} onOpenChange={setShowSettingsReset}>
        <AlertDialogContent className="max-w-[50vw] sm:max-w-[50vw]">
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Stock Settings</AlertDialogTitle>
            <AlertDialogDescription>
              Settings reset will remove any customizations previously made in
              ZMK Studio and restore the stock keymap. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onResetSettings?.()
              }}
            >
              Restore Stock Settings
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={!connectedDeviceLabel}
          render={
            <Button
              variant="ghost"
              className="rounded-lg p-1 pl-2 text-center transition-all duration-100"
            />
          }
        >
          {connectedDeviceLabel}
          <ChevronDown className="inline-block w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onDisconnect?.()}>
            Disconnect
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowSettingsReset(true)}>
            Restore Stock Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="flex justify-end gap-1 px-2">
        {onUndo && (
          <Tooltip label="Undo">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!canUndo}
              onClick={onUndo}
            >
              <Undo2 className="mx-1 inline-block w-4" aria-label="Undo" />
            </Button>
          </Tooltip>
        )}

        {onRedo && (
          <Tooltip label="Redo">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!canRedo}
              onClick={onRedo}
            >
              <Redo2 className="mx-1 inline-block w-4" aria-label="Redo" />
            </Button>
          </Tooltip>
        )}
        <Tooltip label="Save">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!unsaved}
            onClick={onSave}
          >
            <Save className="mx-1 inline-block w-4" aria-label="Save" />
          </Button>
        </Tooltip>
        <Tooltip label="Discard">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onDiscard}
            disabled={!unsaved}
          >
            <Trash2 className="mx-1 inline-block w-4" aria-label="Discard" />
          </Button>
        </Tooltip>
      </div>
    </header>
  )
}
